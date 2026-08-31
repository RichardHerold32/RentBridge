import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import Property from "@/models/Property";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();
    await connectToDatabase();

    const query =
      currentUser.role === "OWNER"
        ? { owner: currentUser.userId }
        : { tenant: currentUser.userId };

    const conversations = await Conversation.find(query)
      .populate("property", "title location rent images status")
      .populate("owner", "name email phoneNumber")
      .populate("tenant", "name email phoneNumber")
      .sort({ lastMessageAt: -1, updatedAt: -1 });

    return NextResponse.json({ conversations }, { status: 200 });
  } catch (error) {
    console.error("GET /api/chat/conversations error:", error);
    return NextResponse.json({ error: "Failed to fetch conversations" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    await connectToDatabase();

    const { propertyId, tenantId } = await req.json();

    if (!propertyId) {
      return NextResponse.json({ error: "propertyId is required" }, { status: 400 });
    }

    const property = await Property.findById(propertyId);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    let ownerId: string;
    let targetTenantId: string;

    if (currentUser.role === "OWNER") {
      if (property.owner.toString() !== currentUser.userId) {
        return NextResponse.json({ error: "Forbidden: You do not own this property" }, { status: 403 });
      }
      ownerId = currentUser.userId;
      targetTenantId = tenantId || property.currentTenant?.toString();
    } else {
      ownerId = property.owner.toString();
      targetTenantId = currentUser.userId;
    }

    if (!targetTenantId) {
      return NextResponse.json(
        { error: "No tenant specified or assigned to this property" },
        { status: 400 }
      );
    }

    // Find existing or create new conversation
    let conversation = await Conversation.findOne({
      property: property._id,
      tenant: targetTenantId,
    })
      .populate("property", "title location rent images status")
      .populate("owner", "name email phoneNumber")
      .populate("tenant", "name email phoneNumber");

    if (!conversation) {
      const newConv = await Conversation.create({
        property: property._id,
        owner: ownerId,
        tenant: targetTenantId,
        lastMessage: "Conversation started",
        lastMessageAt: new Date(),
        unreadOwner: 0,
        unreadTenant: 0,
      });

      conversation = await Conversation.findById(newConv._id)
        .populate("property", "title location rent images status")
        .populate("owner", "name email phoneNumber")
        .populate("tenant", "name email phoneNumber");
    }

    return NextResponse.json({ conversation }, { status: 200 });
  } catch (error) {
    console.error("POST /api/chat/conversations error:", error);
    return NextResponse.json({ error: "Failed to initialize conversation" }, { status: 500 });
  }
}
