"use client";

import { useEffect, useState } from "react";
import RentalAgreementModal, { AgreementData } from "@/components/RentalAgreementModal";
import LeaseRenewalModal from "@/components/LeaseRenewalModal";

type LeaseItem = {
  _id: string;
  property: {
    _id: string;
    title: string;
    location: string;
    rent: number;
    status: string;
    images?: string[];
    bedrooms?: number;
    bathrooms?: number;
    propertyType?: string;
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
  startDate: string;
  endDate: string;
  monthlyRent: number;
  securityDeposit: number;
  rentDueDay: number;
  agreementUrl?: string;
  status: "ACTIVE" | "PENDING" | "EXPIRED" | "TERMINATED";
  notes?: string;
  renewalOffer?: {
    offeredRent: number;
    newStartDate: string;
    newEndDate: string;
    status: "NONE" | "OFFERED" | "ACCEPTED" | "DECLINED";
    notes?: string;
  };
  createdAt: string;
};

type PropertyOption = {
  _id: string;
  title: string;
  location: string;
  rent: number;
  deposit?: number;
  status: string;
};

export default function OwnerLeasesPage() {
  const [leases, setLeases] = useState<LeaseItem[]>([]);
  const [properties, setProperties] = useState<PropertyOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [selectedAgreement, setSelectedAgreement] = useState<AgreementData | null>(null);
  const [selectedRenewalLease, setSelectedRenewalLease] = useState<LeaseItem | null>(null);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    propertyId: "",
    tenantEmailOrId: "",
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    monthlyRent: "",
    securityDeposit: "",
    rentDueDay: "5",
    notes: "Standard 11-month residential rental contract. 5% annual escalation.",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leasesRes, propsRes] = await Promise.all([
        fetch("/api/leases"),
        fetch("/api/properties"),
      ]);

      if (leasesRes.ok) {
        const data = await leasesRes.json();
        setLeases(data.leases || []);
      }

      if (propsRes.ok) {
        const data = await propsRes.json();
        setProperties(data.properties || []);
      }
    } catch (err) {
      console.error("Failed to load leases:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectProperty = (propertyId: string) => {
    const selected = properties.find((p) => p._id === propertyId);
    setForm((prev) => ({
      ...prev,
      propertyId,
      monthlyRent: selected ? selected.rent.toString() : prev.monthlyRent,
      securityDeposit: selected && selected.deposit ? selected.deposit.toString() : prev.securityDeposit,
    }));
  };

  const handleCreateLease = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/leases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: form.propertyId,
          tenantEmailOrId: form.tenantEmailOrId.trim(),
          startDate: form.startDate,
          endDate: form.endDate,
          monthlyRent: Number(form.monthlyRent),
          securityDeposit: Number(form.securityDeposit) || 0,
          rentDueDay: Number(form.rentDueDay) || 1,
          notes: form.notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to create lease");
        return;
      }

      setShowModal(false);
      setForm({
        propertyId: "",
        tenantEmailOrId: "",
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        monthlyRent: "",
        securityDeposit: "",
        rentDueDay: "5",
        notes: "Standard 11-month residential rental contract.",
      });
      fetchData();
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (
    leaseId: string,
    newStatus: "ACTIVE" | "EXPIRED" | "TERMINATED"
  ) => {
    const confirmed = window.confirm(`Are you sure you want to mark this lease as ${newStatus}?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/leases/${leaseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error("Failed to update lease status:", err);
    }
  };

  const filteredLeases = leases.filter(
    (l) => filterStatus === "ALL" || l.status === filterStatus
  );

  return (
    <>
      <div className={`space-y-6 ${selectedAgreement ? "print:hidden" : ""}`}>
        {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Lease Agreements & Tenancy
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create legally binding rental contracts, assign tenants to properties, and manage lease lifecycles.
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
          Create New Lease
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-2 rounded-2xl border border-gray-100 shadow-sm w-fit">
        {["ALL", "ACTIVE", "PENDING", "EXPIRED", "TERMINATED"].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
              filterStatus === st
                ? "bg-slate-900 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {st} ({st === "ALL" ? leases.length : leases.filter((l) => l.status === st).length})
          </button>
        ))}
      </div>

      {/* Leases Table & List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : filteredLeases.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
            📄
          </div>
          <h3 className="text-base font-bold text-gray-900">No leases found</h3>
          <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
            {filterStatus !== "ALL"
              ? `No leases in "${filterStatus}" status.`
              : "Assign an active lease to one of your properties by clicking Create New Lease above."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredLeases.map((lease) => (
            <div
              key={lease._id}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm hover:shadow-md transition flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              {/* Left Details */}
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-gray-900">
                    {lease.property?.title || "Unknown Property"}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      lease.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-800"
                        : lease.status === "TERMINATED"
                        ? "bg-red-100 text-red-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {lease.status}
                  </span>
                </div>

                <p className="text-xs text-gray-500 flex items-center gap-1.5">
                  <svg className="h-3.5 w-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {lease.property?.location}
                </p>

                <div className="pt-2 flex flex-wrap gap-y-1 gap-x-4 text-xs text-gray-600">
                  <span className="font-semibold text-indigo-900">
                    Tenant: {lease.tenant?.name} ({lease.tenant?.email})
                  </span>
                  {lease.tenant?.phoneNumber && (
                    <span>📞 {lease.tenant.phoneNumber}</span>
                  )}
                  <span>
                    📅 {new Date(lease.startDate).toLocaleDateString("en-IN")} –{" "}
                    {new Date(lease.endDate).toLocaleDateString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Financials & Actions */}
              <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-gray-100 shrink-0 gap-3">
                <div className="text-left md:text-right">
                  <p className="text-xl font-extrabold text-gray-900">
                    ₹{lease.monthlyRent.toLocaleString("en-IN")}
                    <span className="text-xs text-gray-400 font-normal ml-1">/mo</span>
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Due Day: {lease.rentDueDay || 1} • Dep: ₹{lease.securityDeposit?.toLocaleString("en-IN") || 0}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setSelectedAgreement({
                        leaseId: lease._id,
                        property: {
                          title: lease.property?.title || "Property",
                          location: lease.property?.location || "Location",
                          bedrooms: lease.property?.bedrooms || 2,
                          bathrooms: lease.property?.bathrooms || 2,
                          propertyType: lease.property?.propertyType || "APARTMENT",
                        },
                        owner: {
                          name: lease.owner?.name || "Landlord",
                          email: lease.owner?.email || "",
                          phoneNumber: lease.owner?.phoneNumber,
                        },
                        tenant: {
                          name: lease.tenant?.name || "Tenant",
                          email: lease.tenant?.email || "",
                          phoneNumber: lease.tenant?.phoneNumber,
                        },
                        monthlyRent: lease.monthlyRent,
                        securityDeposit: lease.securityDeposit || 0,
                        rentDueDay: lease.rentDueDay || 1,
                        startDate: lease.startDate,
                        endDate: lease.endDate,
                      })
                    }
                    className="rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition flex items-center gap-1"
                  >
                    <span>📄</span>
                    <span>View Agreement</span>
                  </button>

                  {lease.status === "ACTIVE" && (
                    <>
                      <button
                        onClick={() => setSelectedRenewalLease(lease)}
                        className="rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-800 transition flex items-center gap-1"
                      >
                        <span>⏰</span>
                        <span>
                          {lease.renewalOffer?.status === "OFFERED"
                            ? `Renewal Sent (₹${lease.renewalOffer.offeredRent})`
                            : "Offer Renewal"}
                        </span>
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(lease._id, "TERMINATED")}
                        className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-600 transition"
                      >
                        Terminate
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Lease Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Create Rental Lease Agreement
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Link a tenant to your property and set monthly payment terms.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateLease} className="space-y-4">
              {/* Select Property */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Select Property *
                </label>
                <select
                  required
                  value={form.propertyId}
                  onChange={(e) => handleSelectProperty(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                >
                  <option value="">-- Choose a property --</option>
                  {properties.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.title} ({p.status} - ₹{p.rent}/mo)
                    </option>
                  ))}
                </select>
              </div>

              {/* Tenant Email or ID */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Tenant Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="tenant@rentbridge.com"
                  value={form.tenantEmailOrId}
                  onChange={(e) => setForm({ ...form, tenantEmailOrId: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  The tenant must have an account on RentBridge with this email.
                </p>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Financial Terms */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Monthly Rent (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.monthlyRent}
                    onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Security Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.securityDeposit}
                    onChange={(e) => setForm({ ...form, securityDeposit: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Rent Due Day (1-31)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={form.rentDueDay}
                    onChange={(e) => setForm({ ...form, rentDueDay: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Terms / Notes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Agreement Notes / Special Terms
                </label>
                <textarea
                  rows={2}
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

              {/* Buttons */}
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
                  {submitting ? "Creating Lease..." : "Create & Activate Lease"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>

    {/* Agreement Document Modal */}
    {selectedAgreement && (
      <RentalAgreementModal
        data={selectedAgreement}
        onClose={() => setSelectedAgreement(null)}
      />
    )}

    {/* Lease Renewal Modal */}
    {selectedRenewalLease && (
      <LeaseRenewalModal
        mode="OWNER_OFFER"
        lease={selectedRenewalLease}
        onClose={() => setSelectedRenewalLease(null)}
        onSuccess={() => {
          setSelectedRenewalLease(null);
          fetchData();
        }}
      />
    )}
  </>
  );
}
