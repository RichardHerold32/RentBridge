import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import TenantVerification from "@/models/TenantVerification";

export async function PATCH(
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
    const { status, rejectionReason } = body;

    if (!["VERIFIED", "REJECTED", "PENDING"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value. Must be VERIFIED or REJECTED." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const verification = await TenantVerification.findById(id);
    if (!verification) {
      return NextResponse.json(
        { error: "Verification record not found" },
        { status: 404 }
      );
    }

    verification.status = status;
    if (status === "VERIFIED") {
      verification.verifiedBy = authUser.userId as any;
      verification.verifiedAt = new Date();
      verification.rejectionReason = "";
    } else if (status === "REJECTED") {
      verification.rejectionReason =
        rejectionReason || "Identity document or employment proof could not be verified.";
      verification.verifiedBy = authUser.userId as any;
      verification.verifiedAt = new Date();
    }

    await verification.save();

    return NextResponse.json({
      message: `Tenant KYC status successfully updated to ${status}`,
      verification,
    });
  } catch (error: any) {
    console.error("KYC PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update KYC status" },
      { status: 500 }
    );
  }
}
