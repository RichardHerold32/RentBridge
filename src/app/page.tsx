"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import PropertyInquiryModal from "@/components/PropertyInquiryModal";

export type PublicProperty = {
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
  status?: string;
  owner?: {
    name?: string;
    email?: string;
  };
};

const CITY_OPTIONS = [
  "All Cities",
  "Bangalore",
  "Mumbai",
  "Delhi NCR",
  "Hyderabad",
  "Pune",
  "Chennai",
];

const BHK_OPTIONS = ["All Types", "1 BHK", "2 BHK", "3 BHK", "4+ BHK", "Villa"];
const FURNISHING_OPTIONS = ["All", "Furnished", "Semi-Furnished", "Unfurnished"];

export default function Home() {
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [selectedBhk, setSelectedBhk] = useState("All Types");
  const [selectedFurnishing, setSelectedFurnishing] = useState("All");
  const [maxBudget, setMaxBudget] = useState<number>(100000);

  // Inquiry Modal State
  const [selectedProperty, setSelectedProperty] = useState<PublicProperty | null>(null);

  useEffect(() => {
    async function loadPublicListings() {
      try {
        setLoading(true);
        const res = await fetch("/api/properties?public=true");
        if (res.ok) {
          const data = await res.json();
          setProperties(data.properties || []);
        }
      } catch (err) {
        console.error("Failed to load public properties:", err);
      } finally {
        setLoading(false);
      }
    }
    loadPublicListings();
  }, []);

  const filteredProperties = useMemo(() => {
    return properties.filter((p) => {
      // Text search
      const matchesText =
        !searchQuery ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.city && p.city.toLowerCase().includes(searchQuery.toLowerCase()));

      // City
      const matchesCity =
        selectedCity === "All Cities" ||
        (p.city && p.city.toLowerCase() === selectedCity.toLowerCase()) ||
        p.location.toLowerCase().includes(selectedCity.toLowerCase());

      // BHK
      const matchesBhk =
        selectedBhk === "All Types" ||
        p.propertyType.toLowerCase() === selectedBhk.toLowerCase() ||
        (selectedBhk === "4+ BHK" &&
          (p.propertyType.includes("4") || p.propertyType.includes("5")));

      // Furnishing
      const matchesFurnishing =
        selectedFurnishing === "All" ||
        (p.furnishing &&
          p.furnishing.toLowerCase() === selectedFurnishing.toLowerCase());

      // Budget
      const matchesBudget = p.rent <= maxBudget;

      return (
        matchesText &&
        matchesCity &&
        matchesBhk &&
        matchesFurnishing &&
        matchesBudget
      );
    });
  }, [
    properties,
    searchQuery,
    selectedCity,
    selectedBhk,
    selectedFurnishing,
    maxBudget,
  ]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-gray-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 font-black text-white text-base shadow-sm">
              RB
            </span>
            <div>
              <span className="text-xl font-black tracking-tight text-slate-900 block leading-tight">
                RentBridge
              </span>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">
                Rental OS & Marketplace
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-100 transition"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm transition"
            >
              Get started free
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/50 via-slate-50 to-white px-6 pt-16 pb-12 text-center">
        <div className="mx-auto max-w-5xl space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200/60 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-indigo-700">
            ✨ India&apos;s Next-Gen Landlord & Tenant Rental Operating System
          </span>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 leading-tight">
            Discover Verified Homes &<br />
            <span className="text-indigo-600 bg-clip-text">Schedule Instant Property Visits</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base text-gray-600 leading-relaxed">
            Zero brokerage friction. Digital 11-month lease agreements, instant UPI rent invoicing with HRA receipts, real-time landlord chat, and verified move-in condition audits.
          </p>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href="#listings"
              className="rounded-2xl bg-indigo-600 px-7 py-3.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition"
            >
              🔍 Browse Available Properties
            </a>
            <Link
              href="/login"
              className="rounded-2xl border border-gray-200 bg-white px-7 py-3.5 text-xs sm:text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 transition"
            >
              ⚡ 1-Click Demo Portals (Owner & Tenant)
            </Link>
          </div>
        </div>
      </section>

      {/* Public Marketplace / Search Section */}
      <section id="listings" className="mx-auto max-w-7xl w-full px-6 py-10 space-y-6">
        {/* Search & Filter Hub Card */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span>🏡</span> Available Rental Homes in India
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Showing {filteredProperties.length} verified listings ready for occupancy
              </p>
            </div>

            {/* Keyword Search */}
            <div className="relative w-full lg:w-80">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by locality, society, or city..."
                className="w-full rounded-2xl border border-gray-200 bg-gray-50/50 pl-10 pr-4 py-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500 focus:bg-white transition"
              />
              <span className="absolute left-3.5 top-3 text-gray-400 text-xs">🔍</span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Filter Bar Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* City Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                City / Region
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs font-semibold text-gray-800 outline-none focus:border-indigo-500"
              >
                {CITY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* BHK Selector */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                BHK Configuration
              </label>
              <select
                value={selectedBhk}
                onChange={(e) => setSelectedBhk(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs font-semibold text-gray-800 outline-none focus:border-indigo-500"
              >
                {BHK_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Furnishing */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Furnishing Status
              </label>
              <select
                value={selectedFurnishing}
                onChange={(e) => setSelectedFurnishing(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs font-semibold text-gray-800 outline-none focus:border-indigo-500"
              >
                {FURNISHING_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Budget Slider */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  Max Monthly Budget
                </label>
                <span className="font-mono font-bold text-indigo-600 text-xs">
                  ₹{maxBudget.toLocaleString("en-IN")}
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={150000}
                step={5000}
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-3xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 text-2xl">
              🔍
            </div>
            <h3 className="text-base font-bold text-gray-900">No properties match your current filters</h3>
            <p className="text-xs text-gray-400 max-w-sm mx-auto">
              Try adjusting your city, BHK configuration, or budget range to view other listings.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCity("All Cities");
                setSelectedBhk("All Types");
                setSelectedFurnishing("All");
                setMaxBudget(100000);
              }}
              className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => (
              <div
                key={property._id}
                className="rounded-3xl border border-gray-100 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Photo Thumbnail */}
                  <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                    {property.photos && property.photos[0] ? (
                      <Image
                        src={property.photos[0]}
                        alt={property.title}
                        fill
                        className="object-cover hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-300 text-4xl">
                        🏠
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="rounded-full bg-black/60 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white uppercase">
                        {property.propertyType}
                      </span>
                      {property.furnishing && (
                        <span className="rounded-full bg-white/90 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-gray-800">
                          {property.furnishing}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 right-3 rounded-xl bg-indigo-600/90 backdrop-blur-md px-3 py-1 text-white font-mono font-bold text-xs shadow-sm">
                      ₹{property.rent.toLocaleString("en-IN")}<span className="text-[10px] font-normal text-indigo-200">/mo</span>
                    </div>
                  </div>

                  {/* Details Content */}
                  <div className="p-5 space-y-2.5">
                    <h3 className="font-bold text-base text-gray-900 line-clamp-1">
                      {property.title}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1 flex items-center gap-1">
                      <span>📍</span> {property.location}
                    </p>

                    {property.securityDeposit && (
                      <p className="text-[11px] text-gray-500 font-medium">
                        Security Deposit: ₹{property.securityDeposit.toLocaleString("en-IN")}
                      </p>
                    )}

                    {property.amenities && property.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {property.amenities.slice(0, 3).map((am, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg bg-gray-50 border border-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600"
                          >
                            ✓ {am}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-5 pt-0 border-t border-gray-50">
                  <button
                    type="button"
                    onClick={() => setSelectedProperty(property)}
                    className="w-full mt-3 rounded-2xl bg-slate-900 hover:bg-indigo-600 text-white py-3 text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                  >
                    <span>📅</span>
                    <span>Schedule Visit / Inquire</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Feature Pillars */}
      <section className="bg-white border-t border-gray-100 py-16 px-6">
        <div className="mx-auto max-w-7xl space-y-10 text-center">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 block">
              Built for Modern Real Estate
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Why Owners & Tenants Choose RentBridge
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="rounded-3xl border border-gray-100 bg-slate-50/60 p-6 space-y-2.5">
              <span className="text-3xl">🛡️</span>
              <h3 className="font-bold text-base text-gray-900">Digital KYC & Verification</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Govt ID Aadhaar audits, employment verification, and tenant screening built directly into the approval desk.
              </p>
            </div>

            <div className="rounded-3xl border border-gray-100 bg-slate-50/60 p-6 space-y-2.5">
              <span className="text-3xl">🧾</span>
              <h3 className="font-bold text-base text-gray-900">HRA Tax & ITR Section 24</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Generate monthly rent receipts with Landlord PAN for HRA claims, and calculate 30% statutory Section 24(a) standard deductions for ITR-1/2.
              </p>
            </div>

            <div className="rounded-3xl border border-gray-100 bg-slate-50/60 p-6 space-y-2.5">
              <span className="text-3xl">📸</span>
              <h3 className="font-bold text-base text-gray-900">Move-In/Out Inspections</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Room-by-room photographic condition audits, damage deduction accounting, and automated security deposit refunds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white py-8 px-6 text-center text-xs text-gray-500">
        <p>© 2026 RentBridge Platform. Designed for modern Indian property tenancy.</p>
      </footer>

      {/* Interactive Property Inquiry & Visit Modal */}
      {selectedProperty && (
        <PropertyInquiryModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
        />
      )}
    </div>
  );
}
