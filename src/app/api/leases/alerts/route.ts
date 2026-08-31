import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getCurrentUser } from "@/lib/auth";
import Lease from "@/models/Lease";
import Payment from "@/models/Payment";
import Property from "@/models/Property";
import User from "@/models/User";

export async function GET() {
  try {
    const authUser = await getCurrentUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    let query: any = { status: "ACTIVE" };
    if (authUser.role === "OWNER") {
      query.owner = authUser.userId;
    } else {
      query.tenant = authUser.userId;
    }

    const activeLeases = await Lease.find(query)
      .populate("property", "title location")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    const expiringSoon = activeLeases.filter((l) => {
      const end = new Date(l.endDate);
      return end >= now && end <= thirtyDaysFromNow;
    });

    const activeRenewalOffers = activeLeases.filter(
      (l) => l.renewalOffer && l.renewalOffer.status === "OFFERED"
    );

    // Overdue payments check
    let paymentQuery: any = { status: { $in: ["PENDING", "OVERDUE"] }, dueDate: { $lt: now } };
    if (authUser.role === "OWNER") {
      paymentQuery.owner = authUser.userId;
    } else {
      paymentQuery.tenant = authUser.userId;
    }

    const overduePayments = await Payment.find(paymentQuery)
      .populate("property", "title")
      .populate("tenant", "name");

    return NextResponse.json({
      alerts: {
        expiringSoonCount: expiringSoon.length,
        expiringSoonLeases: expiringSoon.map((l) => {
          const daysLeft = Math.ceil(
            (new Date(l.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
          );
          return {
            _id: l._id,
            property: l.property,
            tenant: l.tenant,
            owner: l.owner,
            endDate: l.endDate,
            monthlyRent: l.monthlyRent,
            daysLeft,
            renewalOffer: l.renewalOffer,
          };
        }),
        activeRenewalOffersCount: activeRenewalOffers.length,
        activeRenewalOffers: activeRenewalOffers.map((l) => ({
          _id: l._id,
          property: l.property,
          tenant: l.tenant,
          owner: l.owner,
          monthlyRent: l.monthlyRent,
          renewalOffer: l.renewalOffer,
        })),
        overduePaymentsCount: overduePayments.length,
        overduePayments,
      },
    });
  } catch (error: any) {
    console.error("GET /api/leases/alerts error:", error);
    return NextResponse.json(
      { error: "Failed to fetch lease alerts" },
      { status: 500 }
    );
  }
}
