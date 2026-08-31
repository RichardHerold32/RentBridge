import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Payment from "@/models/Payment";
import { getCurrentUser } from "@/lib/auth";
import { updatePaymentStatusSchema } from "@/lib/validations";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    let currentUser;
    try {
      currentUser = await getCurrentUser();
    } catch {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const payment = await Payment.findById(id)
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found" }, { status: 404 });
    }

    const isOwner = payment.owner._id.toString() === currentUser.userId;
    const isTenant = payment.tenant._id.toString() === currentUser.userId;

    if (!isOwner && !isTenant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ payment }, { status: 200 });
  } catch (error) {
    console.error("GET /api/payments/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch payment" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    let currentUser;
    try {
      currentUser = await getCurrentUser();
    } catch {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const payment = await Payment.findById(id);
    if (!payment) {
      return NextResponse.json({ error: "Payment record not found" }, { status: 404 });
    }

    const isOwner = payment.owner.toString() === currentUser.userId;
    const isTenant = payment.tenant.toString() === currentUser.userId;

    if (!isOwner && !isTenant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = updatePaymentStatusSchema.parse(body);

    const updatePayload: Record<string, any> = { ...validatedData };
    if (validatedData.status === "PAID" && !payment.paidDate) {
      updatePayload.paidDate = new Date();
    }

    const updatedPayment = await Payment.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true }
    )
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    return NextResponse.json(
      { message: "Payment updated successfully", payment: updatedPayment },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PATCH /api/payments/[id] error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update payment" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    let currentUser;
    try {
      currentUser = await getCurrentUser();
    } catch {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const payment = await Payment.findById(id);
    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    if (payment.owner.toString() !== currentUser.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await Payment.findByIdAndDelete(id);

    return NextResponse.json({ message: "Payment deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/payments/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete payment" }, { status: 500 });
  }
}
