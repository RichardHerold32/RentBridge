import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import PropertyInspection from "@/models/PropertyInspection";
import Notification from "@/models/Notification";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getCurrentUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await connectToDatabase();

    const inspection = await PropertyInspection.findById(id)
      .populate("property")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    if (!inspection) {
      return NextResponse.json({ error: "Inspection not found" }, { status: 404 });
    }

    return NextResponse.json({ inspection });
  } catch (error: any) {
    console.error("GET /api/inspections/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch inspection details" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getCurrentUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const { action, status, rooms, overallNotes } = body;

    await connectToDatabase();

    const inspection = await PropertyInspection.findById(id);
    if (!inspection) {
      return NextResponse.json({ error: "Inspection not found" }, { status: 404 });
    }

    if (action === "SIGN_TENANT") {
      inspection.signedByTenant = true;
      inspection.tenantSignedAt = new Date();
      inspection.status = "APPROVED";
      await inspection.save();

      // Notify owner
      await Notification.create({
        recipient: inspection.owner,
        sender: authUser.userId,
        title: "Inspection Report Signed",
        message: `Tenant has digitally signed and approved the ${inspection.inspectionType === "MOVE_IN" ? "Move-In" : "Move-Out"} inspection report.`,
        type: "INSPECTION",
        link: `/dashboard/owner/inspections`,
      });

      return NextResponse.json({
        message: "Inspection digitally signed successfully.",
        inspection,
      });
    }

    if (action === "DISPUTE_TENANT") {
      inspection.status = "DISPUTED";
      if (overallNotes) {
        inspection.overallNotes = `${inspection.overallNotes}\n[Tenant Dispute Note]: ${overallNotes}`;
      }
      await inspection.save();

      // Notify owner
      await Notification.create({
        recipient: inspection.owner,
        sender: authUser.userId,
        title: "⚠️ Inspection Report Disputed",
        message: `Tenant has raised a dispute regarding the ${inspection.inspectionType === "MOVE_IN" ? "Move-In" : "Move-Out"} inspection audit.`,
        type: "INSPECTION",
        link: `/dashboard/owner/inspections`,
      });

      return NextResponse.json({
        message: "Dispute submitted to landlord.",
        inspection,
      });
    }

    // Owner general update
    if (rooms) {
      inspection.rooms = rooms;
      let totalDeduction = 0;
      rooms.forEach((r: any) => {
        totalDeduction += Number(r.deductionAmount) || 0;
      });
      inspection.totalDeduction = totalDeduction;
      inspection.finalRefundAmount = Math.max(
        0,
        inspection.initialDeposit - totalDeduction
      );
    }

    if (status) inspection.status = status;
    if (overallNotes) inspection.overallNotes = overallNotes;

    await inspection.save();

    return NextResponse.json({
      message: "Inspection report updated successfully.",
      inspection,
    });
  } catch (error: any) {
    console.error("PATCH /api/inspections/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update inspection report" },
      { status: 500 }
    );
  }
}
