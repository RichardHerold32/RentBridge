"use client";

import { useEffect, useState } from "react";
import HraReceiptModal from "@/components/HraReceiptModal";

type PaymentItem = {
  _id: string;
  property: {
    _id: string;
    title: string;
    location: string;
  };
  lease?: {
    _id: string;
    monthlyRent: number;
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
    phoneNumber?: string;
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

type ActiveLeaseOption = {
  _id: string;
  property: {
    _id: string;
    title: string;
  };
  tenant: {
    _id: string;
    name: string;
    email: string;
  };
  monthlyRent: number;
  rentDueDay: number;
};

export default function OwnerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [activeLeases, setActiveLeases] = useState<ActiveLeaseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedHraPayment, setSelectedHraPayment] = useState<any | null>(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    leaseId: "",
    propertyId: "",
    tenantId: "",
    amount: "",
    type: "RENT" as PaymentItem["type"],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    notes: "Monthly rent invoice",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [paymentsRes, leasesRes] = await Promise.all([
        fetch("/api/payments"),
        fetch("/api/leases"),
      ]);

      if (paymentsRes.ok) {
        const data = await paymentsRes.json();
        setPayments(data.payments || []);
      }

      if (leasesRes.ok) {
        const data = await leasesRes.json();
        const active = (data.leases || []).filter((l: any) => l.status === "ACTIVE");
        setActiveLeases(active);
      }
    } catch (err) {
      console.error("Failed to load owner payments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectLease = (leaseId: string) => {
    const lease = activeLeases.find((l) => l._id === leaseId);
    if (lease) {
      setForm((prev) => ({
        ...prev,
        leaseId: lease._id,
        propertyId: lease.property._id,
        tenantId: lease.tenant._id,
        amount: lease.monthlyRent.toString(),
      }));
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    if (!form.propertyId || !form.tenantId) {
      setFormError("Please select an active lease or property with an assigned tenant.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: form.propertyId,
          leaseId: form.leaseId || undefined,
          tenantId: form.tenantId,
          amount: Number(form.amount),
          type: form.type,
          dueDate: form.dueDate,
          notes: form.notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to generate invoice");
        return;
      }

      setShowModal(false);
      setForm({
        leaseId: "",
        propertyId: "",
        tenantId: "",
        amount: "",
        type: "RENT",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        notes: "Monthly rent invoice",
      });
      fetchData();
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (paymentId: string) => {
    const confirmed = window.confirm(
      "Mark this invoice as PAID (Offline Cash / Direct Bank Transfer)?"
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/payments/${paymentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "PAID",
          paymentMethod: "CASH",
          notes: "Marked as paid manually by owner.",
        }),
      });

      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error("Failed to update payment status:", err);
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this payment record?");
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/payments/${paymentId}`, { method: "DELETE" });
      if (res.ok) {
        setPayments((prev) => prev.filter((p) => p._id !== paymentId));
      }
    } catch (err) {
      console.error("Failed to delete payment:", err);
    }
  };

  const totalBilled = payments.reduce((acc, p) => acc + p.amount, 0);
  const totalPaid = payments
    .filter((p) => p.status === "PAID")
    .reduce((acc, p) => acc + p.amount, 0);
  const totalPending = payments
    .filter((p) => p.status === "PENDING" || p.status === "OVERDUE")
    .reduce((acc, p) => acc + p.amount, 0);

  const filteredPayments = payments.filter(
    (p) => filterStatus === "ALL" || p.status === filterStatus
  );

  return (
    <>
      <div className={`space-y-6 ${selectedHraPayment ? "print:hidden" : ""}`}>
        {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Rent Invoicing & Accounts
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Generate monthly rental bills, track payment receipts, and reconcile collections.
          </p>
        </div>
        <button
          onClick={() => {
            setFormError("");
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Issue Rent Invoice
        </button>
      </div>

      {/* Financial Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Total Billed
          </span>
          <p className="mt-2 text-2xl font-extrabold text-gray-900">
            ₹{totalBilled.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-gray-500">{payments.length} total invoice(s)</p>
        </div>

        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Total Collected
          </span>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            ₹{totalPaid.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {payments.filter((p) => p.status === "PAID").length} settled invoice(s)
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            Pending / Overdue
          </span>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">
            ₹{totalPending.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {payments.filter((p) => p.status === "PENDING" || p.status === "OVERDUE").length} awaiting payment
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-2 rounded-2xl border border-gray-100 shadow-sm w-fit">
        {["ALL", "PENDING", "PAID", "OVERDUE"].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
              filterStatus === st
                ? "bg-slate-900 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {st} ({st === "ALL" ? payments.length : payments.filter((p) => p.status === st).length})
          </button>
        ))}
      </div>

      {/* Invoices List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
            💳
          </div>
          <h3 className="text-base font-bold text-gray-900">No payment invoices found</h3>
          <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
            {filterStatus !== "ALL"
              ? `No invoices in "${filterStatus}" status.`
              : "Generate a new monthly rent bill by clicking Issue Rent Invoice above."}
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredPayments.map((p) => (
            <div
              key={p._id}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-gray-900">
                    {p.property?.title || "Rental Property"}
                  </h3>
                  <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600 uppercase">
                    {p.type}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      p.status === "PAID"
                        ? "bg-emerald-100 text-emerald-800"
                        : p.status === "OVERDUE"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 pt-1">
                  <span>👤 Tenant: <strong className="text-gray-900">{p.tenant?.name}</strong></span>
                  <span>📅 Due Date: <strong className="text-gray-900">{new Date(p.dueDate).toLocaleDateString("en-IN")}</strong></span>
                  {p.paidDate && (
                    <span>
                      ✓ Paid: {new Date(p.paidDate).toLocaleDateString("en-IN")}{" "}
                      via <strong className="text-emerald-700">{p.paymentMethod || "ONLINE"}</strong>
                    </span>
                  )}
                  {p.transactionId && (
                    <span className="font-mono text-[11px] text-gray-400">
                      ID: {p.transactionId}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 shrink-0 gap-3">
                <div className="text-left md:text-right">
                  <p className="text-xl font-extrabold text-gray-900">
                    ₹{p.amount.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {p.status === "PAID" && (
                    <button
                      onClick={() =>
                        setSelectedHraPayment({
                          _id: p._id,
                          amount: p.amount,
                          dueDate: p.dueDate,
                          paidDate: p.paidDate,
                          paymentMethod: p.paymentMethod,
                          transactionId: p.transactionId,
                          tenant: {
                            name: p.tenant?.name || "Tenant",
                            email: p.tenant?.email || "",
                            phoneNumber: p.tenant?.phoneNumber,
                          },
                          owner: {
                            name: p.owner?.name || "Landlord",
                            email: p.owner?.email || "",
                            phoneNumber: p.owner?.phoneNumber,
                          },
                          property: {
                            title: p.property?.title || "Property",
                            location: p.property?.location || "Location",
                          },
                        })
                      }
                      className="rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition flex items-center gap-1"
                    >
                      <span>🧾</span>
                      <span>HRA Receipt</span>
                    </button>
                  )}
                  {p.status !== "PAID" && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const tenantPhone = (p.tenant?.phoneNumber || "").replace(/\D/g, "");
                          const tenantName = p.tenant?.name || "Tenant";
                          const propertyTitle = p.property?.title || "Rental Unit";
                          const amount = p.amount.toLocaleString("en-IN");
                          const dueDate = new Date(p.dueDate).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          });

                          const text = `Hi ${tenantName}, this is a friendly reminder from your landlord that rent of ₹${amount} for "${propertyTitle}" is due on ${dueDate}. You can review the invoice and pay securely on RentBridge: ${window.location.origin}/dashboard/tenant/payments`;

                          const targetPhone = tenantPhone
                            ? tenantPhone.length === 10
                              ? `91${tenantPhone}`
                              : tenantPhone
                            : "";
                          const waUrl = targetPhone
                            ? `https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`
                            : `https://wa.me/?text=${encodeURIComponent(text)}`;

                          window.open(waUrl, "_blank");
                        }}
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold shadow-xs transition flex items-center gap-1"
                        title="Send pre-filled WhatsApp rent reminder to tenant"
                      >
                        <span>📲</span>
                        <span>WhatsApp Reminder</span>
                      </button>
                      <button
                        onClick={() => handleMarkPaid(p._id)}
                        className="rounded-xl bg-gray-100 hover:bg-gray-200 border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-800 transition"
                      >
                        Mark Paid (Cash/Bank)
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => handleDeletePayment(p._id)}
                    className="rounded-xl border border-gray-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 px-2.5 py-1.5 text-xs font-semibold text-gray-500 transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Issue Invoice Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Generate Payment Invoice
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Create a monthly rent or fee invoice for your active tenant.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-4">
              {/* Select Active Lease */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Select Active Lease / Tenant *
                </label>
                <select
                  required
                  value={form.leaseId}
                  onChange={(e) => handleSelectLease(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                >
                  <option value="">-- Choose active lease --</option>
                  {activeLeases.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.property.title} – Tenant: {l.tenant.name} (₹{l.monthlyRent}/mo)
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount & Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Invoice Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Invoice Type
                  </label>
                  <select
                    value={form.type}
                    onChange={(e: any) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  >
                    <option value="RENT">Monthly Rent</option>
                    <option value="DEPOSIT">Security Deposit</option>
                    <option value="MAINTENANCE">Maintenance Fee</option>
                    <option value="UTILITY">Utility Charges (Water/Power)</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Payment Due Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Invoice Remarks / Note
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {formError && (
                <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                  {formError}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
                >
                  {submitting ? "Generating..." : "Generate Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>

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
