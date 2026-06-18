import Link from "next/link";

export default function DashboardHome() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">
        Dashboard
      </h1>

      <p className="mt-2 text-gray-600">
        Choose a dashboard view
      </p>

      <div className="mt-6 space-y-3">
        <Link
          href="/dashboard/owner"
          className="block text-blue-600 underline"
        >
          Go to Owner Dashboard
        </Link>

        <Link
          href="/dashboard/tenant"
          className="block text-blue-600 underline"
        >
          Go to Tenant Dashboard
        </Link>
      </div>
    </div>
  );
}
