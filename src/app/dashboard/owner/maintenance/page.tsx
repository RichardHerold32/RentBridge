"use client";

import { useEffect, useState } from "react";

type OwnerTicketItem = {
  _id: string;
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

export default function OwnerMaintenancePage() {
  const [tickets, setTickets] = useState<OwnerTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  // Edit Modal State
  const [selectedTicket, setSelectedTicket] = useState<OwnerTicketItem | null>(null);
  const [status, setStatus] = useState<OwnerTicketItem["status"]>("OPEN");
  const [cost, setCost] = useState<string>("0");
  const [resolutionNotes, setResolutionNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/maintenance");
      if (res.ok) {
        const data = await res.json();
        setTickets(data.tickets || []);
      }
    } catch (err) {
      console.error("Failed to load maintenance tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleOpenUpdate = (ticket: OwnerTicketItem) => {
    setSelectedTicket(ticket);
    setStatus(ticket.status);
    setCost(ticket.cost ? ticket.cost.toString() : "0");
    setResolutionNotes(ticket.resolutionNotes || "");
    setModalError("");
  };

  const handleSaveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setSubmitting(true);
    setModalError("");

    try {
      const res = await fetch(`/api/maintenance/${selectedTicket._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          cost: Number(cost) || 0,
          resolutionNotes: resolutionNotes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || "Failed to update ticket");
        return;
      }

      setSelectedTicket(null);
      fetchTickets();
    } catch {
      setModalError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTicket = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this ticket record?");
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/maintenance/${id}`, { method: "DELETE" });
      if (res.ok) {
        setTickets((prev) => prev.filter((t) => t._id !== id));
      }
    } catch (err) {
      console.error("Failed to delete ticket:", err);
    }
  };

  const filteredTickets = tickets.filter(
    (t) => filterStatus === "ALL" || t.status === filterStatus
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Maintenance & Repairs Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review tenant repair tickets, track technician resolution progress, and log maintenance expenditures.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-2 rounded-2xl border border-gray-100 shadow-sm w-fit">
        {["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "CANCELLED"].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
              filterStatus === st
                ? "bg-slate-900 text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {st === "ALL"
              ? `All (${tickets.length})`
              : `${st.replace("_", " ")} (${tickets.filter((t) => t.status === st).length})`}
          </button>
        ))}
      </div>

      {/* Tickets List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 text-2xl">
            ✓
          </div>
          <h3 className="text-base font-bold text-gray-900">No tickets found</h3>
          <p className="mt-1 text-xs text-gray-400 max-w-sm mx-auto">
            {filterStatus !== "ALL"
              ? `No maintenance tickets currently in "${filterStatus}" status.`
              : "No maintenance requests have been filed by tenants."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket._id}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="space-y-2 flex-1">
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
                      • {new Date(ticket.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-gray-900">
                    {ticket.title}
                  </h3>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {ticket.description}
                  </p>

                  <div className="pt-2 flex flex-wrap gap-y-1 gap-x-4 text-xs text-gray-500">
                    <span className="font-semibold text-indigo-900">
                      🏢 {ticket.property?.title}
                    </span>
                    <span>
                      👤 Tenant: {ticket.tenant?.name} ({ticket.tenant?.email})
                    </span>
                    {ticket.tenant?.phoneNumber && (
                      <span>📞 {ticket.tenant.phoneNumber}</span>
                    )}
                    {ticket.cost ? (
                      <span className="font-bold text-gray-900">
                        Repair Cost: ₹{ticket.cost.toLocaleString("en-IN")}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-col md:items-end gap-3 shrink-0">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase self-start md:self-auto ${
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

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenUpdate(ticket)}
                      className="rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 transition"
                    >
                      Update / Resolve
                    </button>
                    <button
                      onClick={() => handleDeleteTicket(ticket._id)}
                      className="rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>

              {/* Photos & Notes */}
              {ticket.photos && ticket.photos.length > 0 && (
                <div className="flex gap-2 pt-2 border-t border-gray-100">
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

              {ticket.resolutionNotes && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs">
                  <span className="font-semibold text-slate-700 block mb-0.5">
                    Resolution Notes:
                  </span>
                  <p className="text-slate-600">{ticket.resolutionNotes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Update Status Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Update Maintenance Ticket
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">{selectedTicket.title}</p>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Ticket Status
                </label>
                <select
                  value={status}
                  onChange={(e: any) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                >
                  <option value="OPEN">OPEN (Awaiting Inspection)</option>
                  <option value="IN_PROGRESS">IN_PROGRESS (Technician Dispatched)</option>
                  <option value="RESOLVED">RESOLVED (Completed & Fixed)</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Incurred Repair / Parts Cost (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g. 1200"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Resolution Notes / Service Details
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Plumber replaced washer and washer assembly. Leak verified resolved."
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {modalError && (
                <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                  {modalError}
                </p>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm transition disabled:opacity-50"
                >
                  {submitting ? "Updating..." : "Save Updates"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
