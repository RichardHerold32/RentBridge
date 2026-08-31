import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Lease from "@/models/Lease";
import Property from "@/models/Property";
import { getCurrentUser } from "@/lib/auth";
import { updateLeaseSchema } from "@/lib/validations";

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

    const lease = await Lease.findById(id)
      .populate("property", "title location rent status images")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    if (!lease) {
      return NextResponse.json({ error: "Lease not found" }, { status: 404 });
    }

    // Access check
    const isOwner = lease.owner._id.toString() === currentUser.userId;
    const isTenant = lease.tenant._id.toString() === currentUser.userId;

    if (!isOwner && !isTenant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ lease }, { status: 200 });
  } catch (error) {
    console.error("GET /api/leases/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch lease" }, { status: 500 });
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

    const lease = await Lease.findById(id);
    if (!lease) {
      return NextResponse.json({ error: "Lease not found" }, { status: 404 });
    }

    if (lease.owner.toString() !== currentUser.userId) {
      return NextResponse.json(
        { error: "Forbidden: Only the property owner can modify this lease" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validatedData = updateLeaseSchema.parse(body);

    const updatePayload: Record<string, any> = { ...validatedData };
    if (validatedData.endDate) {
      updatePayload.endDate = new Date(validatedData.endDate);
    }

    const updatedLease = await Lease.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true }
    )
      .populate("property", "title location rent status images")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    // If lease terminated or expired, reset property status to TO-LET
    if (validatedData.status === "TERMINATED" || validatedData.status === "EXPIRED") {
      await Property.findByIdAndUpdate(lease.property, {
        status: "TO-LET",
        currentTenant: null,
      });
    }

    return NextResponse.json(
      { message: "Lease updated successfully", lease: updatedLease },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PATCH /api/leases/[id] error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update lease" }, { status: 500 });
  }
}
