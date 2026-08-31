import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import MaintenanceTicket from "@/models/MaintenanceTicket";
import Property from "@/models/Property";
import { getCurrentUser } from "@/lib/auth";
import { maintenanceTicketSchema } from "@/lib/validations";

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
    const priorityFilter = searchParams.get("priority");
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
    if (priorityFilter) {
      query.priority = priorityFilter;
    }
    if (propertyId) {
      query.property = propertyId;
    }

    const tickets = await MaintenanceTicket.find(query)
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber")
      .sort({ createdAt: -1 });

    return NextResponse.json({ tickets }, { status: 200 });
  } catch (error) {
    console.error("GET /api/maintenance error:", error);
    return NextResponse.json({ error: "Failed to fetch maintenance tickets" }, { status: 500 });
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

    const body = await req.json();
    const validatedData = maintenanceTicketSchema.parse(body);

    const property = await Property.findById(validatedData.propertyId);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    // Determine tenant and owner
    const ownerId = property.owner;
    const tenantId = currentUser.role === "TENANT" ? currentUser.userId : property.currentTenant;

    if (!tenantId) {
      return NextResponse.json(
        { error: "Cannot create maintenance ticket without an assigned tenant for this property" },
        { status: 400 }
      );
    }

    const newTicket = await MaintenanceTicket.create({
      property: property._id,
      tenant: tenantId,
      owner: ownerId,
      title: validatedData.title,
      description: validatedData.description,
      category: validatedData.category,
      priority: validatedData.priority,
      photos: validatedData.photos || [],
      status: "OPEN",
    });

    const populatedTicket = await MaintenanceTicket.findById(newTicket._id)
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    return NextResponse.json(
      { message: "Maintenance ticket submitted successfully", ticket: populatedTicket },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/maintenance error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create ticket" }, { status: 500 });
  }
}
