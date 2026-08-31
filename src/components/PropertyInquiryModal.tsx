"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

export type PropertyInquiryModalProps = {
  property: {
    _id: string;
    title: string;
    location: string;
    city?: string;
    rent: number;
    securityDeposit?: number;
    propertyType: string;
    furnishing?: string;
    photos?: string[];
    description?: string;
    amenities?: string[];
  };
  onClose: () => void;
};

export default function PropertyInquiryModal({
  property,
  onClose,
}: PropertyInquiryModalProps) {
  const [activeTab, setActiveTab] = useState<"VISIT" | "MESSAGE">("VISIT");
  const [form, setForm] = useState({
    applicantName: "",
    applicantPhone: "",
    applicantEmail: "",
    visitScheduleDate: new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    preferredMoveInDate: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  // ESC key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.applicantName || !form.applicantPhone || !form.applicantEmail) {
      setError("Please provide your name, phone number, and email.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property._id,
          applicantName: form.applicantName,
          applicantPhone: form.applicantPhone,
          applicantEmail: form.applicantEmail,
          visitScheduleDate: activeTab === "VISIT" ? form.visitScheduleDate : undefined,
          preferredMoveInDate: form.preferredMoveInDate || undefined,
          message: form.message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit inquiry.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("An unexpected network error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl my-8 border border-gray-100 text-gray-900 overflow-hidden">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white/95 backdrop-blur-md px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white text-lg shadow-md">
              🏡
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                {activeTab === "VISIT" ? "Schedule a Property Visit" : "Send Landlord Inquiry"}
              </h2>
              <p className="text-xs text-gray-500">
                {property.title} • {property.location}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
          >
            <span>✕</span>
            <span>Close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Property Snapshot Card */}
          <div className="flex flex-col sm:flex-row gap-4 bg-slate-50 p-4 rounded-2xl border border-gray-100">
            <div className="relative h-28 sm:h-24 sm:w-36 rounded-xl overflow-hidden bg-gray-200 shrink-0">
              {property.photos && property.photos[0] ? (
                <Image
                  src={property.photos[0]}
                  alt={property.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-400 text-2xl">
                  🏠
                </div>
              )}
            </div>

            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-800 uppercase">
                  {property.propertyType}
                </span>
                <p className="text-base font-black text-indigo-600">
                  ₹{property.rent.toLocaleString("en-IN")}<span className="text-xs font-normal text-gray-500">/mo</span>
                </p>
              </div>

              <h3 className="font-bold text-sm text-gray-900 line-clamp-1">{property.title}</h3>
              <p className="text-xs text-gray-500 line-clamp-1">📍 {property.location}</p>

              {property.securityDeposit && (
                <p className="text-[11px] text-gray-600 font-medium">
                  Deposit: ₹{property.securityDeposit.toLocaleString("en-IN")} • {property.furnishing || "Semi-Furnished"}
                </p>
              )}
            </div>
          </div>

          {/* Success Banner */}
          {submitted ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 text-center space-y-3 animate-fadeIn">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white text-2xl shadow-md">
                ✓
              </div>
              <h3 className="text-base font-black text-emerald-950">
                {activeTab === "VISIT" ? "Property Visit Scheduled!" : "Inquiry Sent to Landlord!"}
              </h3>
              <p className="text-xs text-emerald-800 max-w-md mx-auto leading-relaxed">
                Thank you, <span className="font-bold">{form.applicantName}</span>. The landlord has received your contact details and will reach out to you via WhatsApp or phone ({form.applicantPhone}) shortly.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 inline-flex items-center rounded-xl bg-emerald-700 px-6 py-2 text-xs font-bold text-white hover:bg-emerald-800 shadow-sm"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Tabs Switcher */}
              <div className="flex rounded-xl bg-gray-100 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setActiveTab("VISIT")}
                  className={`flex-1 rounded-lg py-2 transition ${
                    activeTab === "VISIT"
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  📅 Schedule In-Person Visit
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("MESSAGE")}
                  className={`flex-1 rounded-lg py-2 transition ${
                    activeTab === "MESSAGE"
                      ? "bg-white text-indigo-700 shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  📩 Send Inquiry Message
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                {error && (
                  <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.applicantName}
                      onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                      placeholder="e.g. Amit Verma"
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.applicantPhone}
                      onChange={(e) => setForm({ ...form, applicantPhone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.applicantEmail}
                      onChange={(e) => setForm({ ...form, applicantEmail: e.target.value })}
                      placeholder="amit@example.com"
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    />
                  </div>

                  {activeTab === "VISIT" ? (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                        Preferred Visit Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={form.visitScheduleDate}
                        onChange={(e) => setForm({ ...form, visitScheduleDate: e.target.value })}
                        className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500 font-semibold"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                        Preferred Move-in Date
                      </label>
                      <input
                        type="date"
                        value={form.preferredMoveInDate}
                        onChange={(e) => setForm({ ...form, preferredMoveInDate: e.target.value })}
                        className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                    Message or Special Questions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={
                      activeTab === "VISIT"
                        ? "e.g. Can visit after 5:00 PM on weekdays. Would like to see the balcony and car parking."
                        : "e.g. Is car parking covered? Are pets allowed?"
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm disabled:opacity-50 flex items-center justify-center gap-1.5"
                  >
                    <span>{activeTab === "VISIT" ? "📅 Confirm Visit" : "📩 Send Inquiry"}</span>
                    <span>{submitting ? "..." : ""}</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
