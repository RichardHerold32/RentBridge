"use client";

import { useEffect, useState } from "react";
import HouseCard, { PropertyItem } from "@/components/HouseCard";
import AiRentEstimatorModal from "@/components/AiRentEstimatorModal";

const AMENITY_OPTIONS = [
  "WiFi",
  "Car Parking",
  "Bike Parking",
  "Air Conditioning",
  "Power Backup",
  "Lift",
  "Gym",
  "Swimming Pool",
  "Security CCTV",
  "Balcony",
  "RO Water",
  "Geyser",
  "Gated Community",
];

const DEFAULT_FORM = {
  title: "",
  description: "",
  propertyType: "APARTMENT" as "APARTMENT" | "INDEPENDENT_HOUSE" | "VILLA" | "STUDIO" | "COMMERCIAL",
  location: "",
  rent: "",
  deposit: "",
  bedrooms: "2",
  bathrooms: "2",
  amenities: ["WiFi", "Power Backup"] as string[],
  images: ["https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80"],
  status: "TO-LET" as "TO-LET" | "FILLED" | "MAINTENANCE",
};

export default function OwnerHousesPage() {
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // AI Recommender state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<any | null>(null);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/properties");
      if (res.ok) {
        const data = await res.json();
        setProperties(data.properties || []);
      }
    } catch (err) {
      console.error("Failed to load properties:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setFormError("");
    setAiInsight(null);
    setShowModal(true);
  };

  const handleOpenEditModal = (property: PropertyItem) => {
    setEditingId(property._id);
    setForm({
      title: property.title,
      description: property.description || "",
      propertyType: property.propertyType,
      location: property.location,
      rent: property.rent.toString(),
      deposit: property.deposit ? property.deposit.toString() : "",
      bedrooms: property.bedrooms ? property.bedrooms.toString() : "1",
      bathrooms: property.bathrooms ? property.bathrooms.toString() : "1",
      amenities: property.amenities || [],
      images: property.images && property.images.length > 0 ? property.images : [""],
      status: property.status,
    });
    setFormError("");
    setAiInsight(null);
    setShowModal(true);
  };

  const handleStatusChange = async (
    id: string,
    newStatus: "TO-LET" | "FILLED" | "MAINTENANCE"
  ) => {
    try {
      const res = await fetch(`/api/properties/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setProperties((prev) =>
          prev.map((p) => (p._id === id ? { ...p, status: newStatus } : p))
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this property listing?");
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProperties((prev) => prev.filter((p) => p._id !== id));
      }
    } catch (err) {
      console.error("Failed to delete property:", err);
    }
  };

  const handleToggleAmenity = (amenity: string) => {
    setForm((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const handleGetAiRecommendation = async () => {
    if (!form.location) {
      setFormError("Please enter a location first to get an AI rent estimate.");
      return;
    }
    setFormError("");
    setAiLoading(true);

    try {
      const res = await fetch("/api/ai/rent-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: form.location,
          propertyType: form.propertyType,
          bedrooms: Number(form.bedrooms) || 1,
          bathrooms: Number(form.bathrooms) || 1,
          amenities: form.amenities,
          deposit: Number(form.deposit) || 0,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiInsight(data);
        if (data.suggestedRent) {
          setForm((prev) => ({
            ...prev,
            rent: data.suggestedRent.toString(),
            deposit: prev.deposit || (data.suggestedRent * 3).toString(),
          }));
        }
      }
    } catch (err) {
      console.error("AI estimation error:", err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      propertyType: form.propertyType,
      location: form.location.trim(),
      rent: Number(form.rent),
      deposit: Number(form.deposit) || 0,
      bedrooms: Number(form.bedrooms) || 1,
      bathrooms: Number(form.bathrooms) || 1,
      amenities: form.amenities,
      images: form.images.filter((img) => img.trim().length > 0),
      status: form.status,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/properties/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/properties", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to save property");
        return;
      }

      setShowModal(false);
      fetchProperties();
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProperties = properties.filter((p) => {
    const matchesStatus = filterStatus === "ALL" || p.status === filterStatus;
    const matchesSearch =
      searchQuery === "" ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Property Inventory
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Add, edit, price, and track availability of your managed houses and units.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowAiModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-purple-700 hover:to-indigo-700 transition"
          >
            <span>✨</span>
            <span>AI Rent Estimator</span>
          </button>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add New Property
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by title or locality..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-9 pr-3.5 py-2 text-xs text-gray-900 outline-none focus:border-indigo-500 focus:bg-white transition"
          />
          <svg className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto">
          {["ALL", "TO-LET", "FILLED", "MAINTENANCE"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                filterStatus === st
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st === "ALL" ? "All Units" : st === "TO-LET" ? "Available" : st === "FILLED" ? "Occupied" : "Maintenance"}
            </button>
          ))}
        </div>
      </div>

      {/* Property Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-gray-200 animate-pulse" />
          ))}
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center bg-white">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 text-xl">
            🏠
          </div>
          <p className="text-sm font-semibold text-gray-700">No properties found</p>
          <p className="mt-1 text-xs text-gray-400">
            {searchQuery || filterStatus !== "ALL"
              ? "Try adjusting your search or filter"
              : "Get started by adding your first property listing"}
          </p>
          {!searchQuery && filterStatus === "ALL" && (
            <button
              onClick={handleOpenAddModal}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              Add Property Now
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map((property) => (
            <HouseCard
              key={property._id}
              property={property}
              isOwnerView={true}
              onStatusChange={handleStatusChange}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteProperty}
            />
          ))}
        </div>
      )}

      {/* Add / Edit Property Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-5">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {editingId ? "Edit Property Listing" : "Add New Property Listing"}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Provide full unit details for tenant visibility and automated leases.
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Property Title / Flat Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Flat 302 – Block A, Green Valley"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Property Type
                  </label>
                  <select
                    value={form.propertyType}
                    onChange={(e: any) => setForm({ ...form, propertyType: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  >
                    <option value="APARTMENT">Apartment</option>
                    <option value="INDEPENDENT_HOUSE">Independent House</option>
                    <option value="VILLA">Villa</option>
                    <option value="STUDIO">Studio Flat</option>
                    <option value="COMMERCIAL">Commercial Space</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Locality / City *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Indiranagar, Bangalore"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Bedrooms (BHK)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.bedrooms}
                    onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.bathrooms}
                    onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {/* AI Rent Pricing Helper Card */}
              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white text-xs">
                      ✨
                    </span>
                    <span className="text-xs font-bold text-indigo-950">
                      AI Rent Pricing Intelligence
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleGetAiRecommendation}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition disabled:opacity-50"
                  >
                    {aiLoading ? "Calculating…" : "✨ Suggest Optimal Rent"}
                  </button>
                </div>

                {aiInsight && (
                  <div className="mt-3 text-xs text-indigo-900 space-y-2 border-t border-indigo-200/60 pt-3">
                    <p className="font-semibold text-sm text-indigo-950">
                      Suggested: ₹{aiInsight.suggestedRent?.toLocaleString("en-IN")}/month{" "}
                      <span className="font-normal text-xs text-indigo-600">
                        (Market Range: ₹{aiInsight.minRent?.toLocaleString("en-IN")} – ₹{aiInsight.maxRent?.toLocaleString("en-IN")})
                      </span>
                    </p>
                    <p className="text-indigo-700">{aiInsight.comparablesSummary}</p>
                    {aiInsight.insights?.length > 0 && (
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-indigo-600">
                        {aiInsight.insights.map((ins: string, i: number) => (
                          <li key={i}>{ins}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>

              {/* Pricing Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Monthly Rent (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="e.g. 28000"
                    value={form.rent}
                    onChange={(e) => setForm({ ...form, rent: e.target.value })}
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
                    placeholder="e.g. 100000"
                    value={form.deposit}
                    onChange={(e) => setForm({ ...form, deposit: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Availability Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e: any) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                  >
                    <option value="TO-LET">Available (TO-LET)</option>
                    <option value="FILLED">Occupied (FILLED)</option>
                    <option value="MAINTENANCE">Under Maintenance</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Describe the unit, modular kitchen, floor, balcony view, etc..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
                />
              </div>

              {/* Amenities checkboxes */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                  Amenities Included
                </label>
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map((amenity) => {
                    const selected = form.amenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          selected
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {selected ? "✓ " : "+ "}
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Cover Photo Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={form.images[0] || ""}
                  onChange={(e) => setForm({ ...form, images: [e.target.value] })}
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
                  {submitting ? "Saving..." : editingId ? "Update Property" : "Save Listing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Rent Estimator Tool Modal */}
      {showAiModal && (
        <AiRentEstimatorModal
          initialLocation={form.location || "Indiranagar, Bangalore"}
          initialPropertyType={form.propertyType}
          initialBedrooms={Number(form.bedrooms) || 2}
          initialBathrooms={Number(form.bathrooms) || 2}
          initialAmenities={form.amenities}
          onClose={() => setShowAiModal(false)}
          onApplyRent={(rent, deposit) => {
            setForm((prev) => ({
              ...prev,
              rent: rent.toString(),
              deposit: deposit.toString(),
            }));
            setShowAiModal(false);
            setShowModal(true);
          }}
        />
      )}
    </div>
  );
}
