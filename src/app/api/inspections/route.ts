import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import PropertyInspection from "@/models/PropertyInspection";
import Lease from "@/models/Lease";
import Notification from "@/models/Notification";

export async function GET() {
  try {
    const authUser = await getCurrentUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const query: any = {};
    if (authUser.role === "OWNER") {
      query.owner = authUser.userId;
    } else {
      query.tenant = authUser.userId;
    }

    const inspections = await PropertyInspection.find(query)
      .populate("property", "title location rent status images")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber")
      .sort({ createdAt: -1 });

    return NextResponse.json({ inspections });
  } catch (error: any) {
    console.error("GET /api/inspections error:", error);
    return NextResponse.json(
      { error: "Failed to fetch inspection records" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authUser = await getCurrentUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      propertyId,
      leaseId,
      tenantId,
      inspectionType,
      rooms,
      initialDeposit = 0,
      overallNotes = "",
    } = body;

    if (!propertyId || !inspectionType || !rooms || rooms.length === 0) {
      return NextResponse.json(
        { error: "Property, inspection type, and room checklist are required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Calculate total deductions
    let totalDeduction = 0;
    rooms.forEach((r: any) => {
      totalDeduction += Number(r.deductionAmount) || 0;
    });

    const depositNum = Number(initialDeposit) || 0;
    const finalRefundAmount = Math.max(0, depositNum - totalDeduction);

    let effectiveTenantId = tenantId;
    let effectiveOwnerId = authUser.userId;

    if (!effectiveTenantId && leaseId) {
      const lease = await Lease.findById(leaseId);
      if (lease) {
        effectiveTenantId = lease.tenant;
      }
    }

    const inspection = await PropertyInspection.create({
      property: propertyId,
      lease: leaseId || undefined,
      tenant: effectiveTenantId,
      owner: effectiveOwnerId,
      inspectionType,
      status: "SUBMITTED",
      rooms,
      totalDeduction,
      initialDeposit: depositNum,
      finalRefundAmount,
      signedByOwner: true,
      ownerSignedAt: new Date(),
      signedByTenant: false,
      inspectionDate: new Date(),
      overallNotes,
    });

    // Send notification to tenant
    if (effectiveTenantId) {
      await Notification.create({
        recipient: effectiveTenantId,
        sender: authUser.userId,
        title: `${inspectionType === "MOVE_IN" ? "Move-In" : "Move-Out"} Inspection Handover`,
        message: `Your landlord has logged the digital condition inspection report. Please review room conditions and sign off.`,
        type: "INSPECTION",
        link: `/dashboard/tenant/inspections`,
      });
    }

    return NextResponse.json({
      message: "Property inspection report saved successfully.",
      inspection,
    });
  } catch (error: any) {
    console.error("POST /api/inspections error:", error);
    return NextResponse.json(
      { error: "Failed to create inspection report" },
      { status: 500 }
    );
  }
}
