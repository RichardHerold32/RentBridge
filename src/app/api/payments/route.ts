import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Payment from "@/models/Payment";
import Property from "@/models/Property";
import { getCurrentUser } from "@/lib/auth";
import { paymentSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    let currentUser;
    try {
      currentUser = await getCurrentUser();
    } catch {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const statusFilter = searchParams.get("status");
    const propertyId = searchParams.get("propertyId");

    const query: Record<string, any> = {};

    if (currentUser.role === "OWNER") {
      query.owner = currentUser.userId;
    } else if (currentUser.role === "TENANT") {
      query.tenant = currentUser.userId;
    }

    if (statusFilter) {
      query.status = statusFilter;
    }
    if (propertyId) {
      query.property = propertyId;
    }

    const payments = await Payment.find(query)
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber")
      .sort({ dueDate: -1 });

    return NextResponse.json({ payments }, { status: 200 });
  } catch (error) {
    console.error("GET /api/payments error:", error);
    return NextResponse.json({ error: "Failed to fetch payments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();

    let currentUser;
    try {
      currentUser = await getCurrentUser();
    } catch {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    if (currentUser.role !== "OWNER") {
      return NextResponse.json(
        { error: "Forbidden: Only property owners can generate payment invoices" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validatedData = paymentSchema.parse(body);

    const property = await Property.findById(validatedData.propertyId);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
    if (property.owner.toString() !== currentUser.userId) {
      return NextResponse.json({ error: "Forbidden: You do not own this property" }, { status: 403 });
    }

    const newPayment = await Payment.create({
      property: property._id,
      lease: validatedData.leaseId || null,
      tenant: validatedData.tenantId,
      owner: currentUser.userId,
      amount: validatedData.amount,
      type: validatedData.type,
      dueDate: new Date(validatedData.dueDate),
      status: "PENDING",
      notes: validatedData.notes,
    });

    const populatedPayment = await Payment.findById(newPayment._id)
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber");

    return NextResponse.json(
      { message: "Payment invoice created successfully", payment: populatedPayment },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/payments error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create payment" }, { status: 500 });
  }
}
