import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import TenantVerification from "@/models/TenantVerification";
import Lease from "@/models/Lease";
import User from "@/models/User";

export async function GET() {
  try {
    const authUser = await getCurrentUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    if (authUser.role === "TENANT") {
      const verification = await TenantVerification.findOne({
        tenant: authUser.userId,
      }).populate("verifiedBy", "name email");

      return NextResponse.json({ verification });
    }

    // OWNER: Retrieve KYC records for tenants associated with owner's leases or all submissions
    const ownerLeases = await Lease.find({ owner: authUser.userId }).select("tenant property");
    const tenantIds = Array.from(new Set(ownerLeases.map((l) => l.tenant.toString())));

    let verifications;
    if (tenantIds.length > 0) {
      verifications = await TenantVerification.find({
        tenant: { $in: tenantIds },
      })
        .populate("tenant", "name email phoneNumber")
        .populate("verifiedBy", "name email")
        .sort({ updatedAt: -1 });
    } else {
      // Fallback if no active leases yet: show all verifications for demo
      verifications = await TenantVerification.find()
        .populate("tenant", "name email phoneNumber")
        .populate("verifiedBy", "name email")
        .sort({ updatedAt: -1 });
    }

    return NextResponse.json({ verifications });
  } catch (error: any) {
    console.error("KYC GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch KYC verification records" },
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
      idType,
      idNumber,
      idDocumentUrl,
      employmentType,
      companyName,
      designation,
      monthlyIncome,
      employmentProofUrl,
      emergencyContact,
      permanentAddress,
    } = body;

    if (!idNumber || !idType) {
      return NextResponse.json(
        { error: "Identification type and number are required." },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const verification = await TenantVerification.findOneAndUpdate(
      { tenant: authUser.userId },
      {
        tenant: authUser.userId,
        idType,
        idNumber,
        idDocumentUrl: idDocumentUrl || "",
        employmentType: employmentType || "SALARIED",
        companyName: companyName || "",
        designation: designation || "",
        monthlyIncome: Number(monthlyIncome) || 0,
        employmentProofUrl: employmentProofUrl || "",
        emergencyContact: emergencyContact || { name: "", phone: "", relationship: "" },
        permanentAddress: permanentAddress || "",
        status: "PENDING",
        rejectionReason: "",
        submittedAt: new Date(),
      },
      { upsert: true, new: true, runValidators: true }
    );

    return NextResponse.json(
      { message: "KYC documents submitted successfully for verification.", verification },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("KYC POST error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to submit KYC verification details" },
      { status: 500 }
    );
  }
}
