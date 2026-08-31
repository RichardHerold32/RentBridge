"use client";

import { useEffect, useState } from "react";
import PropertyInspectionModal, { InspectionData, RoomItem } from "@/components/PropertyInspectionModal";

const STANDARD_ROOMS = [
  "Living Room & Balcony",
  "Master Bedroom",
  "Kitchen & Modular Cabinets",
  "Bathrooms, Fittings & Geysers",
  "Electrical, Switches & ACs",
  "Walls, Painting & Ceilings",
];

export default function OwnerInspectionsPage() {
  const [inspections, setInspections] = useState<InspectionData[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [leases, setLeases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [selectedInspection, setSelectedInspection] = useState<InspectionData | null>(null);

  // New Inspection Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    propertyId: "",
    leaseId: "",
    inspectionType: "MOVE_IN" as "MOVE_IN" | "MOVE_OUT",
    initialDeposit: "75000",
    overallNotes: "Standard property handover condition audit.",
    rooms: STANDARD_ROOMS.map((name) => ({
      roomName: name,
      condition: "GOOD" as "EXCELLENT" | "GOOD" | "MINOR_WEAR" | "DAMAGED",
      notes: "Clean and well maintained.",
      photos: [] as string[],
      deductionAmount: 0,
      damageDescription: "",
    })),
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [inspRes, propRes, leaseRes] = await Promise.all([
        fetch("/api/inspections"),
        fetch("/api/properties"),
        fetch("/api/leases"),
      ]);

      if (inspRes.ok) {
        const data = await inspRes.json();
        setInspections(data.inspections || []);
      }
      if (propRes.ok) {
        const data = await propRes.json();
        setProperties(data.properties || []);
      }
      if (leaseRes.ok) {
        const data = await leaseRes.json();
        setLeases(data.leases || []);
      }
    } catch (err) {
      console.error("Failed to load inspections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handlePropertyChange = (propertyId: string) => {
    const matchedLease = leases.find((l) => l.property?._id === propertyId && l.status === "ACTIVE");
    setForm((prev) => ({
      ...prev,
      propertyId,
      leaseId: matchedLease?._id || "",
      initialDeposit: matchedLease?.securityDeposit?.toString() || "75000",
    }));
  };

  const handleRoomConditionChange = (idx: number, condition: any) => {
    const updated = [...form.rooms];
    updated[idx].condition = condition;
    setForm({ ...form, rooms: updated });
  };

  const handleRoomNotesChange = (idx: number, notes: string) => {
    const updated = [...form.rooms];
    updated[idx].notes = notes;
    setForm({ ...form, rooms: updated });
  };

  const handleRoomDeductionChange = (idx: number, amount: number, desc: string) => {
    const updated = [...form.rooms];
    updated[idx].deductionAmount = amount;
    updated[idx].damageDescription = desc;
    setForm({ ...form, rooms: updated });
  };

  const handleAddPhotoToRoom = (idx: number) => {
    const url = prompt("Enter photo URL (or leave default demo image):", "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80");
    if (url) {
      const updated = [...form.rooms];
      updated[idx].photos.push(url);
      setForm({ ...form, rooms: updated });
    }
  };

  const totalDeductions = form.rooms.reduce((acc, r) => acc + (Number(r.deductionAmount) || 0), 0);
  const netRefund = Math.max(0, (Number(form.initialDeposit) || 0) - totalDeductions);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.propertyId) {
      setFormError("Please select a property.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      const res = await fetch("/api/inspections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: form.propertyId,
          leaseId: form.leaseId,
          inspectionType: form.inspectionType,
          initialDeposit: Number(form.initialDeposit),
          overallNotes: form.overallNotes,
          rooms: form.rooms,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to create inspection");
        return;
      }

      setShowCreateModal(false);
      fetchData();
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredInspections = inspections.filter((i) => {
    if (filterType === "ALL") return true;
    return i.inspectionType === filterType;
  });

  return (
    <>
      <div className={`space-y-6 ${selectedInspection ? "print:hidden" : ""}`}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Move-In / Move-Out Inspections
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Audit room conditions, record photo evidence, and automate security deposit refund deductions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (properties.length > 0) {
                handlePropertyChange(properties[0]._id);
              }
              setShowCreateModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            <span>📋</span>
            <span>Log Property Inspection</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-2 rounded-2xl border border-gray-100 shadow-sm w-fit">
          {["ALL", "MOVE_IN", "MOVE_OUT"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterType(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                filterType === st
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {st === "ALL" ? "All Audits" : st === "MOVE_IN" ? "Move-In Handover" : "Move-Out Settlement"} (
              {st === "ALL" ? inspections.length : inspections.filter((i) => i.inspectionType === st).length})
            </button>
          ))}
        </div>

        {/* Inspection Records List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : filteredInspections.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
              📋
            </div>
            <h3 className="text-base font-bold text-gray-900">No inspection records found</h3>
            <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
              Create a move-in or move-out checklist to protect property assets and prevent security deposit disputes.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredInspections.map((insp) => (
              <div
                key={insp._id}
                className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">
                      {insp.inspectionType === "MOVE_IN" ? "📦" : "🔑"}
                    </span>
                    <h3 className="text-base font-bold text-gray-900">
                      {insp.property?.title || "Property"} — {insp.inspectionType === "MOVE_IN" ? "Move-In Handover" : "Move-Out Exit"}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        insp.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : insp.status === "DISPUTED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {insp.status}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500">{insp.property?.location}</p>

                  <div className="pt-2 flex flex-wrap gap-y-1 gap-x-4 text-xs text-gray-600">
                    <span className="font-semibold text-indigo-900">
                      Tenant: {insp.tenant?.name || "Tenant"} ({insp.tenant?.email})
                    </span>
                    <span>
                      📅 {new Date(insp.inspectionDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <span>
                      {insp.signedByTenant ? "🛡️ Tenant Signed" : "⏳ Pending Tenant Signature"}
                    </span>
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 shrink-0 gap-3">
                  {insp.inspectionType === "MOVE_OUT" && (
                    <div className="text-left md:text-right">
                      <p className="text-xs text-gray-400">Net Deposit Refund</p>
                      <p className="text-lg font-extrabold text-emerald-600">
                        ₹{insp.finalRefundAmount?.toLocaleString("en-IN") || 0}
                      </p>
                      {insp.totalDeduction > 0 && (
                        <p className="text-[10px] text-rose-500 font-semibold">
                          (₹{insp.totalDeduction.toLocaleString("en-IN")} deducted)
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedInspection(insp)}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition flex items-center gap-1.5"
                  >
                    <span>📄</span>
                    <span>View Handover Certificate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Inspection Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl my-8 border border-gray-100 text-gray-900 overflow-hidden">
              <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white/95 backdrop-blur-md px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white text-lg shadow-md">
                    📋
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      Log Digital Property Inspection
                    </h2>
                    <p className="text-xs text-gray-500">
                      Record room condition, photo attachments, and deposit settlement.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
                {formError && (
                  <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                    {formError}
                  </p>
                )}

                {/* Property & Type Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                      Select Property *
                    </label>
                    <select
                      value={form.propertyId}
                      onChange={(e) => handlePropertyChange(e.target.value)}
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    >
                      <option value="">-- Choose Property --</option>
                      {properties.map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.title} ({p.location})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                      Inspection Type *
                    </label>
                    <select
                      value={form.inspectionType}
                      onChange={(e) => setForm({ ...form, inspectionType: e.target.value as any })}
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    >
                      <option value="MOVE_IN">📦 Move-In Handover</option>
                      <option value="MOVE_OUT">🔑 Move-Out Settlement</option>
                    </select>
                  </div>
                </div>

                {/* Deposit Held (for Move-Out) */}
                {form.inspectionType === "MOVE_OUT" && (
                  <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-950">
                        Security Deposit & Settlement Breakdown
                      </span>
                      <span className="text-xs text-amber-800">
                        Deposit Held: ₹
                        <input
                          type="number"
                          value={form.initialDeposit}
                          onChange={(e) => setForm({ ...form, initialDeposit: e.target.value })}
                          className="w-24 rounded-lg border border-amber-300 bg-white px-2 py-0.5 text-xs font-bold ml-1"
                        />
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white p-2 rounded-xl border border-amber-100">
                        <span className="text-[10px] text-gray-400 block">Total Deductions</span>
                        <span className="font-bold text-rose-600">-₹{totalDeductions.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="bg-emerald-600 text-white p-2 rounded-xl">
                        <span className="text-[10px] text-emerald-100 block">Net Refund to Tenant</span>
                        <span className="font-bold">₹{netRefund.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Room by Room Auditor */}
                <div className="space-y-3">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                    Room-by-Room Condition & Photos
                  </label>
                  <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                    {form.rooms.map((room, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-gray-100 bg-gray-50/70 p-3.5 space-y-2 text-xs"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <span className="font-bold text-gray-900">{room.roomName}</span>
                          <select
                            value={room.condition}
                            onChange={(e) => handleRoomConditionChange(idx, e.target.value)}
                            className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold text-gray-800"
                          >
                            <option value="EXCELLENT">🌟 Excellent</option>
                            <option value="GOOD">✅ Good</option>
                            <option value="MINOR_WEAR">⚠️ Minor Wear</option>
                            <option value="DAMAGED">❌ Damaged</option>
                          </select>
                        </div>

                        <input
                          type="text"
                          value={room.notes}
                          onChange={(e) => handleRoomNotesChange(idx, e.target.value)}
                          placeholder="Condition notes / observations..."
                          className="w-full rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-900"
                        />

                        {form.inspectionType === "MOVE_OUT" && (
                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <input
                              type="number"
                              value={room.deductionAmount || ""}
                              onChange={(e) =>
                                handleRoomDeductionChange(
                                  idx,
                                  Number(e.target.value),
                                  room.damageDescription || ""
                                )
                              }
                              placeholder="Damage deduction (₹)..."
                              className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs text-rose-900 font-semibold"
                            />
                            <input
                              type="text"
                              value={room.damageDescription || ""}
                              onChange={(e) =>
                                handleRoomDeductionChange(
                                  idx,
                                  room.deductionAmount || 0,
                                  e.target.value
                                )
                              }
                              placeholder="Reason (e.g. Broken tile)..."
                              className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs text-rose-900"
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[10px] text-gray-400">
                            {room.photos.length} photo(s) attached
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddPhotoToRoom(idx)}
                            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                          >
                            + Attach Photo
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Save & Issue Handover Audit"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Handover Certificate Modal */}
      {selectedInspection && (
        <PropertyInspectionModal
          data={selectedInspection}
          isTenantView={false}
          onClose={() => setSelectedInspection(null)}
        />
      )}
    </>
  );
}
