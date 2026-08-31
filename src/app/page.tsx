"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HouseCard, { PropertyItem } from "@/components/HouseCard";

export default function Home() {
  const [properties, setProperties] = useState<PropertyItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPublicListings() {
      try {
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

  const filteredProperties = properties.filter(
    (p) =>
      (p.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.location || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.propertyType || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-extrabold text-white text-base shadow-sm">
              RB
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              RentBridge
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-xl px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 shadow-sm transition"
            >
              Get started free
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pt-20 pb-12 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700 mb-6">
          ✨ Next-Gen Rental Property Management SaaS
        </span>
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 leading-tight">
          Where Property Owners &<br />
          <span className="text-indigo-600">Tenants Seamlessly Connect</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-gray-600 leading-relaxed">
          The all-in-one digital operating system for property management in India. Automated lease contracts, real-time rent collection via UPI, repair tracking, and AI rental pricing.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/signup"
            className="rounded-2xl bg-indigo-600 px-7 py-3.5 text-sm font-bold text-white shadow-md hover:bg-indigo-700 transition"
          >
            Create Free Account
          </Link>
          <Link
            href="/login"
            className="rounded-2xl border border-gray-200 bg-white px-7 py-3.5 text-sm font-bold text-gray-700 shadow-sm hover:bg-gray-50 transition"
          >
            ⚡ Test 1-Click Demo Portals
          </Link>
        </div>
      </section>

      {/* Public Marketplace / Search Section */}
      <section className="mx-auto max-w-7xl w-full px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Browse Available TO-LET Properties
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Explore verified houses, flats, and studios available for immediate occupancy.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Search by city, locality, or BHK..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white pl-9 pr-3.5 py-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500 shadow-sm transition"
            />
            <svg className="absolute left-3 top-3 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 bg-gray-200 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
            <p className="text-sm font-semibold text-gray-700">No available listings match your search.</p>
            <p className="text-xs text-gray-400 mt-1">Try searching for Bangalore, Indiranagar, or HSR Layout.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((prop) => (
              <div key={prop._id} className="relative group">
                <HouseCard property={prop} isOwnerView={false} />
                <div className="mt-3 flex justify-between items-center px-1">
                  <span className="text-[11px] text-gray-500">
                    Owner: {prop.owner?.name || "Verified Landlord"}
                  </span>
                  <Link
                    href="/signup"
                    className="rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold px-3 py-1.5 text-xs transition"
                  >
                    Apply to Rent →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SaaS Feature Highlights */}
      <section className="bg-white border-y border-gray-100 py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-black text-gray-900">
              Engineered for Landlords, Loved by Tenants
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Everything required to manage rentals at scale in one streamlined workflow.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-3xl bg-slate-50 border border-slate-100 p-6 space-y-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white text-xl font-bold">
                📜
              </span>
              <h3 className="font-bold text-base text-gray-900">Digital Lease Lifecycle</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Generate agreements, link tenants automatically via email, set due days, and track security deposits.
              </p>
            </div>

            <div className="rounded-3xl bg-slate-50 border border-slate-100 p-6 space-y-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white text-xl font-bold">
                💳
              </span>
              <h3 className="font-bold text-base text-gray-900">UPI & Card Rent Invoicing</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Tenants pay invoices in 1-click with UPI VPAs. Landlords receive automatic payment receipts and records.
              </p>
            </div>

            <div className="rounded-3xl bg-slate-50 border border-slate-100 p-6 space-y-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-white text-xl font-bold">
                ✨
              </span>
              <h3 className="font-bold text-base text-gray-900">AI Rent Price Estimator</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Powered by Google Gemini to analyze locality trends, BHK, and amenities to suggest optimal rental pricing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 font-bold text-white text-xs">
              RB
            </span>
            <span className="text-sm font-bold text-gray-900">RentBridge</span>
          </div>
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} RentBridge Inc. Built for modern rental property management.
          </p>
          <div className="flex items-center gap-4 text-xs font-semibold text-gray-600">
            <Link href="/login" className="hover:text-indigo-600">Sign in</Link>
            <Link href="/signup" className="hover:text-indigo-600">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
