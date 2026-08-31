"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type DashboardStats = {
  totalProperties: number;
  occupiedProperties: number;
  availableProperties: number;
  occupancyRate: number;
  totalMonthlyRevenue: number;
  collectedThisMonth: number;
  pendingThisMonth: number;
  openMaintenanceTickets: number;
  recentPayments: any[];
  recentTickets: any[];
};

export default function OwnerDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProperties: 0,
    occupiedProperties: 0,
    availableProperties: 0,
    occupancyRate: 0,
    totalMonthlyRevenue: 0,
    collectedThisMonth: 0,
    pendingThisMonth: 0,
    openMaintenanceTickets: 0,
    recentPayments: [],
    recentTickets: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [propsRes, leasesRes, paymentsRes, ticketsRes] = await Promise.all([
          fetch("/api/properties"),
          fetch("/api/leases"),
          fetch("/api/payments"),
          fetch("/api/maintenance"),
        ]);

        const propsData = propsRes.ok ? await propsRes.json() : { properties: [] };
        const leasesData = leasesRes.ok ? await leasesRes.json() : { leases: [] };
        const paymentsData = paymentsRes.ok ? await paymentsRes.json() : { payments: [] };
        const ticketsData = ticketsRes.ok ? await ticketsRes.json() : { tickets: [] };

        const properties = propsData.properties || [];
        const leases = leasesData.leases || [];
        const payments = paymentsData.payments || [];
        const tickets = ticketsData.tickets || [];

        const totalProps = properties.length;
        const occupied = properties.filter((p: any) => p.status === "FILLED").length;
        const available = properties.filter((p: any) => p.status === "TO-LET").length;
        const occupancy = totalProps > 0 ? Math.round((occupied / totalProps) * 100) : 0;

        const monthlyRev = leases
          .filter((l: any) => l.status === "ACTIVE")
          .reduce((sum: number, l: any) => sum + (l.monthlyRent || 0), 0);

        const paid = payments
          .filter((p: any) => p.status === "PAID")
          .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

        const pending = payments
          .filter((p: any) => p.status === "PENDING" || p.status === "OVERDUE")
          .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

        const openTickets = tickets.filter(
          (t: any) => t.status === "OPEN" || t.status === "IN_PROGRESS"
        ).length;

        setStats({
          totalProperties: totalProps,
          occupiedProperties: occupied,
          availableProperties: available,
          occupancyRate: occupancy,
          totalMonthlyRevenue: monthlyRev,
          collectedThisMonth: paid,
          pendingThisMonth: pending,
          openMaintenanceTickets: openTickets,
          recentPayments: payments.slice(0, 5),
          recentTickets: tickets.slice(0, 4),
        });
      } catch (err) {
        console.error("Failed to load owner dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Portfolio Overview
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Real-time management metrics across all your rental properties.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/owner/houses"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Property
          </Link>
          <Link
            href="/dashboard/owner/leases"
            className="inline-flex items-center gap-2 rounded-xl bg-white border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition"
          >
            Create Lease
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Properties count */}
        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Total Units
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 text-sm font-bold">
              🏢
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-gray-900">
            {stats.totalProperties}
          </p>
          <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
            <span className="font-semibold text-emerald-600">
              {stats.occupiedProperties} Occupied
            </span>
            <span>•</span>
            <span className="font-semibold text-amber-600">
              {stats.availableProperties} Available
            </span>
          </div>
        </div>

        {/* Occupancy Rate */}
        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Occupancy Rate
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 text-sm font-bold">
              📈
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-emerald-600">
            {stats.occupancyRate}%
          </p>
          <div className="mt-3 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${stats.occupancyRate}%` }}
            />
          </div>
        </div>

        {/* Total Rent Revenue */}
        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Monthly Rent
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 text-sm font-bold">
              ₹
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-gray-900">
            ₹{stats.totalMonthlyRevenue.toLocaleString("en-IN")}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Active contracted monthly revenue
          </p>
        </div>

        {/* Open Maintenance */}
        <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Maintenance Issues
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 text-sm font-bold">
              🛠️
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-amber-600">
            {stats.openMaintenanceTickets}
          </p>
          <p className="mt-2 text-xs text-gray-500">
            Requires inspection or resolution
          </p>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Quick Management Desk
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/dashboard/owner/houses"
            className="flex items-center gap-4 rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all group"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Manage Houses</h3>
              <p className="text-xs text-gray-500 mt-0.5">List, edit, and price properties</p>
            </div>
          </Link>

          <Link
            href="/dashboard/owner/leases"
            className="flex items-center gap-4 rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all group"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Leases & Tenants</h3>
              <p className="text-xs text-gray-500 mt-0.5">Agreements & tenant assignments</p>
            </div>
          </Link>

          <Link
            href="/dashboard/owner/payments"
            className="flex items-center gap-4 rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all group"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Rent Invoicing</h3>
              <p className="text-xs text-gray-500 mt-0.5">Collect rent & track dues</p>
            </div>
          </Link>

          <Link
            href="/dashboard/owner/maintenance"
            className="flex items-center gap-4 rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all group"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">Maintenance Desk</h3>
              <p className="text-xs text-gray-500 mt-0.5">Resolve repairs & log costs</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Two Column Activity section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Invoices & Payments */}
        <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900 text-base">Recent Rent Invoices</h3>
            <Link
              href="/dashboard/owner/payments"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {stats.recentPayments.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">No payment invoices generated yet.</p>
          ) : (
            <div className="space-y-3">
              {stats.recentPayments.map((p: any) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between rounded-xl bg-gray-50/70 p-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <p className="font-semibold text-gray-900 truncate">
                      {p.property?.title || "Property Rent"}
                    </p>
                    <p className="text-gray-500 truncate">
                      Tenant: {p.tenant?.name || "N/A"} • Due: {new Date(p.dueDate).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900">
                      ₹{p.amount?.toLocaleString("en-IN")}
                    </p>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 font-semibold text-[10px] mt-0.5 ${
                        p.status === "PAID"
                          ? "bg-emerald-100 text-emerald-700"
                          : p.status === "OVERDUE"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Maintenance Requests */}
        <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900 text-base">Active Maintenance Tickets</h3>
            <Link
              href="/dashboard/owner/maintenance"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {stats.recentTickets.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">No maintenance requests raised.</p>
          ) : (
            <div className="space-y-3">
              {stats.recentTickets.map((t: any) => (
                <div
                  key={t._id}
                  className="flex items-center justify-between rounded-xl bg-gray-50/70 p-3 text-xs"
                >
                  <div className="overflow-hidden">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 truncate">
                        {t.title}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          t.priority === "EMERGENCY"
                            ? "bg-red-100 text-red-700"
                            : t.priority === "HIGH"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>
                    <p className="text-gray-500 mt-0.5 truncate">
                      {t.property?.title || "Property"} • {t.category}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 font-semibold text-[10px] ${
                        t.status === "RESOLVED"
                          ? "bg-emerald-100 text-emerald-700"
                          : t.status === "IN_PROGRESS"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

