"use client";

import { useEffect, useState } from "react";

type VerificationData = {
  _id: string;
  idType: "AADHAAR" | "PAN" | "PASSPORT" | "VOTER_ID";
  idNumber: string;
  idDocumentUrl?: string;
  employmentType: "SALARIED" | "SELF_EMPLOYED" | "STUDENT" | "OTHER";
  companyName?: string;
  designation?: string;
  monthlyIncome?: number;
  employmentProofUrl?: string;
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

export default function TenantKycPage() {
  const [verification, setVerification] = useState<VerificationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    idType: "AADHAAR" as "AADHAAR" | "PAN" | "PASSPORT" | "VOTER_ID",
    idNumber: "",
    idDocumentUrl: "",
    employmentType: "SALARIED" as "SALARIED" | "SELF_EMPLOYED" | "STUDENT" | "OTHER",
    companyName: "",
    designation: "",
    monthlyIncome: "",
    employmentProofUrl: "",
    emergencyName: "",
    emergencyPhone: "",
    emergencyRelationship: "Parent / Guardian",
    permanentAddress: "",
  });

  const fetchKyc = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/kyc");
      if (res.ok) {
        const data = await res.json();
        if (data.verification) {
          setVerification(data.verification);
          setForm({
            idType: data.verification.idType || "AADHAAR",
            idNumber: data.verification.idNumber || "",
            idDocumentUrl: data.verification.idDocumentUrl || "",
            employmentType: data.verification.employmentType || "SALARIED",
            companyName: data.verification.companyName || "",
            designation: data.verification.designation || "",
            monthlyIncome: data.verification.monthlyIncome ? data.verification.monthlyIncome.toString() : "",
            employmentProofUrl: data.verification.employmentProofUrl || "",
            emergencyName: data.verification.emergencyContact?.name || "",
            emergencyPhone: data.verification.emergencyContact?.phone || "",
            emergencyRelationship: data.verification.emergencyContact?.relationship || "Parent / Guardian",
            permanentAddress: data.verification.permanentAddress || "",
          });
        }
      }
    } catch (err) {
      console.error("Failed to load KYC details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKyc();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idType: form.idType,
          idNumber: form.idNumber,
          idDocumentUrl: form.idDocumentUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
          employmentType: form.employmentType,
          companyName: form.companyName,
          designation: form.designation,
          monthlyIncome: Number(form.monthlyIncome) || 0,
          employmentProofUrl: form.employmentProofUrl || "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80",
          emergencyContact: {
            name: form.emergencyName,
            phone: form.emergencyPhone,
            relationship: form.emergencyRelationship,
          },
          permanentAddress: form.permanentAddress,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to submit verification details");
        return;
      }

      setSuccessMsg("KYC documents and profile submitted for landlord verification!");
      fetchKyc();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 text-lg font-bold">
            🪪
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Tenant Identity & Digital KYC
            </h1>
            <p className="text-xs text-gray-500">
              Complete your government ID and employment verification to receive your official verified badge.
            </p>
          </div>
        </div>
      </div>

      {/* KYC Status Banner */}
      {loading ? (
        <div className="h-24 rounded-3xl bg-gray-200 animate-pulse" />
      ) : verification ? (
        <div
          className={`rounded-3xl p-6 border shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4 ${
            verification.status === "VERIFIED"
              ? "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200"
              : verification.status === "REJECTED"
              ? "bg-red-50 border-red-200"
              : "bg-amber-50 border-amber-200"
          }`}
        >
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-sm ${
                verification.status === "VERIFIED"
                  ? "bg-emerald-600 text-white"
                  : verification.status === "REJECTED"
                  ? "bg-red-600 text-white"
                  : "bg-amber-500 text-white"
              }`}
            >
              {verification.status === "VERIFIED" ? "🛡️" : verification.status === "REJECTED" ? "⚠️" : "⏳"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-900">
                  {verification.status === "VERIFIED"
                    ? "KYC Verification Approved"
                    : verification.status === "REJECTED"
                    ? "Action Needed: Verification Rejected"
                    : "KYC Under Landlord Review"}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    verification.status === "VERIFIED"
                      ? "bg-emerald-200 text-emerald-900"
                      : verification.status === "REJECTED"
                      ? "bg-red-200 text-red-900"
                      : "bg-amber-200 text-amber-900"
                  }`}
                >
                  {verification.status}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {verification.status === "VERIFIED"
                  ? `Verified by landlord on ${new Date(verification.verifiedAt || "").toLocaleDateString("en-IN")}. Your trust badge is active.`
                  : verification.status === "REJECTED"
                  ? `Reason: "${verification.rejectionReason}". Please update the required details below and resubmit.`
                  : `Submitted on ${new Date(verification.submittedAt).toLocaleDateString("en-IN")}. Your landlord has been notified.`}
              </p>
            </div>
          </div>

          {verification.status === "VERIFIED" && (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2 border border-emerald-200 text-center shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                Trust Score
              </span>
              <span className="text-lg font-black text-emerald-800">100% Verified</span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-3xl bg-indigo-50 border border-indigo-100 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📋</span>
            <div>
              <h3 className="text-sm font-bold text-indigo-950">Verification Not Started</h3>
              <p className="text-xs text-indigo-700">
                Please fill in the identification and emergency details below to submit your digital KYC.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Verification Form */}
      <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-gray-100">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Identity Information */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 mb-4">
              <span>1️⃣</span> Government Identity Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  ID Proof Type *
                </label>
                <select
                  value={form.idType}
                  onChange={(e: any) => setForm({ ...form, idType: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                >
                  <option value="AADHAAR">Aadhaar Card (UIDAI)</option>
                  <option value="PAN">Permanent Account Number (PAN)</option>
                  <option value="PASSPORT">Indian Passport</option>
                  <option value="VOTER_ID">Election Voter ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Document / ID Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder={form.idType === "AADHAAR" ? "XXXX-XXXX-1234" : "ABCDE1234F"}
                  value={form.idNumber}
                  onChange={(e) => setForm({ ...form, idNumber: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Permanent Residential Address
                </label>
                <input
                  type="text"
                  placeholder="House No, Street, City, State, PIN Code"
                  value={form.permanentAddress}
                  onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Employment & Income */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 mb-4">
              <span>2️⃣</span> Employment & Financial Verification
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Employment Status
                </label>
                <select
                  value={form.employmentType}
                  onChange={(e: any) => setForm({ ...form, employmentType: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                >
                  <option value="SALARIED">Salaried Employee</option>
                  <option value="SELF_EMPLOYED">Self Employed / Business</option>
                  <option value="STUDENT">Student</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Company / Organization
                </label>
                <input
                  type="text"
                  placeholder="e.g. Infosys, TCS, Razorpay"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Monthly Income (₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 75000"
                  value={form.monthlyIncome}
                  onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Emergency Contact */}
          <div>
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 mb-4">
              <span>3️⃣</span> Emergency Contact Reference
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Contact Person Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Patel"
                  value={form.emergencyName}
                  onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={form.emergencyPhone}
                  onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Relationship
                </label>
                <select
                  value={form.emergencyRelationship}
                  onChange={(e) => setForm({ ...form, emergencyRelationship: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                >
                  <option value="Parent / Guardian">Parent / Guardian</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Sibling">Sibling</option>
                  <option value="Colleague / Friend">Colleague / Friend</option>
                </select>
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700 border border-emerald-100">
              ✓ {successMsg}
            </p>
          )}

          {/* Submit Button */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {submitting ? "Submitting KYC..." : "Submit KYC Verification"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
