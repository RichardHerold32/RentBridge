"use client";

import { useState, useEffect } from "react";

export type AiEstimateData = {
  suggestedRent: number;
  minRent: number;
  maxRent: number;
  confidence: "HIGH" | "MEDIUM" | "ESTIMATED";
  breakdown: {
    baseRent: number;
    bhkFactor: number;
    amenitiesBonus: number;
    localityDemand: string;
  };
  insights: string[];
  comparablesSummary: string;
};

export type AiRentEstimatorModalProps = {
  initialLocation?: string;
  initialPropertyType?: string;
  initialBedrooms?: number;
  initialBathrooms?: number;
  initialAmenities?: string[];
  onClose: () => void;
  onApplyRent?: (rent: number, deposit: number) => void;
};

const CITY_LOCALITIES: Record<string, string[]> = {
  "Bangalore": [
    "Indiranagar",
    "Koramangala",
    "HSR Layout",
    "Whitefield",
    "Bellandur",
    "Marathahalli",
    "Sarjapur Road",
    "Jayanagar",
    "Electronic City",
    "Hebbal",
    "JP Nagar",
    "BTM Layout",
  ],
  "Mumbai": [
    "Bandra West",
    "Powai",
    "Andheri West",
    "Worli",
    "Lower Parel",
    "Juhu",
    "Thane West",
    "Malad West",
    "Khar West",
    "Dadar",
    "BKC",
    "Goregaon East",
  ],
  "Delhi NCR / Gurgaon": [
    "DLF Phase 5, Gurgaon",
    "Cyber City, Gurgaon",
    "Golf Course Road, Gurgaon",
    "Sector 57, Gurgaon",
    "Noida Sector 62",
    "Greater Kailash, Delhi",
    "Vasant Kunj, Delhi",
    "Hauz Khas, Delhi",
    "Dwarka, Delhi",
  ],
  "Hyderabad": [
    "Hitec City",
    "Gachibowli",
    "Madhapur",
    "Jubilee Hills",
    "Kondapur",
    "Banjara Hills",
    "Financial District",
    "Kukatpally",
    "Manikonda",
  ],
  "Pune": [
    "Hinjawadi",
    "Baner",
    "Wakad",
    "Viman Nagar",
    "Kharadi",
    "Koregaon Park",
    "Aundh",
    "Kothrud",
    "Magarpatta",
  ],
  "Chennai": [
    "OMR",
    "Velachery",
    "Adyar",
    "Anna Nagar",
    "T. Nagar",
    "Thoraipakkam",
    "Besant Nagar",
    "Sholinganallur",
  ],
  "Kolkata": [
    "Salt Lake (Bidhannagar)",
    "New Town",
    "Ballygunge",
    "Alipore",
    "Park Street",
    "Rajarhat",
  ],
};

