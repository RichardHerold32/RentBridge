"use client";

import { useState } from "react";
import HouseCard from "@/components/HouseCard";
import { houses as initialHouses, House, HouseStatus } from "@/lib/mockData";

type AddHouseForm = {
  title: string;
  location: string;
  rent: string;
  status: HouseStatus;
  imageUrl: string;
};

const DEFAULT_FORM: AddHouseForm = {
  title: "",
  location: "",
  rent: "",
  status: "TO-LET",
  imageUrl: "",
};

export default function OwnerHousesPage() {
  const [houses, setHouses] = useState<House[]>(initialHouses);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<AddHouseForm>(DEFAULT_FORM);

  const updateHouseStatus = (id: number, newStatus: HouseStatus) => {
    setHouses((prev) =>
      prev.map((house) =>
        house.id === id ? { ...house, status: newStatus } : house
      )
    );
  };

  const handleAddHouse = (e: React.FormEvent) => {
    e.preventDefault();
    const newHouse: House = {
      id: Date.now(),
      title: form.title,
      location: form.location,
      rent: Number(form.rent),
      status: form.status,
      imageUrl:
        form.imageUrl ||
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914",
    };
    setHouses((prev) => [...prev, newHouse]);
    setForm(DEFAULT_FORM);
    setShowModal(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Houses</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your properties and their availability.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Add House
        </button>
      </div>

      {/* Houses grid */}
      {houses.length === 0 ? (
        <div className="mt-12 text-center py-16 rounded-2xl border-2 border-dashed border-gray-200">
          <p className="text-gray-400 text-sm">No properties yet. Add your first house.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {houses.map((house) => (
            <HouseCard
              key={house.id}
              title={house.title}
              location={house.location}
              rent={house.rent}
              status={house.status}
              imageUrl={house.imageUrl}
              showStatusControl={true}
              onStatusChange={(newStatus) => updateHouseStatus(house.id, newStatus)}
            />
          ))}
        </div>
      )}

      {/* Add House Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900">Add New House</h2>
              <button
                onClick={() => { setShowModal(false); setForm(DEFAULT_FORM); }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddHouse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Property title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 201 – Block B"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location / Complex name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Green Valley Apartments"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Monthly rent (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="e.g. 12000"
                    value={form.rent}
                    onChange={(e) => setForm({ ...form, rent: e.target.value })}
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as HouseStatus })
                    }
                    className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                  >
                    <option value="TO-LET">TO-LET</option>
                    <option value="FILLED">FILLED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image URL{" "}
                  <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full rounded-lg border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setForm(DEFAULT_FORM); }}
                  className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  Add House
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
