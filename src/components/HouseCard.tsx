type HouseStatus = "TO-LET" | "FILLED";

type HouseCardProps = {
  title: string;
  location: string;
  rent: number;
  status: HouseStatus;
  imageUrl: string;
  onStatusChange?: (newStatus: HouseStatus) => void;
  showStatusControl?: boolean;
};

export default function HouseCard({
  title,
  location,
  rent,
  status,
  imageUrl,
  onStatusChange,
  showStatusControl = false,
}: HouseCardProps) {
  return (
    <div className="group rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span
          className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
            status === "TO-LET"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {status === "TO-LET" ? "Available" : "Occupied"}
        </span>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-gray-900 truncate">{title}</h3>

        <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
          <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {location}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-gray-900">
              ₹{rent.toLocaleString("en-IN")}
            </span>
            <span className="text-xs text-gray-400 ml-1">/month</span>
          </div>
        </div>

        {showStatusControl && onStatusChange && (
          <div className="mt-4 border-t border-gray-100 pt-4">
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Update availability
            </label>
            <select
              value={status}
              onChange={(e) => {
                const newStatus = e.target.value as HouseStatus;
                const confirmed = window.confirm(
                  `Change status to "${newStatus === "TO-LET" ? "Available" : "Occupied"}"?`
                );
                if (confirmed) onStatusChange(newStatus);
              }}
              className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition"
            >
              <option value="TO-LET">Available (TO-LET)</option>
              <option value="FILLED">Occupied (FILLED)</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
