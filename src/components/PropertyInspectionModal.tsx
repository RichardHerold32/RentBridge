"use client";

import { useState } from "react";

export type RoomItem = {
  roomName: string;
  condition: "EXCELLENT" | "GOOD" | "MINOR_WEAR" | "DAMAGED";
  notes?: string;
  photos: string[];
  deductionAmount?: number;
  damageDescription?: string;
};

export type InspectionData = {
  _id?: string;
  property: {
    _id: string;
    title: string;
    location: string;
  };
  tenant: {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
  };
  owner: {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
  };
  inspectionType: "MOVE_IN" | "MOVE_OUT";
  status: "DRAFT" | "SUBMITTED" | "APPROVED" | "DISPUTED";
  rooms: RoomItem[];
  totalDeduction: number;
  initialDeposit: number;
  finalRefundAmount: number;
  signedByTenant: boolean;
  tenantSignedAt?: string;
  signedByOwner: boolean;
  ownerSignedAt?: string;
  inspectionDate: string;
  overallNotes?: string;
};

export type PropertyInspectionModalProps = {
  data: InspectionData;
  isTenantView?: boolean;
  onClose: () => void;
  onSign?: (id: string) => Promise<void>;
  onDispute?: (id: string, reason: string) => Promise<void>;
};

export default function PropertyInspectionModal({
  data,
  isTenantView = false,
  onClose,
  onSign,
  onDispute,
}: PropertyInspectionModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [showDisputeInput, setShowDisputeInput] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");

  const handlePrint = () => {
    window.print();
  };

  const handleTenantSign = async () => {
    if (!data._id || !onSign) return;
    try {
      setSubmitting(true);
      await onSign(data._id);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTenantDispute = async () => {
    if (!data._id || !onDispute || !disputeReason.trim()) return;
    try {
      setSubmitting(true);
      await onDispute(data._id, disputeReason);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const getConditionBadge = (cond: string) => {
    switch (cond) {
      case "EXCELLENT":
        return <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">🌟 EXCELLENT</span>;
      case "GOOD":
        return <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800">✅ GOOD</span>;
      case "MINOR_WEAR":
        return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">⚠️ MINOR WEAR</span>;
      case "DAMAGED":
        return <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-800">❌ DAMAGED</span>;
      default:
        return null;
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl my-8 border border-gray-100 text-gray-900 overflow-hidden">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white/95 backdrop-blur-md px-6 py-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white text-lg shadow-md">
              📋
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-gray-900">
                  {data.inspectionType === "MOVE_IN" ? "Move-In Handover Audit" : "Move-Out Condition & Deposit Settlement"}
                </h2>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  data.status === "APPROVED"
                    ? "bg-emerald-100 text-emerald-800"
                    : data.status === "DISPUTED"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-800"
                }`}>
                  {data.status}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {data.property?.title} • {data.property?.location}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-700 transition"
            >
              <span>🖨️</span>
              <span>Print Report</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
            >
              <span>✕</span>
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Printable / Viewable Report Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto print:p-0">
          {/* Certificate Header Box */}
          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-slate-900 to-indigo-950 p-6 text-white shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-300">
                  RentBridge Official Digital Property Handover
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
                  {data.inspectionType === "MOVE_IN" ? "Move-In Inspection Audit" : "Move-Out Condition Certificate"}
                </h1>
                <p className="text-xs text-gray-300 mt-0.5">
                  Audit Date: {new Date(data.inspectionDate).toLocaleDateString("en-IN", { month: "long", day: "numeric", year: "numeric" })}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase text-gray-400 block font-semibold">Inspection Status</span>
                <span className="text-sm font-extrabold text-emerald-400">
                  {data.status === "APPROVED" ? "🛡️ Mutually Signed & Approved" : data.status}
                </span>
              </div>
            </div>

            {/* Parties Snapshot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <span className="text-[10px] font-bold uppercase text-indigo-300 block">Landlord / Owner</span>
                <p className="font-bold text-white mt-0.5">{data.owner?.name}</p>
                <p className="text-gray-300 text-[11px]">{data.owner?.email} {data.owner?.phoneNumber ? `• ${data.owner.phoneNumber}` : ""}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <span className="text-[10px] font-bold uppercase text-indigo-300 block">Tenant</span>
                <p className="font-bold text-white mt-0.5">{data.tenant?.name}</p>
                <p className="text-gray-300 text-[11px]">{data.tenant?.email} {data.tenant?.phoneNumber ? `• ${data.tenant.phoneNumber}` : ""}</p>
              </div>
            </div>
          </div>

          {/* Room by Room Audit Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
              <span>🔍</span>
              <span>Room-by-Room Condition Checklist</span>
            </h3>

            <div className="space-y-3">
              {data.rooms.map((room, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4 space-y-2 hover:border-gray-200 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-gray-900">{room.roomName}</span>
                    {getConditionBadge(room.condition)}
                  </div>

                  {room.notes && (
                    <p className="text-xs text-gray-600 bg-white p-2.5 rounded-xl border border-gray-100 leading-relaxed">
                      💬 <span className="font-medium">{room.notes}</span>
                    </p>
                  )}

                  {room.deductionAmount && room.deductionAmount > 0 ? (
                    <div className="rounded-xl bg-rose-50 border border-rose-100 p-2.5 text-xs text-rose-900 flex items-center justify-between">
                      <span>⚠️ Damage: {room.damageDescription || "Repair/Cleaning required"}</span>
                      <span className="font-bold text-rose-700">Deduction: ₹{room.deductionAmount.toLocaleString("en-IN")}</span>
                    </div>
                  ) : null}

                  {room.photos && room.photos.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {room.photos.map((ph, pidx) => (
                        <a
                          key={pidx}
                          href={ph}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-[11px] font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 rounded-lg px-2.5 py-1 hover:bg-indigo-100 transition"
                        >
                          <span>📸 Photo #{pidx + 1}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Financial Settlement Box (for Move-Out Inspections) */}
          {data.inspectionType === "MOVE_OUT" && (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 border border-emerald-200 p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-950 flex items-center gap-1">
                <span>💰</span> Security Deposit Refund Settlement
              </h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <span className="text-[10px] text-gray-500 font-semibold block">Initial Deposit Held</span>
                  <span className="text-base font-bold text-gray-900">₹{data.initialDeposit.toLocaleString("en-IN")}</span>
                </div>
                <div className="rounded-xl bg-white p-3 border border-rose-100">
                  <span className="text-[10px] text-rose-600 font-semibold block">Total Damage Deductions</span>
                  <span className="text-base font-bold text-rose-600">-₹{data.totalDeduction.toLocaleString("en-IN")}</span>
                </div>
                <div className="rounded-xl bg-emerald-600 p-3 text-white shadow-xs">
                  <span className="text-[10px] text-emerald-100 font-semibold block">Net Tenant Refund</span>
                  <span className="text-base font-black text-white">₹{data.finalRefundAmount.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          )}

          {/* Digital Signature & Seal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">Landlord Handover Signature</span>
              <p className="font-bold text-emerald-700 flex items-center gap-1">
                <span>✓</span> Digitally Verified & Signed
              </p>
              <p className="text-[10px] text-gray-400">
                {data.ownerSignedAt ? new Date(data.ownerSignedAt).toLocaleString("en-IN") : "Signed on record"}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-xs space-y-1">
              <span className="text-[10px] uppercase font-bold text-gray-400 block">Tenant Acceptance Signature</span>
              {data.signedByTenant ? (
                <>
                  <p className="font-bold text-emerald-700 flex items-center gap-1">
                    <span>✓</span> Digitally Accepted & Sealed
                  </p>
                  <p className="text-[10px] text-gray-400">
                    {data.tenantSignedAt ? new Date(data.tenantSignedAt).toLocaleString("en-IN") : ""}
                  </p>
                </>
              ) : (
                <p className="font-semibold text-amber-600">⏳ Pending Tenant Sign-off</p>
              )}
            </div>
          </div>

          {/* Tenant Action Footer (Sign / Dispute) */}
          {isTenantView && !data.signedByTenant && data.status !== "DISPUTED" && (
            <div className="pt-4 border-t border-gray-100 space-y-3 print:hidden">
              {!showDisputeInput ? (
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowDisputeInput(true)}
                    className="flex-1 rounded-xl border border-rose-200 bg-rose-50 py-3 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
                  >
                    Raise Dispute / Note Discrepancy
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleTenantSign}
                    className="flex-1 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-700 shadow-md transition disabled:opacity-50 flex items-center justify-center gap-1"
                  >
                    <span>🛡️</span>
                    <span>{submitting ? "Signing..." : "Digitally Approve & Sign Report"}</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl bg-rose-50 border border-rose-100 p-4 space-y-3 animate-fadeIn">
                  <span className="text-xs font-bold text-rose-950 block">
                    Describe Discrepancy or Dispute Reason:
                  </span>
                  <textarea
                    rows={3}
                    value={disputeReason}
                    onChange={(e) => setDisputeReason(e.target.value)}
                    placeholder="e.g. Scratches on the kitchen cabinet were pre-existing at move-in. Requesting waiver of ₹1,000 deduction."
                    className="w-full rounded-xl border border-rose-200 p-3 text-xs text-gray-900 outline-none focus:border-rose-500 bg-white"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDisputeInput(false)}
                      className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={submitting || !disputeReason.trim()}
                      onClick={handleTenantDispute}
                      className="flex-1 rounded-xl bg-rose-600 text-white px-4 py-2 text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
                    >
                      {submitting ? "Submitting..." : "Submit Dispute to Landlord"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
