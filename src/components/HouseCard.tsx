"use client";

export type PropertyItem = {
  _id: string;
  title: string;
  description?: string;
  propertyType: "APARTMENT" | "INDEPENDENT_HOUSE" | "VILLA" | "STUDIO" | "COMMERCIAL";
  location: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    landmark?: string;
  };
  rent: number;
  deposit?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  images?: string[];
  status: "TO-LET" | "FILLED" | "MAINTENANCE";
  currentTenant?: {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
  } | null;
  owner?: {
    _id: string;
    name: string;
    email: string;
    phoneNumber?: string;
  };
};

type HouseCardProps = {
  property: PropertyItem;
  isOwnerView?: boolean;
  onStatusChange?: (id: string, newStatus: "TO-LET" | "FILLED" | "MAINTENANCE") => void;
  onEdit?: (property: PropertyItem) => void;
  onDelete?: (id: string) => void;
};

export default function HouseCard({
  property,
  isOwnerView = false,
  onStatusChange,
  onEdit,
  onDelete,
}: HouseCardProps) {
  const imageUrl =
    property.images && property.images.length > 0 && property.images[0]
      ? property.images[0]
      : "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80";

  return (
    <div className="group rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        {/* Image & Badges */}
        <div className="relative h-48 w-full overflow-hidden bg-gray-100">
          <img
            src={imageUrl}
            alt={property.title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
            <span className="rounded-full bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
              {property.propertyType ? property.propertyType.replace("_", " ") : "PROPERTY"}
            </span>
            {property.bedrooms ? (
              <span className="rounded-full bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white">
                {property.bedrooms} BHK
              </span>
            ) : null}
          </div>

          <span
            className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${
              property.status === "TO-LET"
                ? "bg-emerald-500 text-white"
                : property.status === "FILLED"
                ? "bg-indigo-600 text-white"
                : "bg-amber-500 text-white"
            }`}
          >
            {property.status === "TO-LET"
              ? "Available"
              : property.status === "FILLED"
              ? "Occupied"
              : "Maintenance"}
          </span>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="font-bold text-gray-900 text-base line-clamp-1">
            {property.title || "Rental Property"}
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500 line-clamp-1">
            <svg className="h-3.5 w-3.5 shrink-0 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {property.location || "Location not specified"}
          </p>

          {property.description && (
            <p className="mt-2 text-xs text-gray-500 line-clamp-2 leading-relaxed">
              {property.description}
            </p>
          )}

          {/* Pricing Row */}
          <div className="mt-4 flex items-baseline justify-between border-t border-gray-100 pt-3">
            <div>
              <span className="text-xl font-extrabold text-gray-900">
                ₹{property.rent != null ? property.rent.toLocaleString("en-IN") : "0"}
              </span>
              <span className="text-xs text-gray-400 ml-1">/month</span>
            </div>
            {property.deposit ? (
              <span className="text-xs text-gray-500 font-medium">
                Dep: ₹{property.deposit.toLocaleString("en-IN")}
              </span>
            ) : null}
          </div>

          {/* Amenities tags */}
          {property.amenities && property.amenities.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {property.amenities.slice(0, 4).map((a) => (
                <span
                  key={a}
                  className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600"
                >
                  {a}
                </span>
              ))}
              {property.amenities.length > 4 && (
                <span className="rounded-md bg-gray-50 px-1.5 py-0.5 text-[10px] text-gray-400">
                  +{property.amenities.length - 4} more
                </span>
              )}
            </div>
          )}

          {/* Current Tenant Badge (For Owners) */}
          {isOwnerView && property.currentTenant && (
            <div className="mt-3 rounded-xl bg-indigo-50/70 border border-indigo-100 p-2.5 text-xs text-indigo-950 flex items-center justify-between">
              <div>
                <p className="font-semibold text-indigo-900">
                  Tenant: {property.currentTenant.name}
                </p>
                <p className="text-[11px] text-indigo-600 truncate">
                  {property.currentTenant.email}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Owner Controls */}
      {isOwnerView && (
        <div className="border-t border-gray-100 p-4 bg-gray-50/50 flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-gray-500 shrink-0">
              Status:
            </label>
            <select
              value={property.status}
              onChange={(e) =>
                onStatusChange &&
                onStatusChange(
                  property._id,
                  e.target.value as "TO-LET" | "FILLED" | "MAINTENANCE"
                )
              }
              className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 outline-none focus:border-indigo-500"
            >
              <option value="TO-LET">Available (TO-LET)</option>
              <option value="FILLED">Occupied (FILLED)</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(property)}
                className="flex-1 rounded-lg border border-gray-200 bg-white py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100 transition"
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(property._id)}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

