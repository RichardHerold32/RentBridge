import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Lease from "@/models/Lease";
import Property from "@/models/Property";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import { leaseSchema } from "@/lib/validations";

export async function GET() {
  try {
    await connectToDatabase();

    let currentUser;
    try {
      currentUser = await getCurrentUser();
    } catch {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    let query: Record<string, any> = {};
    if (currentUser.role === "OWNER") {
      query.owner = currentUser.userId;
    } else if (currentUser.role === "TENANT") {
      query.tenant = currentUser.userId;
    }

    const leases = await Lease.find(query)
      .populate("property")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber")
      .sort({ createdAt: -1 });

    return NextResponse.json({ leases }, { status: 200 });
  } catch (error) {
    console.error("GET /api/leases error:", error);
    return NextResponse.json({ error: "Failed to fetch leases" }, { status: 500 });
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
        { error: "Forbidden: Only property owners can create lease agreements" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validatedData = leaseSchema.parse(body);

    // Verify property ownership
    const property = await Property.findById(validatedData.propertyId);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }
    if (property.owner.toString() !== currentUser.userId) {
      return NextResponse.json(
        { error: "Forbidden: You do not own this property" },
        { status: 403 }
      );
    }

    // Find tenant by email or ID
    let tenantUser = null;
    if (mongoose.Types.ObjectId.isValid(validatedData.tenantEmailOrId)) {
      tenantUser = await User.findById(validatedData.tenantEmailOrId);
    }
    if (!tenantUser) {
      tenantUser = await User.findOne({
        email: validatedData.tenantEmailOrId.trim().toLowerCase(),
      });
    }

    if (!tenantUser) {
      return NextResponse.json(
        { error: "Tenant user not found with that email or ID. Ask the tenant to sign up first." },
        { status: 404 }
      );
    }

    // Create Lease
    const newLease = await Lease.create({
      property: property._id,
      owner: currentUser.userId,
      tenant: tenantUser._id,
      startDate: new Date(validatedData.startDate),
      endDate: new Date(validatedData.endDate),
      monthlyRent: validatedData.monthlyRent,
      securityDeposit: validatedData.securityDeposit,
      rentDueDay: validatedData.rentDueDay,
      agreementUrl: validatedData.agreementUrl,
      notes: validatedData.notes,
      status: "ACTIVE",
    });

    // Update Property to FILLED and link currentTenant
    await Property.findByIdAndUpdate(property._id, {
      status: "FILLED",
      currentTenant: tenantUser._id,
    });

    const populatedLease = await Lease.findById(newLease._id)
      .populate("property")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    return NextResponse.json(
      { message: "Lease created and property assigned successfully", lease: populatedLease },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/leases error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create lease" }, { status: 500 });
  }
}
