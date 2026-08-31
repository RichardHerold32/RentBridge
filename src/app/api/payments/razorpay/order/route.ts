import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import Payment from "@/models/Payment";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    await connectToDatabase();

    const { paymentId } = await req.json();
    const payment = await Payment.findById(paymentId);

    if (!payment) {
      return NextResponse.json({ error: "Payment record not found" }, { status: 404 });
    }

    if (payment.tenant.toString() !== currentUser.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      try {
        const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
        const orderRes = await fetch("https://api.razorpay.com/v1/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${auth}`,
          },
          body: JSON.stringify({
            amount: payment.amount * 100, // amount in paise
            currency: "INR",
            receipt: `rcpt_${payment._id.toString().slice(-8)}`,
            notes: { paymentId: payment._id.toString() },
          }),
        });

        if (orderRes.ok) {
          const orderData = await orderRes.json();
          return NextResponse.json({
            orderId: orderData.id,
            amount: payment.amount,
            currency: "INR",
            keyId,
            isSimulation: false,
          });
        }
      } catch (err) {
        console.warn("Razorpay API error, falling back to instant sandbox mode:", err);
      }
    }

    // Instant sandbox test order
    const mockOrderId = `order_sim_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    return NextResponse.json({
      orderId: mockOrderId,
      amount: payment.amount,
      currency: "INR",
      keyId: "rzp_test_rentbridge_mock",
      isSimulation: true,
    });
  } catch (error) {
    console.error("Payment order generation error:", error);
    return NextResponse.json({ error: "Failed to generate payment order" }, { status: 500 });
  }
}
