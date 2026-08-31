import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Conversation from "@/models/Conversation";
import Message from "@/models/Message";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    await connectToDatabase();

    const searchParams = req.nextUrl.searchParams;
    const conversationId = searchParams.get("conversationId");

    if (!conversationId) {
      return NextResponse.json({ error: "conversationId is required" }, { status: 400 });
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    // Authorization check
    const isOwner = conversation.owner.toString() === currentUser.userId;
    const isTenant = conversation.tenant.toString() === currentUser.userId;

    if (!isOwner && !isTenant) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate("sender", "name email role")
      .sort({ createdAt: 1 });

    return NextResponse.json({ messages }, { status: 200 });
  } catch (error) {
    console.error("GET /api/chat/messages error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    await connectToDatabase();

    const body = await req.json();
    const { conversationId, content } = body;

    if (!conversationId || !content || !content.trim()) {
      return NextResponse.json({ error: "conversationId and content are required" }, { status: 400 });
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

    const receiverId = isOwner ? conversation.tenant : conversation.owner;

    // Create Message
    const newMessage = await Message.create({
      conversation: conversation._id,
      sender: currentUser.userId,
      receiver: receiverId,
      content: content.trim(),
      read: false,
    });

    // Update Conversation with last message and increment unread count for receiver
    const updatePayload: Record<string, any> = {
      lastMessage: content.trim(),
      lastMessageAt: new Date(),
    };

    if (isOwner) {
      updatePayload.$inc = { unreadTenant: 1 };
    } else {
      updatePayload.$inc = { unreadOwner: 1 };
    }

    await Conversation.findByIdAndUpdate(conversation._id, updatePayload);

    const populatedMessage = await Message.findById(newMessage._id).populate(
      "sender",
      "name email role"
    );

    return NextResponse.json({ message: populatedMessage }, { status: 201 });
  } catch (error) {
    console.error("POST /api/chat/messages error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
