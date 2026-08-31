"use client";

import { useEffect, useState } from "react";

type VerificationItem = {
  _id: string;
  tenant: {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
  };
  idType: "AADHAAR" | "PAN" | "PASSPORT" | "VOTER_ID";
  idNumber: string;
  idDocumentUrl?: string;
  employmentType: "SALARIED" | "SELF_EMPLOYED" | "STUDENT" | "OTHER";
  companyName?: string;
  designation?: string;
  monthlyIncome?: number;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  permanentAddress?: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  rejectionReason?: string;
  verifiedBy?: {
    name: string;
    email: string;
  };
  verifiedAt?: string;
  submittedAt: string;
};

export default function OwnerVerificationsPage() {
  const [verifications, setVerifications] = useState<VerificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Rejection modal
  const [rejectingItem, setRejectingItem] = useState<VerificationItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/kyc");
      if (res.ok) {
        const data = await res.json();
        setVerifications(data.verifications || []);
      }
    } catch (err) {
      console.error("Failed to load KYC verifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  const handleUpdateStatus = async (id: string, status: "VERIFIED" | "REJECTED", reason = "") => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/kyc/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason: reason }),
      });

      if (res.ok) {
        setRejectingItem(null);
        setRejectionReason("");
        fetchVerifications();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setUpdating(false);
    }
  };

  const totalVerifications = verifications.length;
  const verifiedCount = verifications.filter((v) => v.status === "VERIFIED").length;
  const pendingCount = verifications.filter((v) => v.status === "PENDING").length;

  const filtered = verifications.filter(
    (v) => filterStatus === "ALL" || v.status === filterStatus
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 text-lg font-bold">
              🛡️
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Tenant Verification & KYC Desk
              </h1>
              <p className="text-xs text-gray-500">
                Verify tenant identities, Aadhaar/PAN documents, and employment credentials.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Total Submissions
          </span>
          <p className="mt-2 text-2xl font-extrabold text-gray-900">{totalVerifications}</p>
          <p className="mt-1 text-xs text-gray-500">All registered tenant KYC applications</p>
        </div>

        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            Awaiting Verification
          </span>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">{pendingCount}</p>
          <p className="mt-1 text-xs text-gray-500">Requires landlord review & approval</p>
        </div>

        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Verified Tenants
          </span>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">{verifiedCount}</p>
          <p className="mt-1 text-xs text-gray-500">Trust verified badges assigned</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-2 rounded-2xl border border-gray-100 shadow-sm w-fit">
        {["ALL", "PENDING", "VERIFIED", "REJECTED"].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
              filterStatus === st
                ? "bg-slate-900 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {st} ({st === "ALL" ? verifications.length : verifications.filter((v) => v.status === st).length})
          </button>
        ))}
      </div>

      {/* Verification Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
            🪪
          </div>
          <h3 className="text-base font-bold text-gray-900">No verification requests found</h3>
          <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
            {filterStatus !== "ALL"
              ? `No requests currently in "${filterStatus}" status.`
              : "When your tenants submit their digital KYC, they will appear here for verification."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 font-bold text-base">
                    {item.tenant?.name ? item.tenant.name.charAt(0).toUpperCase() : "T"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-gray-900">{item.tenant?.name}</h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          item.status === "VERIFIED"
                            ? "bg-emerald-100 text-emerald-800"
                            : item.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">
                      📧 {item.tenant?.email} {item.tenant?.phoneNumber && `• 📞 ${item.tenant.phoneNumber}`}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right text-xs text-gray-400">
                  <span>Submitted: </span>
                  <strong className="text-gray-700">
                    {new Date(item.submittedAt).toLocaleDateString("en-IN")}
                  </strong>
                </div>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Government ID
                  </span>
                  <p className="font-bold text-gray-900">
                    {item.idType} Card: <span className="font-mono">{item.idNumber}</span>
                  </p>
                  {item.permanentAddress && (
                    <p className="text-gray-500 text-[11px] pt-1">
                      🏠 {item.permanentAddress}
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Employment Details
                  </span>
                  <p className="font-bold text-gray-900">
                    {item.employmentType.replace("_", " ")}
                  </p>
                  <p className="text-gray-600">
                    {item.companyName || "Organization N/A"} {item.designation && `(${item.designation})`}
                  </p>
                  {item.monthlyIncome ? (
                    <p className="text-emerald-700 font-semibold pt-1">
                      Income: ₹{item.monthlyIncome.toLocaleString("en-IN")}/mo
                    </p>
                  ) : null}
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Emergency Contact
                  </span>
                  <p className="font-bold text-gray-900">
                    {item.emergencyContact?.name || "Not specified"}
                  </p>
                  <p className="text-gray-600">
                    {item.emergencyContact?.relationship} • {item.emergencyContact?.phone}
                  </p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div>
                  {item.status === "VERIFIED" && item.verifiedAt && (
                    <span className="text-xs text-emerald-700 font-medium">
                      ✓ Verified on {new Date(item.verifiedAt).toLocaleDateString("en-IN")}
                    </span>
                  )}
                  {item.status === "REJECTED" && (
                    <span className="text-xs text-red-600 font-medium">
                      Rejection note: "{item.rejectionReason}"
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {item.status !== "VERIFIED" && (
                    <button
                      onClick={() => handleUpdateStatus(item._id, "VERIFIED")}
                      disabled={updating}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition disabled:opacity-50 flex items-center gap-1.5"
                    >
                      <span>🛡️</span>
                      <span>Approve & Verify</span>
                    </button>
                  )}

                  {item.status !== "REJECTED" && (
                    <button
                      onClick={() => {
                        setRejectingItem(item);
                        setRejectionReason("");
                      }}
                      className="rounded-xl border border-red-200 hover:bg-red-50 text-red-700 px-4 py-2 text-xs font-semibold transition"
                    >
                      Reject / Request Update
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-gray-900">
              Reject KYC for {rejectingItem.tenant?.name}
            </h2>
            <p className="text-xs text-gray-500">
              Provide feedback on what needs to be updated so the tenant can correct their submission.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Reason for Rejection *
              </label>
              <textarea
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. ID number does not match name, or please provide updated company proof."
                className="w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-900 outline-none focus:border-red-500 transition"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingItem(null)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updating || !rejectionReason.trim()}
                onClick={() =>
                  handleUpdateStatus(rejectingItem._id, "REJECTED", rejectionReason)
                }
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-semibold text-white hover:bg-red-700 transition disabled:opacity-50"
              >
                {updating ? "Updating..." : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
