import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import PropertyInquiry from "@/models/PropertyInquiry";
import Property from "@/models/Property";
import Notification from "@/models/Notification";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "OWNER") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");
    const status = searchParams.get("status");

    const query: any = { owner: user.userId };
    if (propertyId) query.property = propertyId;
    if (status) query.status = status;

    const inquiries = await PropertyInquiry.find(query)
      .populate("property", "title location rent city photos propertyType")
      .sort({ createdAt: -1 });

    return NextResponse.json({ inquiries });
  } catch (error) {
    console.error("GET /api/inquiries error:", error);
    return NextResponse.json({ error: "Failed to fetch inquiries" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      propertyId,
      applicantName,
      applicantPhone,
      applicantEmail,
      preferredMoveInDate,
      visitScheduleDate,
      message,
    } = body;

    if (!propertyId || !applicantName || !applicantPhone || !applicantEmail) {
      return NextResponse.json(
        { error: "Property, name, phone, and email are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const property = await Property.findById(propertyId);
    if (!property) {
      return NextResponse.json({ error: "Property not found" }, { status: 404 });
    }

    const inquiry = await PropertyInquiry.create({
      property: propertyId,
      owner: property.owner,
      applicantName,
      applicantPhone,
      applicantEmail,
      preferredMoveInDate: preferredMoveInDate ? new Date(preferredMoveInDate) : undefined,
      visitScheduleDate: visitScheduleDate ? new Date(visitScheduleDate) : undefined,
      message: message || "",
      status: visitScheduleDate ? "VISIT_SCHEDULED" : "NEW",
    });

    // Automatically send notification to property owner
    try {
      await Notification.create({
        recipient: property.owner,
        title: visitScheduleDate ? "📅 New Property Visit Scheduled!" : "📩 New Tenant Inquiry Received!",
        message: `${applicantName} (${applicantPhone}) has ${
          visitScheduleDate
            ? `scheduled a visit for ${new Date(visitScheduleDate).toLocaleDateString("en-IN")}`
            : "inquired about renting"
        } ${property.title}.`,
        type: "INSPECTION_UPDATE",
        link: "/dashboard/owner/inquiries",
        isRead: false,
      });
    } catch (notifErr) {
      console.warn("Could not dispatch notification for inquiry:", notifErr);
    }

    return NextResponse.json(
      {
        message: "Inquiry submitted successfully! The landlord has been notified.",
        inquiry,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/inquiries error:", error);
    return NextResponse.json(
      { error: "Failed to submit property inquiry" },
      { status: 500 }
    );
  }
}
