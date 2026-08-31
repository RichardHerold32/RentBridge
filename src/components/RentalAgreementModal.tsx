"use client";

export type AgreementData = {
  leaseId: string;
  property: {
    title: string;
    location: string;
    bedrooms?: number;
    bathrooms?: number;
    propertyType?: string;
  };
  owner: {
    name: string;
    email: string;
    phoneNumber?: string;
  };
  tenant: {
    name: string;
    email: string;
    phoneNumber?: string;
  };
  monthlyRent: number;
  securityDeposit: number;
  rentDueDay: number;
  startDate: string;
  endDate: string;
};

export default function RentalAgreementModal({
  data,
  onClose,
}: {
  data: AgreementData;
  onClose: () => void;
}) {
  const handlePrint = () => {
    window.print();
  };

  const formattedStart = new Date(data.startDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const formattedEnd = new Date(data.endDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto print:static print:p-0 print:m-0 print:bg-transparent print:w-full print:block">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white p-6 sm:p-10 shadow-2xl my-8 text-gray-900 border border-gray-100 print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none">
        {/* Modal Controls (Hidden when printing) */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6 print:hidden">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 text-base font-bold">
              📜
            </span>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                11-Month Residential Rental Agreement
              </h2>
              <p className="text-xs text-gray-400">
                Standard legal tenancy agreement for residential property in India
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 transition"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print / Save as PDF
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="space-y-6 text-xs sm:text-sm text-gray-800 leading-relaxed font-serif">
          {/* Header Banner */}
          <div className="text-center border-b-2 border-slate-900 pb-4">
            <p className="text-[10px] uppercase font-sans tracking-widest text-gray-500 font-bold">
              Standard Residential Tenancy Agreement
            </p>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight mt-1">
              RENTAL AGREEMENT
            </h1>
            <p className="text-xs text-gray-600 mt-1 font-sans">
              (For an Eleven-Month Residential Tenancy in the State of Karnataka, India)
            </p>
          </div>

          {/* Intro Statement */}
          <p>
            This <strong>RENTAL AGREEMENT</strong> is made and executed on this{" "}
            <strong>{formattedStart}</strong>, by and between:
          </p>

          {/* Parties Section */}
          <div className="rounded-xl bg-gray-50 p-4 border border-gray-200 font-sans space-y-3">
            <div>
              <p className="text-xs uppercase font-bold text-indigo-700 tracking-wider">
                1. LESSOR (LANDLORD / PROPERTY OWNER):
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {data.owner.name}
              </p>
              <p className="text-xs text-gray-600">
                Email: {data.owner.email} | Contact: {data.owner.phoneNumber || "+91 (Contact on file)"}
              </p>
              <p className="text-xs text-gray-500 italic mt-0.5">
                (Hereinafter called the <strong>“LESSOR”</strong> which expression shall mean and include his/her legal heirs, successors, and assigns of the ONE PART)
              </p>
            </div>

            <div className="border-t border-gray-200 pt-3">
              <p className="text-xs uppercase font-bold text-indigo-700 tracking-wider">
                2. LESSEE (TENANT):
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                {data.tenant.name}
              </p>
              <p className="text-xs text-gray-600">
                Email: {data.tenant.email} | Contact: {data.tenant.phoneNumber || "+91 (Contact on file)"}
              </p>
              <p className="text-xs text-gray-500 italic mt-0.5">
                (Hereinafter called the <strong>“LESSEE”</strong> which expression shall mean and include his/her legal representatives of the OTHER PART)
              </p>
            </div>
          </div>

          {/* Property Schedule */}
          <div>
            <h3 className="font-bold text-sm text-gray-900 border-b border-gray-200 pb-1 font-sans">
              SCHEDULE OF THE DEMISED PREMISES
            </h3>
            <p className="mt-2">
              All that residential unit designated as <strong>{data.property.title}</strong>, situated at{" "}
              <strong>{data.property.location}</strong>, comprising {data.property.bedrooms || 2} Bedrooms, {data.property.bathrooms || 2} Bathrooms, Hall, Kitchen, and standard sanitary and electrical fixtures.
            </p>
          </div>

          {/* Terms & Conditions */}
          <div className="space-y-3">
            <h3 className="font-bold text-sm text-gray-900 border-b border-gray-200 pb-1 font-sans">
              TERMS AND CONDITIONS OF TENANCY
            </h3>

            <ol className="list-decimal pl-5 space-y-2.5">
              <li>
                <strong>Tenancy Period:</strong> The tenancy shall be for an initial period of <strong>11 (Eleven) Months</strong> commencing from <strong>{formattedStart}</strong> and expiring on <strong>{formattedEnd}</strong>, renewable upon mutual consent of both parties.
              </li>
              <li>
                <strong>Monthly Rent:</strong> The Lessee agrees to pay a monthly rent of <strong>₹{data.monthlyRent.toLocaleString("en-IN")} (Rupees {data.monthlyRent.toLocaleString("en-IN")} only)</strong>, payable on or before the <strong>{data.rentDueDay}th</strong> day of each English calendar month via electronic transfer / UPI.
              </li>
              <li>
                <strong>Interest-Free Refundable Security Deposit:</strong> The Lessee has paid an interest-free refundable security deposit of <strong>₹{data.securityDeposit.toLocaleString("en-IN")}</strong> to the Lessor. The said deposit shall be refunded to the Lessee at the time of vacating the premises after adjusting any pending rent or damages.
              </li>
              <li>
                <strong>Electricity & Utility Dues:</strong> The Lessee shall regularly pay the monthly electricity, water, and internet bills directly according to meter readings during the subsistence of this agreement.
              </li>
              <li>
                <strong>Use of Premises:</strong> The premises shall be strictly used for <strong>peaceful residential purposes only</strong> and shall not be sublet, assigned, or parted with possession to any third party.
              </li>
              <li>
                <strong>Lock-In & Notice Period:</strong> Both parties agree to a lock-in period of 3 months. Thereafter, either party may terminate this tenancy by giving <strong>1 (One) Month’s written notice</strong> to the other party.
              </li>
              <li>
                <strong>Escalation Clause:</strong> In the event of renewal of this agreement after 11 months, the monthly rent shall be escalated by <strong>5% (Five Percent)</strong> over the prevailing rent.
              </li>
            </ol>
          </div>

          {/* Signatures */}
          <div className="pt-8 border-t border-gray-200 grid grid-cols-2 gap-8 font-sans">
            <div className="space-y-8">
              <div>
                <p className="text-xs font-bold uppercase text-gray-500">
                  Signed by the LESSOR (Landlord):
                </p>
                <div className="h-16 border-b border-dashed border-gray-400 mt-2" />
                <p className="mt-1 font-semibold text-xs text-gray-800">{data.owner.name}</p>
                <p className="text-[10px] text-gray-400">Date: {formattedStart}</p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-gray-500">Witness 1:</p>
                <div className="h-10 border-b border-dashed border-gray-300 mt-1" />
                <p className="text-[10px] text-gray-400 mt-0.5">Name & Address:</p>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <p className="text-xs font-bold uppercase text-gray-500">
                  Signed by the LESSEE (Tenant):
                </p>
                <div className="h-16 border-b border-dashed border-gray-400 mt-2" />
                <p className="mt-1 font-semibold text-xs text-gray-800">{data.tenant.name}</p>
                <p className="text-[10px] text-gray-400">Date: {formattedStart}</p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase text-gray-500">Witness 2:</p>
                <div className="h-10 border-b border-dashed border-gray-300 mt-1" />
                <p className="text-[10px] text-gray-400 mt-0.5">Name & Address:</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
