import Link from "next/link";
import { houses } from "@/lib/mockData";

export default function OwnerDashboard() {
  const total = houses.length;
  const filled = houses.filter((h) => h.status === "FILLED").length;
  const available = houses.filter((h) => h.status === "TO-LET").length;

  const stats = [
    { label: "Total Properties", value: total, color: "bg-indigo-50 text-indigo-700" },
    { label: "Occupied", value: filled, color: "bg-red-50 text-red-700" },
    { label: "Available", value: available, color: "bg-green-50 text-green-700" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">Owner Dashboard</h1>
      <p className="mt-1 text-sm text-gray-500">
        Manage your houses, tenants, and rent details.
      </p>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, color }) => (
          <div key={label} className="rounded-xl bg-white border border-gray-100 p-5 shadow-sm">
            <p className="text-sm text-gray-500">{label}</p>
            <p className={`mt-2 inline-block rounded-lg px-3 py-1 text-2xl font-bold ${color}`}>
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Quick actions
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/dashboard/owner/houses"
            className="flex items-center gap-4 rounded-xl bg-white border border-gray-100 p-5 shadow-sm hover:border-indigo-200 hover:shadow-md transition-all"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
              <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Manage Houses</h3>
              <p className="text-sm text-gray-500 mt-0.5">View, add, and update your properties.</p>
            </div>
          </Link>

          <div className="flex items-center gap-4 rounded-xl border border-dashed border-gray-200 p-5 bg-gray-50">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-400">Rent Tracking</h3>
              <p className="text-sm text-gray-400 mt-0.5">Coming soon.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
