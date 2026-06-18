import { houses } from "@/lib/mockData";
import HouseCard from "@/components/HouseCard";

export default function TenantDashboard() {
  const currentTenantId = 101;
  const tenantHouse = houses.find((house) => house.tenantId === currentTenantId);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">My Home</h1>
      <p className="mt-1 text-sm text-gray-500">
        Details of the property you are currently renting.
      </p>

      {!tenantHouse ? (
        <div className="mt-10 rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 9.75L12 3l9 6.75V21H3V9.75z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 21V12h6v9" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-500">No house assigned yet.</p>
          <p className="mt-1 text-xs text-gray-400">Your owner will assign a property to you.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <HouseCard
            title={tenantHouse.title}
            location={tenantHouse.location}
            rent={tenantHouse.rent}
            status={tenantHouse.status}
            imageUrl={tenantHouse.imageUrl}
          />

          {/* Rent info card */}
          <div className="rounded-2xl bg-white border border-gray-100 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Monthly rent</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                ₹{tenantHouse.rent.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-sm text-gray-500">per month</p>
            </div>
            <div className="mt-6 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
              Your rent details are up to date.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
