"use client";

import { useEffect, useState } from "react";

export default function OwnerAnalyticsPage() {
  const [data, setData] = useState<any>({
    properties: [],
    leases: [],
    payments: [],
    tickets: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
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

        setData({
          properties: propsData.properties || [],
          leases: leasesData.leases || [],
          payments: paymentsData.payments || [],
          tickets: ticketsData.tickets || [],
        });
      } catch (err) {
        console.error("Failed to load analytics:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const totalProps = data.properties.length;
  const occupied = data.properties.filter((p: any) => p.status === "FILLED").length;
  const available = data.properties.filter((p: any) => p.status === "TO-LET").length;
  const occupancyRate = totalProps > 0 ? Math.round((occupied / totalProps) * 100) : 0;

  const totalIncome = data.payments
    .filter((p: any) => p.status === "PAID")
    .reduce((sum: number, p: any) => sum + p.amount, 0);

  const totalMaintenanceCost = data.tickets
    .filter((t: any) => t.cost && t.cost > 0)
    .reduce((sum: number, t: any) => sum + t.cost, 0);

  const netCashflow = totalIncome - totalMaintenanceCost;

  // Breakdown by property type
  const typeCounts: Record<string, number> = {};
  data.properties.forEach((p: any) => {
    const type = p.propertyType || "APARTMENT";
    typeCounts[type] = (typeCounts[type] || 0) + 1;
  });

  // Maintenance cost by category
  const costByCategory: Record<string, number> = {};
  data.tickets.forEach((t: any) => {
    if (t.cost && t.cost > 0) {
      costByCategory[t.category] = (costByCategory[t.category] || 0) + t.cost;
    }
  });

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Financial & Portfolio Analytics
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Comprehensive cashflow, occupancy dynamics, and maintenance ROI analytics.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-white border border-gray-100 p-6 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Total Revenue Collected
          </span>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            ₹{totalIncome.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-gray-400">All settled rent invoices</p>
        </div>

        <div className="rounded-3xl bg-white border border-gray-100 p-6 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
            Total Maintenance Expense
          </span>
          <p className="mt-2 text-3xl font-extrabold text-rose-600">
            ₹{totalMaintenanceCost.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-gray-400">Technician & parts expenditures</p>
        </div>

        <div className="rounded-3xl bg-white border border-gray-100 p-6 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Net Rental Operating Income
          </span>
          <p className="mt-2 text-3xl font-extrabold text-indigo-950">
            ₹{netCashflow.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-gray-400">Revenue minus maintenance costs</p>
        </div>
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Occupancy & Portfolio Mix */}
        <div className="rounded-3xl bg-white border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 text-base">Portfolio Occupancy Dynamics</h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
              {occupancyRate}% Occupied
            </span>
          </div>

          {/* Occupancy Bar */}
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>Occupied ({occupied} Units)</span>
              <span>Available ({available} Units)</span>
            </div>
            <div className="h-4 w-full bg-gray-100 rounded-full overflow-hidden flex">
              <div
                className="bg-indigo-600 h-full transition-all duration-500"
                style={{ width: `${occupancyRate}%` }}
              />
              <div
                className="bg-emerald-400 h-full transition-all duration-500"
                style={{ width: `${100 - occupancyRate}%` }}
              />
            </div>
          </div>

          {/* Property Types Breakdown */}
          <div className="pt-4 border-t border-gray-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
              Units by Property Type
            </h3>
            <div className="space-y-2.5">
              {Object.entries(typeCounts).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-700">
                    {type.replace("_", " ")}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="w-28 bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-indigo-500 h-2 rounded-full"
                        style={{ width: `${(count / totalProps) * 100}%` }}
                      />
                    </div>
                    <span className="font-bold text-gray-900 w-6 text-right">
                      {count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Maintenance Cost Breakdown */}
        <div className="rounded-3xl bg-white border border-gray-100 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 text-base">Maintenance Cost by Category</h2>
            <span className="text-xs font-bold text-gray-500">
              Total: ₹{totalMaintenanceCost.toLocaleString("en-IN")}
            </span>
          </div>

          {Object.keys(costByCategory).length === 0 ? (
            <p className="text-xs text-gray-400 py-12 text-center">
              No repair costs logged yet. Costs added when updating maintenance tickets will appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {Object.entries(costByCategory).map(([cat, amount]) => {
                const pct = totalMaintenanceCost > 0 ? Math.round((amount / totalMaintenanceCost) * 100) : 0;
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-gray-700">{cat}</span>
                      <span className="text-gray-900">
                        ₹{amount.toLocaleString("en-IN")} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="bg-rose-500 h-2 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Properties Yield Table */}
      <div className="rounded-3xl bg-white border border-gray-100 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="font-bold text-gray-900 text-base">Property Revenue & Yield Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-100 bg-gray-50/50 text-gray-400 uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-3">Property</th>
                <th className="p-3">Type</th>
                <th className="p-3">Status</th>
                <th className="p-3">Contracted Rent</th>
                <th className="p-3">Annual Run-Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.properties.map((p: any) => (
                <tr key={p._id} className="hover:bg-gray-50/50 transition">
                  <td className="p-3 font-bold text-gray-900">{p.title}</td>
                  <td className="p-3 text-gray-600">
                    {p.propertyType ? p.propertyType.replace("_", " ") : "APARTMENT"}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        p.status === "FILLED"
                          ? "bg-indigo-100 text-indigo-700"
                          : p.status === "TO-LET"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-gray-900">
                    ₹{p.rent.toLocaleString("en-IN")}/mo
                  </td>
                  <td className="p-3 font-bold text-emerald-700">
                    ₹{(p.rent * 12).toLocaleString("en-IN")}/yr
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
