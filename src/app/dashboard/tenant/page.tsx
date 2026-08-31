"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HouseCard, { PropertyItem } from "@/components/HouseCard";
import RentalAgreementModal, { AgreementData } from "@/components/RentalAgreementModal";
import LeaseRenewalModal from "@/components/LeaseRenewalModal";

export default function TenantDashboard() {
  const [leases, setLeases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAgreement, setShowAgreement] = useState(false);
  const [showRenewalModal, setShowRenewalModal] = useState(false);

  useEffect(() => {
    async function loadTenantData() {
      try {
        const res = await fetch("/api/leases");
        if (res.ok) {
          const data = await res.json();
          setLeases(data.leases || []);
        }
      } catch (err) {
        console.error("Failed to load tenant lease:", err);
      } finally {
        setLoading(false);
      }
    }

    loadTenantData();
  }, []);

  const activeLease = leases.find((l) => l.status === "ACTIVE") || leases[0];
  const property: PropertyItem | null = activeLease?.property || null;
  const owner = activeLease?.owner || null;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded-lg" />
        <div className="h-96 rounded-3xl bg-gray-200" />
      </div>
    );
  }

  return (
    <>
      <div className={`space-y-8 ${showAgreement ? "print:hidden" : ""}`}>
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            My Home & Tenancy
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your current rented residence, lease terms, and landlord details.
          </p>
        </div>

        {/* Active Renewal Offer Banner */}
        {activeLease?.renewalOffer?.status === "OFFERED" && (
          <div className="rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4 animate-fadeIn">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm text-2xl">
                🎉
              </div>
              <div>
                <h3 className="text-base font-bold">Lease Renewal Offer Received!</h3>
                <p className="text-xs text-amber-100 mt-0.5">
                  Your landlord {owner?.name || ""} offered an 11-month lease extension at{" "}
                  <strong>₹{activeLease.renewalOffer.offeredRent.toLocaleString("en-IN")}/month</strong>.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowRenewalModal(true)}
              className="rounded-2xl bg-white text-orange-600 px-5 py-2.5 text-xs font-bold shadow-md hover:bg-orange-50 transition shrink-0"
            >
              Review & Accept Offer →
            </button>
          </div>
        )}

      {!activeLease || !property ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 px-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-3xl">
            🔑
          </div>
          <h2 className="text-lg font-bold text-gray-900">No Active Property Lease Assigned</h2>
          <p className="mx-auto mt-2 max-w-md text-xs text-gray-500 leading-relaxed">
            Your property owner can link your tenancy agreement by entering your registered email address into the RentBridge Owner Portal.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/dashboard/tenant/maintenance"
              className="rounded-xl bg-gray-100 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-200 transition"
            >
              Check Maintenance
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* House Details Card */}
            <div className="lg:col-span-2">
              <HouseCard property={property} isOwnerView={false} />
            </div>

            {/* Tenancy & Financial Summary Card */}
            <div className="space-y-6">
              {/* Financial Snapshot */}
              <div className="rounded-3xl bg-white border border-gray-100 p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Active Lease
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 uppercase">
                      {activeLease.status}
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs text-gray-400 font-medium">Monthly Rent</p>
                    <p className="text-3xl font-extrabold text-gray-900 mt-1">
                      ₹{activeLease.monthlyRent?.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Due on day {activeLease.rentDueDay || 1} of every month
                    </p>
                  </div>

                  <div className="mt-6 space-y-3 border-t border-gray-100 pt-4 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>Security Deposit:</span>
                      <span className="font-bold text-gray-900">
                        ₹{activeLease.securityDeposit?.toLocaleString("en-IN") || "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Lease Period:</span>
                      <span className="font-bold text-gray-900">
                        {new Date(activeLease.startDate).toLocaleDateString("en-IN")} –{" "}
                        {new Date(activeLease.endDate).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 space-y-2">
                  <Link
                    href="/dashboard/tenant/payments"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z" />
                    </svg>
                    View & Pay Rent Invoices
                  </Link>

                  <button
                    type="button"
                    onClick={() => setShowAgreement(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition"
                  >
                    <span>📜</span>
                    <span>Download Rental Agreement</span>
                  </button>
                </div>
              </div>

              {/* Landlord Contact Info */}
              {owner && (
                <div className="rounded-3xl bg-slate-900 text-white p-6 shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Property Owner / Landlord
                  </span>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-sm border border-indigo-400/30">
                      {owner.name ? owner.name[0] : "O"}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">{owner.name}</p>
                      <p className="text-xs text-slate-400">{owner.email}</p>
                    </div>
                  </div>

                  {owner.phoneNumber && (
                    <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-300 flex items-center gap-2">
                      <svg className="h-3.5 w-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      {owner.phoneNumber}
                    </div>
                  )}

                  <div className="mt-5">
                    <Link
                      href="/dashboard/tenant/maintenance"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-semibold text-slate-200 transition"
                    >
                      🛠️ Raise Maintenance Request
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Rental Agreement Document Modal */}
    {showAgreement && activeLease && property && (
      <RentalAgreementModal
        data={{
          leaseId: activeLease._id,
          property: {
            title: property.title || "Rented Property",
            location: property.location || "Location",
            bedrooms: property.bedrooms || 2,
            bathrooms: property.bathrooms || 2,
            propertyType: property.propertyType || "APARTMENT",
          },
          owner: {
            name: owner?.name || "Landlord",
            email: owner?.email || "",
            phoneNumber: owner?.phoneNumber,
          },
          tenant: {
            name: activeLease.tenant?.name || "Tenant",
            email: activeLease.tenant?.email || "",
            phoneNumber: activeLease.tenant?.phoneNumber,
          },
          monthlyRent: activeLease.monthlyRent,
          securityDeposit: activeLease.securityDeposit || 0,
          rentDueDay: activeLease.rentDueDay || 1,
          startDate: activeLease.startDate,
          endDate: activeLease.endDate,
        }}
        onClose={() => setShowAgreement(false)}
      />
    )}

    {/* Tenant Lease Renewal Review Modal */}
    {showRenewalModal && activeLease && (
      <LeaseRenewalModal
        mode="TENANT_REVIEW"
        lease={activeLease}
        onClose={() => setShowRenewalModal(false)}
        onSuccess={() => {
          setShowRenewalModal(false);
          window.location.reload();
        }}
      />
    )}
  </>
  );
}
