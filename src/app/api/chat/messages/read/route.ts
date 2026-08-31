import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    await connectToDatabase();

    const body = await req.json();
    const { conversationId } = body;

    if (!conversationId) {
      return NextResponse.json({ error: "conversationId is required" }, { status: 400 });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const isOwner = conversation.owner.toString() === currentUser.userId;
    const isTenant = conversation.tenant.toString() === currentUser.userId;

    if (!isOwner && !isTenant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Mark unread messages sent to current user as read
    await Message.updateMany(
      {
        conversation: conversationId,
        receiver: currentUser.userId,
        read: false,
      },
      {
        $set: { read: true, readAt: new Date() },
      }
    );

    // Reset unread counter on conversation
    const resetField = isOwner ? { unreadOwner: 0 } : { unreadTenant: 0 };
    await Conversation.findByIdAndUpdate(conversationId, { $set: resetField });

    return NextResponse.json({ message: "Messages marked as read" }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/chat/messages/read error:", error);
    return NextResponse.json({ error: "Failed to mark messages as read" }, { status: 500 });
  }
}