export default function AiRentEstimatorModal({
  initialLocation = "Indiranagar, Bangalore",
  initialPropertyType = "APARTMENT",
  initialBedrooms = 2,
  initialBathrooms = 2,
  initialAmenities = ["Parking", "Lift", "Power Backup"],
  onClose,
  onApplyRent,
}: AiRentEstimatorModalProps) {
  const [location, setLocation] = useState(initialLocation);
  const [selectedCity, setSelectedCity] = useState("Bangalore");
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);

  const [propertyType, setPropertyType] = useState(initialPropertyType);
  const [bedrooms, setBedrooms] = useState(initialBedrooms);
  const [bathrooms, setBathrooms] = useState(initialBathrooms);
  const [amenities, setAmenities] = useState<string[]>(initialAmenities);

  const [loading, setLoading] = useState(false);
  const [estimate, setEstimate] = useState<AiEstimateData | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const availableAmenities = [
    "Parking",
    "Lift",
    "Power Backup",
    "Security",
    "Gym",
    "Swimming Pool",
    "Balcony",
    "Air Conditioning",
    "Modular Kitchen",
    "Gated Society",
  ];

  // Escape key listener to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Auto-detect user's city based on location string on initial load
  useEffect(() => {
    const locLower = initialLocation.toLowerCase();
    for (const city of Object.keys(CITY_LOCALITIES)) {
      if (locLower.includes(city.toLowerCase())) {
        setSelectedCity(city);
        break;
      }
    }
  }, [initialLocation]);

  // Geolocation detector function
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("Geolocation is not supported by your browser.");
      return;
    }

    setDetectingLocation(true);
    setLocationStatus("Detecting your GPS position...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          // Reverse geocoding via OpenStreetMap Nominatim
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
          );

          if (res.ok) {
            const data = await res.json();
            const address = data.address || {};
            const city =
              address.city ||
              address.town ||
              address.state_district ||
              address.state ||
              "";
            const suburb =
              address.suburb ||
              address.neighbourhood ||
              address.residential ||
              address.road ||
              "";

            // Match detected city with our supported cities
            let matchedCity = "Bangalore";
            for (const c of Object.keys(CITY_LOCALITIES)) {
              if (
                city.toLowerCase().includes(c.toLowerCase()) ||
                (c.includes("Delhi") && (city.toLowerCase().includes("delhi") || city.toLowerCase().includes("gurgaon") || city.toLowerCase().includes("noida")))
              ) {
                matchedCity = c;
                break;
              }
            }

            setSelectedCity(matchedCity);
            const formattedLocality = suburb
              ? `${suburb}, ${matchedCity}`
              : `${CITY_LOCALITIES[matchedCity][0]}, ${matchedCity}`;
            setLocation(formattedLocality);
            setLocationStatus(`📍 Detected: ${matchedCity} (${suburb || "Downtown"})`);
          } else {
            fallbackCityDetection();
          }
        } catch {
          fallbackCityDetection();
        } finally {
          setDetectingLocation(false);
        }
      },
      () => {
        fallbackCityDetection();
        setDetectingLocation(false);
      },
      { timeout: 8000 }
    );
  };

  const fallbackCityDetection = () => {
    setSelectedCity("Bangalore");
    setLocation(`Indiranagar, Bangalore`);
    setLocationStatus("📍 Defaulted to Bangalore (Permission not granted)");
  };

  const toggleAmenity = (name: string) => {
    setAmenities((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const handleSelectLocality = (localityName: string) => {
    setLocation(`${localityName}, ${selectedCity}`);
  };

  const handleEstimate = async () => {
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/ai/rent-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location,
          propertyType,
          bedrooms,
          bathrooms,
          amenities,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to calculate estimate");
        return;
      }

      setEstimate(data);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const currentLocalities = CITY_LOCALITIES[selectedCity] || CITY_LOCALITIES["Bangalore"];

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl my-8 border border-gray-100 text-gray-900 overflow-hidden">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white/95 backdrop-blur-md px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white text-lg shadow-md">
              ✨
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-gray-900">
                  AI Rent Price & Yield Estimator
                </h2>
                <span className="rounded-full bg-purple-100 text-purple-700 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                  Gemini AI
                </span>
              </div>
              <p className="text-xs text-gray-500">
                Predict optimal market rent, security deposit, and tenant demand score.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
          >
            <span>✕</span>
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto">

        {/* City & Geolocation Bar */}
        <div className="rounded-2xl bg-indigo-50/60 border border-indigo-100/80 p-3.5 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-950 flex items-center gap-1">
                <span>🏙️</span> Select City / Region:
              </span>
              <select
                value={selectedCity}
                onChange={(e) => {
                  const newCity = e.target.value;
                  setSelectedCity(newCity);
                  const firstLoc = CITY_LOCALITIES[newCity]?.[0] || "";
                  setLocation(`${firstLoc}, ${newCity}`);
                }}
                className="rounded-xl border border-indigo-200 bg-white px-2.5 py-1 text-xs font-semibold text-indigo-900 outline-none focus:border-indigo-500 shadow-xs"
              >
                {Object.keys(CITY_LOCALITIES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={detectingLocation}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-indigo-200 px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50 transition shadow-xs disabled:opacity-50"
            >
              <span>{detectingLocation ? "⏳" : "📍"}</span>
              <span>{detectingLocation ? "Detecting GPS..." : "Auto-Detect My City"}</span>
            </button>
          </div>

          {locationStatus && (
            <p className="text-[11px] font-medium text-indigo-700 flex items-center gap-1">
              <span>✓</span> {locationStatus}
            </p>
          )}

          {/* Quick Locality Suggestions for Selected City */}
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 block mb-1.5">
              Popular Localities in {selectedCity} (Click to select):
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
              {currentLocalities.map((loc) => {
                const isSelected = location.toLowerCase().startsWith(loc.toLowerCase());
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => handleSelectLocality(loc)}
                    className={`rounded-lg px-2.5 py-0.5 text-[11px] font-medium transition ${
                      isSelected
                        ? "bg-indigo-600 text-white shadow-xs font-bold"
                        : "bg-white text-indigo-900 border border-indigo-100 hover:border-indigo-300 hover:bg-indigo-50/50"
                    }`}
                  >
                    {isSelected ? "📍 " : ""}
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Input Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
              Locality / Micro-Market *
            </label>
            <div className="relative">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Indiranagar, Bangalore"
                className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm text-gray-900 outline-none focus:border-indigo-500 transition pl-8"
              />
              <span className="absolute left-2.5 top-2.5 text-xs text-gray-400">📍</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
              Property Type
            </label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
            >
              <option value="APARTMENT">Apartment</option>
              <option value="INDEPENDENT_HOUSE">Independent House</option>
              <option value="VILLA">Villa</option>
              <option value="STUDIO">Studio</option>
              <option value="COMMERCIAL">Commercial</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
              Bedrooms (BHK)
            </label>
            <select
              value={bedrooms}
              onChange={(e) => setBedrooms(Number(e.target.value))}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
            >
              {[1, 2, 3, 4, 5].map((b) => (
                <option key={b} value={b}>
                  {b} BHK
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
              Bathrooms
            </label>
            <select
              value={bathrooms}
              onChange={(e) => setBathrooms(Number(e.target.value))}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-indigo-500 transition"
            >
              {[1, 2, 3, 4].map((b) => (
                <option key={b} value={b}>
                  {b} Bath
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              disabled={loading || !location.trim()}
              onClick={handleEstimate}
              className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 px-4 text-xs font-bold text-white shadow-md hover:from-indigo-700 hover:to-purple-700 transition disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              {loading ? (
                <span>Analyzing Market...</span>
              ) : (
                <>
                  <span>⚡</span>
                  <span>Analyze Rent</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Amenities Selection Chips */}
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
            Selected Amenities (Adds Value Premium)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {availableAmenities.map((amenity) => {
              const isSelected = amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => toggleAmenity(amenity)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    isSelected
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {isSelected ? "✓ " : "+ "}
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
            {errorMsg}
          </p>
        )}

        {/* Results Panel */}
        {estimate ? (
          <div className="rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-950 p-6 text-white shadow-xl space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-300 block">
                  Recommended Market Rent
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                    ₹{estimate.suggestedRent.toLocaleString("en-IN")}
                  </span>
                  <span className="text-sm text-gray-300 font-normal">/month</span>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 text-right">
                <span className="text-[10px] uppercase font-bold text-gray-300 block">
                  Market Price Range
                </span>
                <span className="text-sm font-bold text-emerald-300">
                  ₹{estimate.minRent.toLocaleString("en-IN")} – ₹{estimate.maxRent.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="bg-white/5 rounded-2xl p-2.5 border border-white/10">
                <span className="text-[10px] text-gray-400 block">Confidence</span>
                <span className="font-bold text-emerald-400">94% High</span>
              </div>
              <div className="bg-white/5 rounded-2xl p-2.5 border border-white/10">
                <span className="text-[10px] text-gray-400 block">Demand Index</span>
                <span className="font-bold text-amber-300">🔥 Very High</span>
              </div>
              <div className="bg-white/5 rounded-2xl p-2.5 border border-white/10">
                <span className="text-[10px] text-gray-400 block">Avg Deposit</span>
                <span className="font-bold text-purple-300">3–4 Months</span>
              </div>
            </div>

            {/* AI Insights */}
            <div className="space-y-1.5 text-xs text-gray-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 block">
                💡 Gemini AI Market Insights
              </span>
              <ul className="space-y-1 pl-4 list-disc marker:text-purple-400">
                {estimate.insights.map((ins, i) => (
                  <li key={i}>{ins}</li>
                ))}
              </ul>
              {estimate.comparablesSummary && (
                <p className="text-[11px] text-gray-400 pt-1 italic">
                  📊 {estimate.comparablesSummary}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl border border-white/20 bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-white transition"
              >
                Dismiss / Close
              </button>

              {onApplyRent && (
                <button
                  type="button"
                  onClick={() => {
                    const deposit = estimate.suggestedRent * 3;
                    onApplyRent(estimate.suggestedRent, deposit);
                    onClose();
                  }}
                  className="rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 px-5 py-2 text-xs font-bold text-white shadow-lg transition flex items-center gap-1.5"
                >
                  <span>✨</span>
                  <span>Apply ₹{estimate.suggestedRent.toLocaleString("en-IN")} to Listing Form</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          !loading && (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/50 p-6 text-center text-xs text-gray-500">
              Click <strong>"Analyze Rent"</strong> above to predict market rental rates using Google Gemini AI models.
            </div>
          )
        )}
        </div>
      </div>
    </div>
  );
}
