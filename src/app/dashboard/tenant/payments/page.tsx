"use client";

import { useEffect, useState } from "react";
import HraReceiptModal from "@/components/HraReceiptModal";

type TenantPayment = {
  _id: string;
  property: {
    _id: string;
    title: string;
    location: string;
  };
  owner: {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
  };
  tenant: {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  type: "RENT" | "DEPOSIT" | "MAINTENANCE" | "UTILITY" | "OTHER";
  dueDate: string;
  paidDate?: string;
  paymentMethod?: string;
  status: "PENDING" | "PAID" | "OVERDUE" | "FAILED" | "WAIVED";
  transactionId?: string;
  notes?: string;
  createdAt: string;
};

export default function TenantPaymentsPage() {
  const [payments, setPayments] = useState<TenantPayment[]>([]);
  const [loading, setLoading] = useState(true);

  // Pay Modal State
  const [activePayment, setActivePayment] = useState<TenantPayment | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"UPI" | "CARD" | "NETBANKING">("UPI");
  const [upiId, setUpiId] = useState("");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [paySuccess, setPaySuccess] = useState(false);

  // Receipt Modal State
  const [receiptPayment, setReceiptPayment] = useState<TenantPayment | null>(null);
  const [selectedHraPayment, setSelectedHraPayment] = useState<any | null>(null);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/payments");
      if (res.ok) {
        const data = await res.json();
        setPayments(data.payments || []);
      }
    } catch (err) {
      console.error("Failed to load tenant payments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleOpenPay = (payment: TenantPayment) => {
    setActivePayment(payment);
    setPaymentMethod("UPI");
    setUpiId("tenant@upi");
    setPayError("");
    setPaySuccess(false);
  };

  const handleProcessPayment = async () => {
    if (!activePayment) return;
    setPaying(true);
    setPayError("");

    try {
      // Step 1: Create Order
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: activePayment._id }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setPayError(orderData.error || "Could not initiate payment");
        setPaying(false);
        return;
      }

      // Step 2: Verify / Complete Payment
      const verifyRes = await fetch("/api/payments/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: activePayment._id,
          razorpayOrderId: orderData.orderId,
          razorpayPaymentId: `PAY-${Date.now()}-${Math.random().toString(36).substring(4).toUpperCase()}`,
          paymentMethod,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        setPayError(verifyData.error || "Payment verification failed");
        setPaying(false);
        return;
      }

      setPaySuccess(true);
      setTimeout(() => {
        setActivePayment(null);
        fetchPayments();
      }, 1500);
    } catch {
      setPayError("Something went wrong processing your transaction.");
    } finally {
      setPaying(false);
    }
  };

  const pendingPayments = payments.filter(
    (p) => p.status === "PENDING" || p.status === "OVERDUE"
  );
  const settledPayments = payments.filter((p) => p.status === "PAID");

  return (
    <>
      <div className={`space-y-8 ${receiptPayment || selectedHraPayment ? "print:hidden" : ""}`}>
        {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Rent & Fee Invoices
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Pay your monthly rent seamlessly via UPI, Debit/Credit Card, or Netbanking and access official receipts.
        </p>
      </div>

      {/* Pending Dues Alert Box */}
      {pendingPayments.length > 0 && (
        <div className="rounded-3xl bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <span className="inline-block rounded-full bg-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-300">
                🔔 Pending Rent Payment
              </span>
              <h2 className="text-3xl font-extrabold text-white mt-3">
                ₹{pendingPayments[0].amount.toLocaleString("en-IN")}
              </h2>
              <p className="text-xs text-indigo-200 mt-1">
                {pendingPayments[0].property?.title} • Due by{" "}
                <strong className="text-white">
                  {new Date(pendingPayments[0].dueDate).toLocaleDateString("en-IN")}
                </strong>
              </p>
            </div>
            <button
              onClick={() => handleOpenPay(pendingPayments[0])}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold px-7 py-3.5 text-sm shadow-lg hover:shadow-indigo-500/25 transition-all self-start sm:self-auto"
            >
              Pay Now (Instant UPI / Card) →
            </button>
          </div>
        </div>
      )}

      {/* Pending Invoices List */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-gray-900">Pending Invoices</h2>
        {loading ? (
          <div className="h-24 bg-gray-200 rounded-2xl animate-pulse" />
        ) : pendingPayments.length === 0 ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5 text-center">
            <span className="text-emerald-700 font-semibold text-sm">
              ✓ All rent and dues are currently settled! No pending invoices.
            </span>
          </div>
        ) : (
          <div className="grid gap-3">
            {pendingPayments.map((p) => (
              <div
                key={p._id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-sm">
                      {p.property?.title}
                    </h3>
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600 uppercase">
                      {p.type}
                    </span>
                    <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-bold uppercase">
                      {p.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Due: {new Date(p.dueDate).toLocaleDateString("en-IN")} • Landlord: {p.owner?.name}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span className="text-xl font-extrabold text-gray-900">
                    ₹{p.amount.toLocaleString("en-IN")}
                  </span>
                  <button
                    onClick={() => handleOpenPay(p)}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 shadow-sm transition"
                  >
                    Pay Invoice
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment History & Receipts */}
      <div className="space-y-4 pt-4">
        <h2 className="text-base font-bold text-gray-900">Payment History & Receipts</h2>
        {settledPayments.length === 0 ? (
          <p className="text-xs text-gray-400 py-6 text-center">No past payment transactions recorded.</p>
        ) : (
          <div className="grid gap-3">
            {settledPayments.map((p) => (
              <div
                key={p._id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900 text-sm">
                      {p.property?.title}
                    </h3>
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      Paid ✓
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Paid on {p.paidDate ? new Date(p.paidDate).toLocaleDateString("en-IN") : "N/A"} via{" "}
                    <strong className="text-gray-700">{p.paymentMethod || "ONLINE"}</strong>
                    {p.transactionId && ` • Txn: ${p.transactionId}`}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <span className="text-lg font-bold text-emerald-600 mr-2">
                    ₹{p.amount.toLocaleString("en-IN")}
                  </span>
                  <button
                    onClick={() => setReceiptPayment(p)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-semibold px-3 py-1.5 transition"
                  >
                    <svg className="h-3.5 w-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Receipt
                  </button>
                  <button
                    onClick={() => setSelectedHraPayment(p)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1.5 transition"
                  >
                    <span>🧾</span>
                    <span>HRA Tax Receipt</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pay Online Modal */}
      {activePayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Rent Payment Checkout</h2>
                <p className="text-xs text-gray-500 mt-0.5">{activePayment.property?.title}</p>
              </div>
              <button
                onClick={() => setActivePayment(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            {paySuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 text-3xl animate-bounce">
                  ✓
                </div>
                <h3 className="text-lg font-bold text-gray-900">Payment Successful!</h3>
                <p className="text-xs text-gray-500">
                  ₹{activePayment.amount.toLocaleString("en-IN")} has been credited to your landlord.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Total amount */}
                <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-4 text-center">
                  <span className="text-xs text-indigo-600 uppercase font-semibold">Total Payable</span>
                  <p className="text-3xl font-extrabold text-indigo-950 mt-1">
                    ₹{activePayment.amount.toLocaleString("en-IN")}
                  </p>
                </div>

                {/* Payment Methods */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                    Select Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "UPI", label: "UPI", icon: "📱" },
                      { id: "CARD", label: "Card", icon: "💳" },
                      { id: "NETBANKING", label: "NetBanking", icon: "🏛️" },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-3 text-xs font-semibold transition ${
                          paymentMethod === m.id
                            ? "border-indigo-600 bg-indigo-50/50 text-indigo-600 shadow-sm"
                            : "border-gray-200 text-gray-700 hover:bg-gray-50"
                        }`}
                      >
                        <span className="text-lg">{m.icon}</span>
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {paymentMethod === "UPI" && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                      UPI VPA ID
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. mobile@upi or username@okhdfcbank"
                      className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                )}

                {payError && (
                  <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                    {payError}
                  </p>
                )}

                <div className="pt-3">
                  <button
                    type="button"
                    disabled={paying}
                    onClick={handleProcessPayment}
                    className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {paying ? "Processing Payment..." : `Authorize & Pay ₹${activePayment.amount.toLocaleString("en-IN")}`}
                  </button>
                  <p className="mt-2 text-center text-[10px] text-gray-400">
                    🔒 256-bit encrypted secure transaction powered by RentBridge
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>

    {/* Receipt Modal */}
    {receiptPayment && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto print:static print:p-0 print:m-0 print:bg-transparent print:w-full print:block">
        <div className="relative w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8 border border-gray-100 print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none">
          {/* Receipt Header */}
          <div className="text-center border-b border-dashed border-gray-200 pb-4 mb-4">
            <span className="inline-block rounded-lg bg-indigo-600 text-white px-3 py-1 text-xs font-bold mb-2">
              RentBridge Official Receipt
            </span>
            <h2 className="text-lg font-bold text-gray-900">Rent Payment Acknowledgment</h2>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Receipt #{receiptPayment._id.slice(-8).toUpperCase()}
            </p>
          </div>

          {/* Receipt Details */}
          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Property:</span>
              <span className="font-bold text-gray-900">{receiptPayment.property?.title}</span>
            </div>

            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Tenant Name:</span>
              <span className="font-bold text-gray-900">{receiptPayment.tenant?.name}</span>
            </div>

            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Landlord / Owner:</span>
              <span className="font-bold text-gray-900">{receiptPayment.owner?.name}</span>
            </div>

            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Payment Date:</span>
              <span className="font-bold text-gray-900">
                {receiptPayment.paidDate
                  ? new Date(receiptPayment.paidDate).toLocaleString("en-IN")
                  : "N/A"}
              </span>
            </div>

            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Payment Method:</span>
              <span className="font-bold text-gray-900">
                {receiptPayment.paymentMethod || "ONLINE"}
              </span>
            </div>

            <div className="flex justify-between py-1 border-b border-gray-100">
              <span className="text-gray-500">Transaction Ref:</span>
              <span className="font-mono text-gray-700 text-[11px]">
                {receiptPayment.transactionId || "TXN-RB-AUTO"}
              </span>
            </div>

            <div className="flex justify-between py-2 bg-emerald-50 rounded-xl px-3 mt-4 text-emerald-950">
              <span className="font-bold">Total Paid:</span>
              <span className="text-base font-extrabold text-emerald-700">
                ₹{receiptPayment.amount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 mt-6 print:hidden">
            <button
              type="button"
              onClick={() => setReceiptPayment(null)}
              className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition"
            >
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>
    )}

    {/* Official HRA Tax Receipt Modal */}
    {selectedHraPayment && (
      <HraReceiptModal
        payment={selectedHraPayment}
        onClose={() => setSelectedHraPayment(null)}
      />
    )}
  </>
  );
}
