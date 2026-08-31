import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Property from "@/models/Property";
import { getCurrentUser } from "@/lib/auth";
import { updatePropertySchema } from "@/lib/validations";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const property = await Property.findById(id)
      .populate("owner", "name email phoneNumber")
      .populate("currentTenant", "name email phoneNumber");

    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    return NextResponse.json({ property }, { status: 200 });
  } catch (error) {
    console.error("GET /api/properties/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch property" }, { status: 500 });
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

    const property = await Property.findById(id);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    // Only owner of the property can edit
    if (property.owner.toString() !== currentUser.userId) {
      return NextResponse.json(
        { error: "Forbidden: You are not the owner of this property" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validatedData = updatePropertySchema.parse(body);

    const updatedProperty = await Property.findByIdAndUpdate(
      id,
      { $set: validatedData },
      { new: true, runValidators: true }
    )
      .populate("owner", "name email phoneNumber")
      .populate("currentTenant", "name email phoneNumber");

    return NextResponse.json(
      { message: "Property updated successfully", property: updatedProperty },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PATCH /api/properties/[id] error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to update property" }, { status: 500 });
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

    const property = await Property.findById(id);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    if (property.owner.toString() !== currentUser.userId) {
      return NextResponse.json(
        { error: "Forbidden: You are not the owner of this property" },
        { status: 403 }
      );
    }

    await Property.findByIdAndDelete(id);

    return NextResponse.json({ message: "Property deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/properties/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete property" }, { status: 500 });
  }
}
