import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Property from "@/models/Property";
import { getCurrentUser } from "@/lib/auth";
import { propertySchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();

    const searchParams = req.nextUrl.searchParams;
    const isPublic = searchParams.get("public") === "true";
    const statusFilter = searchParams.get("status");
    const searchQuery = searchParams.get("search");

    let currentUser = null;
    try {
      currentUser = await getCurrentUser();
    } catch {
      // Unauthenticated visitor
    }

    if (isPublic || !currentUser) {
      const query: Record<string, any> = { status: "TO-LET" };
      if (searchQuery) {
        query.$or = [
          { title: { $regex: searchQuery, $options: "i" } },
          { location: { $regex: searchQuery, $options: "i" } },
        ];
      }
      const properties = await Property.find(query)
        .populate("owner", "name email phoneNumber")
        .sort({ createdAt: -1 });

      return NextResponse.json({ properties }, { status: 200 });
    }

    if (currentUser.role === "OWNER") {
      const query: Record<string, any> = { owner: currentUser.userId };
      if (statusFilter && ["TO-LET", "FILLED", "MAINTENANCE"].includes(statusFilter)) {
        query.status = statusFilter;
      }
      if (searchQuery) {
        query.$or = [
          { title: { $regex: searchQuery, $options: "i" } },
          { location: { $regex: searchQuery, $options: "i" } },
        ];
      }

      const properties = await Property.find(query)
        .populate("currentTenant", "name email phoneNumber")
        .sort({ createdAt: -1 });

      return NextResponse.json({ properties }, { status: 200 });
    }

    if (currentUser.role === "TENANT") {
      const properties = await Property.find({ currentTenant: currentUser.userId })
        .populate("owner", "name email phoneNumber")
        .sort({ createdAt: -1 });

      return NextResponse.json({ properties }, { status: 200 });
    }

    return NextResponse.json({ properties: [] }, { status: 200 });
  } catch (error) {
    console.error("GET /api/properties error:", error);
    return NextResponse.json({ error: "Failed to fetch properties" }, { status: 500 });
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
        { error: "Only property owners can create listings" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const validatedData = propertySchema.parse(body);

    const newProperty = await Property.create({
      ...validatedData,
      owner: currentUser.userId,
    });

    return NextResponse.json(
      { message: "Property created successfully", property: newProperty },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("POST /api/properties error:", error);
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0]?.message || "Invalid input data" }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create property" }, { status: 500 });
  }
}
