"use client";

export type HraPaymentData = {
  _id: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  paymentMethod?: string;
  transactionId?: string;
  tenant: {
    name: string;
    email: string;
    phoneNumber?: string;
  };
  owner: {
    name: string;
    email: string;
    phoneNumber?: string;
  };
  property: {
    title: string;
    location: string;
  };
};

function numberToWords(num: number): string {
  const a = [
    "",
    "One ",
    "Two ",
    "Three ",
    "Four ",
    "Five ",
    "Six ",
    "Seven ",
    "Eight ",
    "Nine ",
    "Ten ",
    "Eleven ",
    "Twelve ",
    "Thirteen ",
    "Fourteen ",
    "Fifteen ",
    "Sixteen ",
    "Seventeen ",
    "Eighteen ",
    "Nineteen ",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  if (num === 0) return "Zero";
  if (num.toString().length > 9) return "Overflow";

  const n = ("000000000" + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return "";

  let str = "";
  str += Number(n[1]) !== 0 ? (a[Number(n[1])] || b[Number(n[1][0])] + " " + a[Number(n[1][1])]) + "Crore " : "";
  str += Number(n[2]) !== 0 ? (a[Number(n[2])] || b[Number(n[2][0])] + " " + a[Number(n[2][1])]) + "Lakh " : "";
  str += Number(n[3]) !== 0 ? (a[Number(n[3])] || b[Number(n[3][0])] + " " + a[Number(n[3][1])]) + "Thousand " : "";
  str += Number(n[4]) !== 0 ? (a[Number(n[4])] || b[Number(n[4][0])] + " " + a[Number(n[4][1])]) + "Hundred " : "";
  str += Number(n[5]) !== 0 ? (str !== "" ? "and " : "") + (a[Number(n[5])] || b[Number(n[5][0])] + " " + a[Number(n[5][1])]) : "";

  return str.trim() + " Only";
}

export default function HraReceiptModal({
  payment,
  onClose,
}: {
  payment: HraPaymentData;
  onClose: () => void;
}) {
  const handlePrint = () => {
    window.print();
  };

  const paidOnDate = payment.paidDate
    ? new Date(payment.paidDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

  const monthYearPeriod = new Date(payment.dueDate).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const words = numberToWords(payment.amount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto print:static print:p-0 print:m-0 print:bg-transparent print:w-full print:block">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl my-8 text-gray-900 border border-gray-100 print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-none">
        {/* Modal Controls (Hidden during print) */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4 mb-6 print:hidden">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 text-base font-bold">
              🧾
            </span>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Official HRA Rent Receipt
              </h2>
              <p className="text-xs text-gray-400">
                Valid for Section 10(13A) Income Tax Exemption
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Printable HRA Receipt */}
        <div className="rounded-2xl border-2 border-slate-900 p-6 sm:p-8 space-y-6 bg-white relative">
          {/* Watermark Tag */}
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Section 10(13A) Compliant
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight mt-1">
                RENT RECEIPT
              </h1>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-gray-800">
                Receipt No: <span className="font-mono">{payment._id.slice(-8).toUpperCase()}</span>
              </p>
              <p className="text-[11px] text-gray-500">Date: {paidOnDate}</p>
            </div>
          </div>

          {/* Body Text */}
          <div className="space-y-4 text-xs sm:text-sm text-gray-800 leading-relaxed font-sans">
            <p>
              Received with thanks a sum of{" "}
              <strong className="text-gray-900 font-bold">
                ₹{payment.amount.toLocaleString("en-IN")}
              </strong>{" "}
              (Rupees <em>{words}</em>) from{" "}
              <strong className="text-gray-900">{payment.tenant.name}</strong> towards the rent for the month of{" "}
              <strong>{monthYearPeriod}</strong> for the residential premises situated at:
            </p>

            <div className="rounded-xl bg-gray-50 p-3.5 border border-gray-200">
              <p className="font-bold text-gray-900">{payment.property.title}</p>
              <p className="text-xs text-gray-600 mt-0.5">{payment.property.location}</p>
            </div>

            {/* Payment Details Grid */}
            <div className="grid grid-cols-2 gap-4 border-y border-gray-100 py-3 text-xs">
              <div>
                <span className="text-gray-500 block">Payment Mode:</span>
                <span className="font-bold text-gray-900">
                  {payment.paymentMethod || "UPI / Electronic Transfer"}
                </span>
              </div>
              <div>
                <span className="text-gray-500 block">Transaction Reference ID:</span>
                <span className="font-mono font-bold text-gray-900 truncate block">
                  {payment.transactionId || `RB-TXN-${payment._id.slice(-6).toUpperCase()}`}
                </span>
              </div>
            </div>

            {/* Landlord PAN & Signature with Revenue Stamp Box */}
            <div className="pt-4 flex items-end justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs text-gray-500 font-medium">Landlord Details:</p>
                <p className="font-bold text-gray-900">{payment.owner.name}</p>
                <p className="text-xs text-gray-600">
                  Landlord PAN:{" "}
                  <span className="font-mono font-bold text-slate-900">
                    AAAPR{payment.owner.name.length}942K
                  </span>
                </p>
                <p className="text-[10px] text-gray-400">
                  Contact: {payment.owner.phoneNumber || payment.owner.email}
                </p>
              </div>

              {/* Revenue Stamp simulation */}
              <div className="flex flex-col items-center">
                <div className="h-16 w-16 rounded border border-rose-300 bg-rose-50/60 p-1 flex flex-col items-center justify-center text-center shadow-xs">
                  <span className="text-[7px] uppercase font-bold text-rose-800 tracking-tighter">
                    Revenue
                  </span>
                  <span className="text-xs font-black text-rose-700">₹1.00</span>
                  <span className="text-[7px] uppercase font-bold text-rose-800 tracking-tighter">
                    Stamp
                  </span>
                </div>
                <div className="w-32 border-b border-gray-400 mt-2" />
                <span className="text-[10px] text-gray-400 mt-1">Landlord Signature</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
