"use client";

import { useState } from "react";

export type RenewalModalProps = {
  mode: "OWNER_OFFER" | "TENANT_REVIEW";
  lease: {
    _id: string;
    property?: {
      title: string;
      location: string;
    };
    tenant?: {
      name: string;
      email: string;
    };
    owner?: {
      name: string;
      email: string;
    };
    monthlyRent: number;
    endDate: string;
    renewalOffer?: {
      offeredRent: number;
      newStartDate: string;
      newEndDate: string;
      status: "NONE" | "OFFERED" | "ACCEPTED" | "DECLINED";
      notes?: string;
    };
  };
  onClose: () => void;
  onSuccess: () => void;
};

export default function LeaseRenewalModal({
  mode,
  lease,
  onClose,
  onSuccess,
}: RenewalModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Default +5% escalation for Indian rental contracts
  const defaultRent = Math.round(lease.monthlyRent * 1.05);
  const currentEnd = new Date(lease.endDate);
  const defaultStartDate = new Date(currentEnd.getTime() + 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
  const defaultEndDate = new Date(currentEnd.getTime() + 335 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [form, setForm] = useState({
    offeredRent: defaultRent.toString(),
    newStartDate: defaultStartDate,
    newEndDate: defaultEndDate,
    notes: "Annual 11-month lease extension with standard 5% escalation clause.",
  });

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch(`/api/leases/${lease._id}/renewal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offeredRent: Number(form.offeredRent),
          newStartDate: form.newStartDate,
          newEndDate: form.newEndDate,
          notes: form.notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to send renewal offer");
        return;
      }

      onSuccess();
      onClose();
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTenantAction = async (action: "ACCEPT" | "DECLINE") => {
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch(`/api/leases/${lease._id}/renewal`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to update renewal offer");
        return;
      }

      onSuccess();
      onClose();
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8 border border-gray-100 text-gray-900 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-xl font-bold">
              ⏰
            </span>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {mode === "OWNER_OFFER" ? "Offer Lease Renewal" : "Review Renewal Offer"}
              </h2>
              <p className="text-xs text-gray-500">
                {lease.property?.title || "Residential Property"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
          >
            ✕
          </button>
        </div>

        {mode === "OWNER_OFFER" ? (
          <form onSubmit={handleSendOffer} className="space-y-4">
            <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100/50 flex justify-between items-center text-xs">
              <div>
                <span className="text-gray-500 block">Current Rent:</span>
                <span className="text-base font-extrabold text-gray-900">
                  ₹{lease.monthlyRent.toLocaleString("en-IN")}/mo
                </span>
              </div>
              <div className="text-right">
                <span className="text-gray-500 block">Expires On:</span>
                <span className="font-bold text-gray-800">
                  {new Date(lease.endDate).toLocaleDateString("en-IN")}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Proposed Monthly Rent (₹) * (+5% suggested)
              </label>
              <input
                type="number"
                required
                min={1}
                value={form.offeredRent}
                onChange={(e) => setForm({ ...form, offeredRent: e.target.value })}
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Extension Start Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.newStartDate}
                  onChange={(e) => setForm({ ...form, newStartDate: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Extension End Date *
                </label>
                <input
                  type="date"
                  required
                  value={form.newEndDate}
                  onChange={(e) => setForm({ ...form, newEndDate: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Renewal Terms / Notes
              </label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
              />
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                {errorMsg}
              </p>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-xl bg-indigo-600 py-3 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
              >
                {submitting ? "Sending..." : "Send Renewal Offer"}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4 text-xs">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-5 space-y-3">
              <div className="flex justify-between items-center border-b border-emerald-200/60 pb-3">
                <div>
                  <span className="text-emerald-800 text-[11px] block">Current Monthly Rent:</span>
                  <span className="text-gray-500 font-medium line-through">
                    ₹{lease.monthlyRent.toLocaleString("en-IN")}/mo
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-emerald-800 text-[11px] block font-bold">
                    Proposed New Rent:
                  </span>
                  <span className="text-xl font-black text-emerald-700">
                    ₹{lease.renewalOffer?.offeredRent.toLocaleString("en-IN")}/mo
                  </span>
                </div>
              </div>

              <div className="flex justify-between text-emerald-950">
                <span>New Extended Term:</span>
                <span className="font-bold">
                  {lease.renewalOffer?.newStartDate &&
                    new Date(lease.renewalOffer.newStartDate).toLocaleDateString("en-IN")}{" "}
                  →{" "}
                  {lease.renewalOffer?.newEndDate &&
                    new Date(lease.renewalOffer.newEndDate).toLocaleDateString("en-IN")}
                </span>
              </div>

              {lease.renewalOffer?.notes && (
                <p className="text-emerald-800 text-[11px] pt-1">
                  💬 Landlord note: "{lease.renewalOffer.notes}"
                </p>
              )}
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                {errorMsg}
              </p>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleTenantAction("DECLINE")}
                className="flex-1 rounded-xl border border-red-200 py-3 text-xs font-semibold text-red-600 hover:bg-red-50 transition"
              >
                Decline Offer
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleTenantAction("ACCEPT")}
                className="flex-1 rounded-xl bg-emerald-600 py-3 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <span>✓</span>
                <span>{submitting ? "Updating Lease..." : "Accept & Extend Lease"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
