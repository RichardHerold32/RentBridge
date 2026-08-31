import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import MaintenanceTicket from "@/models/MaintenanceTicket";
import { getCurrentUser } from "@/lib/auth";
import { updateMaintenanceTicketSchema } from "@/lib/validations";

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

    const ticket = await MaintenanceTicket.findById(id)
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const isOwner = ticket.owner._id.toString() === currentUser.userId;
    const isTenant = ticket.tenant._id.toString() === currentUser.userId;

    if (!isOwner && !isTenant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ ticket }, { status: 200 });
  } catch (error) {
    console.error("GET /api/maintenance/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch ticket" }, { status: 500 });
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

    const ticket = await MaintenanceTicket.findById(id);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    const isOwner = ticket.owner.toString() === currentUser.userId;
    const isTenant = ticket.tenant.toString() === currentUser.userId;

    if (!isOwner && !isTenant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const validatedData = updateMaintenanceTicketSchema.parse(body);

    const updatePayload: Record<string, any> = { ...validatedData };
    if (validatedData.status === "RESOLVED" && !ticket.resolvedAt) {
      updatePayload.resolvedAt = new Date();
    }

    const updatedTicket = await MaintenanceTicket.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true }
    )
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    return NextResponse.json(
      { message: "Ticket updated successfully", ticket: updatedTicket },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PATCH /api/maintenance/[id] error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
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

    const ticket = await MaintenanceTicket.findById(id);
    if (!ticket) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    if (ticket.owner.toString() !== currentUser.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await MaintenanceTicket.findByIdAndDelete(id);

    return NextResponse.json({ message: "Ticket deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/maintenance/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete ticket" }, { status: 500 });
  }
}
