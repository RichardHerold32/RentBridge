"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";

export type InquiryItem = {
  _id: string;
  property: {
    _id: string;
    title: string;
    location: string;
    rent: number;
    photos?: string[];
    city?: string;
  };
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  preferredMoveInDate?: string;
  visitScheduleDate?: string;
  message?: string;
  status: "NEW" | "CONTACTED" | "VISIT_SCHEDULED" | "CONVERTED" | "ARCHIVED";
  createdAt: string;
};

export default function OwnerInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const fetchInquiries = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/inquiries");
      if (res.ok) {
        const data = await res.json();
        setInquiries(data.inquiries || []);
      }
    } catch (err) {
      console.error("Failed to load inquiries:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchInquiries();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const getWhatsAppLink = (inquiry: InquiryItem) => {
    const phone = inquiry.applicantPhone.replace(/\D/g, "");
    const cleanPhone = phone.startsWith("91") ? phone : `91${phone}`;
    const text = encodeURIComponent(
      `Hello ${inquiry.applicantName},\n\nI received your inquiry for ${inquiry.property?.title} on RentBridge.\n\n${
        inquiry.visitScheduleDate
          ? `I'd be glad to confirm your visit for ${new Date(
              inquiry.visitScheduleDate
            ).toLocaleDateString("en-IN")}. What time works best for you?`
          : "Are you still looking to rent? Let me know if you would like to schedule a visit or ask any questions."
      }\n\nBest regards,\nProperty Owner`
    );
    return `https://wa.me/${cleanPhone}?text=${text}`;
  };

  const filteredInquiries = inquiries.filter((inq) => {
    if (filterStatus === "ALL") return inq.status !== "ARCHIVED";
    return inq.status === filterStatus;
  });

  const scheduledCount = inquiries.filter((i) => i.status === "VISIT_SCHEDULED").length;
  const newCount = inquiries.filter((i) => i.status === "NEW").length;
  const contactedCount = inquiries.filter((i) => i.status === "CONTACTED").length;
  const convertedCount = inquiries.filter((i) => i.status === "CONVERTED").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Tenant Inquiries & Visit Leads
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage incoming prospective tenant applications, schedule property tours, and initiate instant WhatsApp discussions.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 text-xs font-bold text-indigo-700 transition"
        >
          <span>🌐</span>
          <span>View Public Marketplace</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider">
              New Inquiries
            </span>
            <span className="text-xl">📩</span>
          </div>
          <p className="mt-2 text-2xl font-black text-indigo-950">{newCount}</p>
          <p className="mt-1 text-[11px] text-indigo-600">Awaiting your initial response</p>
        </div>

        <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
              Scheduled Visits
            </span>
            <span className="text-xl">📅</span>
          </div>
          <p className="mt-2 text-2xl font-black text-amber-950">{scheduledCount}</p>
          <p className="mt-1 text-[11px] text-amber-700">In-person property tours</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">
              Contacted Leads
            </span>
            <span className="text-xl">💬</span>
          </div>
          <p className="mt-2 text-2xl font-black text-blue-950">{contactedCount}</p>
          <p className="mt-1 text-[11px] text-blue-600">In active conversation</p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
              Converted Tenants
            </span>
            <span className="text-xl">🎉</span>
          </div>
          <p className="mt-2 text-2xl font-black text-emerald-950">{convertedCount}</p>
          <p className="mt-1 text-[11px] text-emerald-600">Signed lease agreement</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-2 rounded-2xl border border-gray-100 shadow-sm w-fit">
        {[
          { key: "ALL", label: "Active Leads" },
          { key: "NEW", label: "New (Uncontacted)" },
          { key: "VISIT_SCHEDULED", label: "Scheduled Visits" },
          { key: "CONTACTED", label: "Contacted" },
          { key: "CONVERTED", label: "Converted" },
          { key: "ARCHIVED", label: "Archived" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold whitespace-nowrap transition ${
              filterStatus === tab.key
                ? "bg-slate-900 text-white shadow-xs"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leads List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-3xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center space-y-2">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
            📬
          </div>
          <h3 className="text-base font-bold text-gray-900">No inquiry leads in this tab</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            When prospective tenants browse your properties on the public marketplace and request visits, their details will appear here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredInquiries.map((inq) => (
            <div
              key={inq._id}
              className="rounded-3xl border border-gray-100 bg-white p-5 shadow-xs hover:shadow-md transition flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              {/* Left Details */}
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                {/* Property Thumbnail */}
                <div className="relative h-24 w-full sm:w-32 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                  {inq.property?.photos && inq.property.photos[0] ? (
                    <Image
                      src={inq.property.photos[0]}
                      alt={inq.property.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-gray-300 text-2xl">
                      🏠
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-gray-900">
                      {inq.applicantName}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        inq.status === "NEW"
                          ? "bg-indigo-100 text-indigo-800"
                          : inq.status === "VISIT_SCHEDULED"
                          ? "bg-amber-100 text-amber-800"
                          : inq.status === "CONTACTED"
                          ? "bg-blue-100 text-blue-800"
                          : inq.status === "CONVERTED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {inq.status.replace("_", " ")}
                    </span>
                  </div>

                  <p className="text-xs text-gray-600 font-semibold">
                    Inquired for: <span className="text-indigo-900 font-bold">{inq.property?.title}</span> (₹{inq.property?.rent?.toLocaleString("en-IN")}/mo)
                  </p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 pt-0.5">
                    <span>📞 {inq.applicantPhone}</span>
                    <span>✉️ {inq.applicantEmail}</span>
                    {inq.visitScheduleDate && (
                      <span className="font-bold text-amber-700">
                        📅 Scheduled Visit: {new Date(inq.visitScheduleDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    )}
                    {inq.preferredMoveInDate && (
                      <span>
                        📦 Target Move-In: {new Date(inq.preferredMoveInDate).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    )}
                  </div>

                  {inq.message && (
                    <p className="text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100 mt-2 max-w-xl">
                      💬 &quot;{inq.message}&quot;
                    </p>
                  )}
                </div>
              </div>

              {/* Right Action Buttons & Status Selector */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-gray-100 shrink-0">
                <div className="flex items-center gap-2">
                  <a
                    href={getWhatsAppLink(inq)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                  >
                    <span>📲</span>
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`tel:${inq.applicantPhone}`}
                    className="rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 px-3 py-2 text-xs font-bold transition flex items-center gap-1"
                  >
                    <span>📞</span>
                    <span>Call</span>
                  </a>
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-[10px] text-gray-400 font-bold uppercase">Status:</span>
                  <select
                    value={inq.status}
                    onChange={(e) => handleUpdateStatus(inq._id, e.target.value)}
                    className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold text-gray-800 outline-none focus:border-indigo-500"
                  >
                    <option value="NEW">New</option>
                    <option value="VISIT_SCHEDULED">Visit Scheduled</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="CONVERTED">Converted to Tenant</option>
                    <option value="ARCHIVED">Archive</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
