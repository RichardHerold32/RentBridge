"use client";

import { useEffect, useState } from "react";

type TicketItem = {
  _id: string;
  property: {
    _id: string;
    title: string;
    location: string;
  };
  title: string;
  description: string;
  category: "PLUMBING" | "ELECTRICAL" | "CARPENTRY" | "APPLIANCE" | "PEST_CONTROL" | "OTHER";
  priority: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CANCELLED";
  photos?: string[];
  cost?: number;
  resolutionNotes?: string;
  resolvedAt?: string;
  createdAt: string;
};

export default function TenantMaintenancePage() {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    propertyId: "",
    title: "",
    description: "",
    category: "PLUMBING" as TicketItem["category"],
    priority: "MEDIUM" as TicketItem["priority"],
    photoUrl: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ticketsRes, propsRes] = await Promise.all([
        fetch("/api/maintenance"),
        fetch("/api/properties"),
      ]);

      if (ticketsRes.ok) {
        const data = await ticketsRes.json();
        setTickets(data.tickets || []);
      }

      if (propsRes.ok) {
        const data = await propsRes.json();
        const propList = data.properties || [];
        setProperties(propList);
        if (propList.length > 0) {
          setForm((prev) => ({ ...prev, propertyId: propList[0]._id }));
        }
      }
    } catch (err) {
      console.error("Failed to load tenant maintenance data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    if (!form.propertyId) {
      setFormError("You must have an assigned property to raise a maintenance ticket.");
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: form.propertyId,
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          priority: form.priority,
          photos: form.photoUrl.trim() ? [form.photoUrl.trim()] : [],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to submit ticket");
        return;
      }

      setShowModal(false);
      setForm({
        propertyId: properties[0]?._id || "",
        title: "",
        description: "",
        category: "PLUMBING",
        priority: "MEDIUM",
        photoUrl: "",
      });
      fetchData();
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Maintenance & Repairs Desk
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Report issues with plumbing, electrical, carpentry or appliances to your property owner.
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
          Raise Issue Ticket
        </button>
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 text-2xl">
            ✨
          </div>
          <h3 className="text-base font-bold text-gray-900">No active maintenance issues</h3>
          <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
            Everything is running smoothly! If you ever need a repair, click Raise Issue Ticket above.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {tickets.map((ticket) => (
            <div
              key={ticket._id}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                        ticket.priority === "EMERGENCY"
                          ? "bg-red-100 text-red-700 border border-red-200"
                          : ticket.priority === "HIGH"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {ticket.priority} Priority
                    </span>
                    <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600 uppercase">
                      {ticket.category}
                    </span>
                    <span className="text-xs text-gray-400">
                      • Reported {new Date(ticket.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mt-2">
                    {ticket.title}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    {ticket.description}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold shrink-0 uppercase self-start ${
                    ticket.status === "RESOLVED"
                      ? "bg-emerald-100 text-emerald-800"
                      : ticket.status === "IN_PROGRESS"
                      ? "bg-blue-100 text-blue-800 animate-pulse"
                      : ticket.status === "CANCELLED"
                      ? "bg-gray-100 text-gray-600"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {ticket.status.replace("_", " ")}
                </span>
              </div>

              {/* Photos if any */}
              {ticket.photos && ticket.photos.length > 0 && (
                <div className="flex gap-2 pt-1">
                  {ticket.photos.map((photo, idx) => (
                    <a
                      key={idx}
                      href={photo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block h-16 w-24 overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
                    >
                      <img src={photo} alt="Issue photo" className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              )}

              {/* Resolution Notes from Owner */}
              {ticket.resolutionNotes && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs">
                  <span className="font-semibold text-slate-800 block mb-1">
                    Owner Resolution Remarks:
                  </span>
                  <p className="text-slate-600 leading-relaxed">{ticket.resolutionNotes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Raise Ticket Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Submit Maintenance Request
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Your owner will be notified to review and dispatch repair services.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              {/* Category & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Issue Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e: any) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  >
                    <option value="PLUMBING">Plumbing (Leak, Tap, Pipe)</option>
                    <option value="ELECTRICAL">Electrical (Switch, Wiring)</option>
                    <option value="APPLIANCE">Appliance (AC, Geyser, RO)</option>
                    <option value="CARPENTRY">Carpentry (Door, Cupboard)</option>
                    <option value="PEST_CONTROL">Pest Control</option>
                    <option value="OTHER">Other Issue</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Urgency / Priority *
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e: any) => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  >
                    <option value="LOW">Low (Can be scheduled)</option>
                    <option value="MEDIUM">Medium (Within 2-3 days)</option>
                    <option value="HIGH">High (Within 24 hours)</option>
                    <option value="EMERGENCY">Emergency (Immediate)</option>
                  </select>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Issue Summary / Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master bathroom mixer tap leakage"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Detailed Description *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Please describe what is happening, when it started, and exact room location..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Photo URL */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Photo / Evidence URL <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {formError && (
                <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                  {formError}
                </p>
              )}

              {/* Actions */}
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
                  {submitting ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
