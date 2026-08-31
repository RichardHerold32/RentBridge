import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import Payment from "@/models/Payment";
import { connectToDatabase } from "@/lib/mongodb";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    await connectToDatabase();

    const body = await req.json();
    const { paymentId, razorpayPaymentId, razorpayOrderId, razorpaySignature, paymentMethod = "UPI" } = body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    if (payment.tenant.toString() !== currentUser.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Verify signature if live secret is available
    if (keySecret && razorpayOrderId && razorpayPaymentId && razorpaySignature) {
      const generatedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");

      if (generatedSignature !== razorpaySignature) {
        return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
      }
    }

    const txnId =
      razorpayPaymentId ||
      `TXN-RB-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const receiptUrl = `https://rentbridge.app/receipts/${payment._id}`;

    const updatedPayment = await Payment.findByIdAndUpdate(
      paymentId,
      {
        $set: {
          status: "PAID",
          paidDate: new Date(),
          paymentMethod: paymentMethod || "UPI",
          transactionId: txnId,
          receiptUrl,
        },
      },
      { new: true }
    )
      .populate("property", "title location rent")
      .populate("tenant", "name email phoneNumber")
      .populate("owner", "name email phoneNumber");

    return NextResponse.json({
      message: "Payment successfully verified and recorded",
      payment: updatedPayment,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json({ error: "Failed to verify payment" }, { status: 500 });
  }
}
