"use client";

import { useEffect, useState } from "react";
import PropertyInspectionModal, { InspectionData } from "@/components/PropertyInspectionModal";

export default function TenantInspectionsPage() {
  const [inspections, setInspections] = useState<InspectionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInspection, setSelectedInspection] = useState<InspectionData | null>(null);

  const fetchInspections = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/inspections");
      if (res.ok) {
        const data = await res.json();
        setInspections(data.inspections || []);
      }
    } catch (err) {
      console.error("Failed to load tenant inspections:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInspections();
  }, []);

  const handleSign = async (id: string) => {
    const res = await fetch(`/api/inspections/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SIGN_TENANT" }),
    });
    if (res.ok) {
      fetchInspections();
    }
  };

  const handleDispute = async (id: string, reason: string) => {
    const res = await fetch(`/api/inspections/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "DISPUTE_TENANT", overallNotes: reason }),
    });
    if (res.ok) {
      fetchInspections();
    }
  };

  return (
    <>
      <div className={`space-y-6 ${selectedInspection ? "print:hidden" : ""}`}>
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Property Condition & Handover Audits
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review room-by-room condition reports at move-in and verify security deposit refund calculations at move-out.
          </p>
        </div>

        {/* Inspections List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : inspections.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
              📋
            </div>
            <h3 className="text-base font-bold text-gray-900">No inspection records logged yet</h3>
            <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
              Your landlord will publish the digital move-in or move-out condition checklist here for mutual sign-off.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {inspections.map((insp) => (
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
                      {insp.property?.title || "Home"} — {insp.inspectionType === "MOVE_IN" ? "Move-In Handover" : "Move-Out Settlement"}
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
                      Landlord: {insp.owner?.name || "Landlord"} ({insp.owner?.email})
                    </span>
                    <span>
                      📅 {new Date(insp.inspectionDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <span className="font-medium">
                      {insp.signedByTenant ? "🛡️ You have signed this report" : "⚠️ Awaiting your digital signature"}
                    </span>
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 shrink-0 gap-3">
                  {insp.inspectionType === "MOVE_OUT" && (
                    <div className="text-left md:text-right">
                      <p className="text-xs text-gray-400">Net Refund Payable to You</p>
                      <p className="text-lg font-extrabold text-emerald-600">
                        ₹{insp.finalRefundAmount?.toLocaleString("en-IN") || 0}
                      </p>
                      {insp.totalDeduction > 0 && (
                        <p className="text-[10px] text-rose-500 font-semibold">
                          (₹{insp.totalDeduction.toLocaleString("en-IN")} damage deductions)
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedInspection(insp)}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                  >
                    <span>📋</span>
                    <span>{insp.signedByTenant ? "View Signed Audit" : "Review & Sign Handover"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Handover Modal */}
      {selectedInspection && (
        <PropertyInspectionModal
          data={selectedInspection}
          isTenantView={true}
          onClose={() => setSelectedInspection(null)}
          onSign={handleSign}
          onDispute={handleDispute}
        />
      )}
    </>
  );
}
