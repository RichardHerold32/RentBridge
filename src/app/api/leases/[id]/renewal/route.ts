import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Lease from "@/models/Lease";

// POST: Owner sends a lease renewal offer
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await getCurrentUser();
    if (!authUser || authUser.role !== "OWNER") {
      return NextResponse.json(
        { error: "Unauthorized. Landlord access required." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await req.json();
    const { offeredRent, newStartDate, newEndDate, notes } = body;

    if (!offeredRent || !newStartDate || !newEndDate) {
      return NextResponse.json(
        { error: "Proposed rent, start date, and end date are required for renewal." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const lease = await Lease.findOne({ _id: id, owner: authUser.userId });
    if (!lease) {
      return NextResponse.json({ error: "Lease not found" }, { status: 404 });
    }

    lease.renewalOffer = {
      offeredRent: Number(offeredRent),
      newStartDate: new Date(newStartDate),
      newEndDate: new Date(newEndDate),
      status: "OFFERED",
      notes: notes || "11-month lease extension offer",
      offeredAt: new Date(),
    };

    await lease.save();

    return NextResponse.json({
      message: "Lease renewal offer sent to tenant successfully.",
      lease,
    });
  } catch (error: any) {
    console.error("Renewal POST error:", error);
    return NextResponse.json(
      { error: "Failed to create renewal offer" },
      { status: 500 }
    );
  }
}

// PATCH: Tenant accepts or declines the renewal offer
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
    const { action } = body; // "ACCEPT" | "DECLINE"

    if (!["ACCEPT", "DECLINE"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Must be ACCEPT or DECLINE." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const lease = await Lease.findById(id);
    if (!lease) {
      return NextResponse.json({ error: "Lease not found" }, { status: 404 });
    }

    // Check ownership or tenancy
    if (
      lease.tenant.toString() !== authUser.userId &&
      lease.owner.toString() !== authUser.userId
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (!lease.renewalOffer || lease.renewalOffer.status !== "OFFERED") {
      return NextResponse.json(
        { error: "No active pending renewal offer found for this lease." },
        { status: 400 }
      );
    }

    if (action === "ACCEPT") {
      // Apply the renewed rent and extension dates to active lease
      lease.monthlyRent = lease.renewalOffer.offeredRent;
      lease.startDate = lease.renewalOffer.newStartDate;
      lease.endDate = lease.renewalOffer.newEndDate;
      lease.status = "ACTIVE";
      lease.renewalOffer.status = "ACCEPTED";
      lease.renewalOffer.respondedAt = new Date();
    } else {
      lease.renewalOffer.status = "DECLINED";
      lease.renewalOffer.respondedAt = new Date();
    }

    await lease.save();

    return NextResponse.json({
      message:
        action === "ACCEPT"
          ? "Lease renewal accepted! Agreement terms and dates have been updated."
          : "Lease renewal offer declined.",
      lease,
    });
  } catch (error: any) {
    console.error("Renewal PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to process renewal response" },
      { status: 500 }
    );
  }
}
