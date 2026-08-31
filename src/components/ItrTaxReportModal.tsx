"use client";

export type ItrTaxReportModalProps = {
  data: {
    financialYear: string;
    owner: {
      name: string;
      email: string;
      phoneNumber?: string;
      panNumber?: string;
    };
    propertiesCount: number;
    financials: {
      totalRentCollected: number;
      totalExpenses: number;
      netOperatingIncome: number;
      estimatedPortfolioValuation: number;
      grossYieldPercent: number;
      netYieldPercent: number;
      categoryTotals: Record<string, number>;
    };
    itrScheduleHp: {
      financialYear: string;
      assessmentYear: string;
      grossAnnualValue: number;
      municipalTaxesPaid: number;
      netAnnualValue: number;
      standardDeductionSec24a: number;
      interestOnLoanSec24b: number;
      netTaxableIncomeHouseProperty: number;
      estimatedTaxSaved: number;
    };
  };
  onClose: () => void;
};

export default function ItrTaxReportModal({
  data,
  onClose,
}: ItrTaxReportModalProps) {
  const { owner, financials, itrScheduleHp } = data;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white shadow-2xl my-8 border border-gray-100 text-gray-900 overflow-hidden">
        {/* Sticky Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-100 bg-white/95 backdrop-blur-md px-6 py-4 print:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white text-lg shadow-md">
              📑
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                ITR Schedule HP Tax Computation (Section 24)
              </h2>
              <p className="text-xs text-gray-500">
                Financial Year {itrScheduleHp.financialYear} • Assessment Year {itrScheduleHp.assessmentYear}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 px-3.5 py-1.5 text-xs font-bold text-gray-700 transition"
            >
              <span>🖨️</span>
              <span>Print Statement</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition"
            >
              <span>✕</span>
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Printable Tax Sheet */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto print:p-0">
          {/* Header Banner */}
          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-300">
                  Income Tax Computation Sheet • Schedule HP
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
                  Income From House Property
                </h1>
                <p className="text-xs text-gray-300 mt-0.5">
                  Prepared under Section 22 to 24 of the Income Tax Act, 1961
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase text-gray-400 block font-semibold">Assessment Year</span>
                <span className="text-base font-extrabold text-emerald-400">
                  AY {itrScheduleHp.assessmentYear}
                </span>
                <span className="text-[11px] text-gray-300 block">FY {itrScheduleHp.financialYear}</span>
              </div>
            </div>

            {/* Landlord Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <span className="text-[10px] font-bold uppercase text-indigo-300 block">Assessee (Landlord)</span>
                <p className="font-bold text-white mt-0.5">{owner.name}</p>
                <p className="text-gray-300 text-[11px]">{owner.email}</p>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/10">
                <span className="text-[10px] font-bold uppercase text-indigo-300 block">Permanent Account Number (PAN)</span>
                <p className="font-bold text-white mt-0.5 tracking-wider font-mono">
                  {owner.panNumber || "PAN on file"}
                </p>
                <p className="text-gray-300 text-[11px]">{data.propertiesCount} Managed Properties</p>
              </div>
            </div>
          </div>

          {/* Schedule HP Computation Table */}
          <div className="rounded-2xl border border-gray-200 overflow-hidden bg-white shadow-xs">
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Statutory Schedule HP Tax Computation
              </h3>
            </div>

            <div className="divide-y divide-gray-100 text-xs">
              <div className="flex items-center justify-between p-3.5 hover:bg-gray-50/50">
                <div>
                  <p className="font-bold text-gray-900">1. Gross Annual Value (GAV)</p>
                  <p className="text-[11px] text-gray-500">Actual gross rental income received during the year</p>
                </div>
                <span className="font-mono font-bold text-sm text-gray-900">
                  ₹{itrScheduleHp.grossAnnualValue.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between p-3.5 hover:bg-gray-50/50">
                <div>
                  <p className="font-bold text-gray-900">2. Less: Municipal Taxes Paid</p>
                  <p className="text-[11px] text-gray-500">Local property taxes (BBMP / BMC / Municipality) paid by owner</p>
                </div>
                <span className="font-mono font-bold text-sm text-rose-600">
                  -₹{itrScheduleHp.municipalTaxesPaid.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-50 font-semibold">
                <div>
                  <p className="font-bold text-indigo-950">3. Net Annual Value (NAV)</p>
                  <p className="text-[11px] text-gray-500">(1) Gross Annual Value - (2) Municipal Taxes</p>
                </div>
                <span className="font-mono font-extrabold text-sm text-indigo-950">
                  ₹{itrScheduleHp.netAnnualValue.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between p-3.5 hover:bg-gray-50/50">
                <div>
                  <p className="font-bold text-emerald-800">4. Less: 30% Standard Deduction u/s 24(a)</p>
                  <p className="text-[11px] text-gray-500">Flat statutory allowance for repairs, maintenance & wear (30% of NAV)</p>
                </div>
                <span className="font-mono font-bold text-sm text-emerald-700">
                  -₹{itrScheduleHp.standardDeductionSec24a.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 border-t-2 border-emerald-300">
                <div>
                  <p className="font-extrabold text-sm text-emerald-950">
                    5. Net Taxable Income from House Property
                  </p>
                  <p className="text-[11px] text-emerald-800">
                    Net amount to declare under Head &quot;House Property&quot; in ITR-1 / ITR-2
                  </p>
                </div>
                <span className="font-mono font-black text-lg text-emerald-900">
                  ₹{itrScheduleHp.netTaxableIncomeHouseProperty.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Tax Savings & Yield Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3.5">
              <span className="text-[10px] font-bold text-emerald-800 uppercase block">Tax Saved via Sec 24(a)</span>
              <span className="text-base font-black text-emerald-700 mt-1 block">
                ₹{itrScheduleHp.estimatedTaxSaved.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-emerald-600">Assuming 30% slab rate</span>
            </div>

            <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-3.5">
              <span className="text-[10px] font-bold text-indigo-800 uppercase block">Net Operating Income</span>
              <span className="text-base font-black text-indigo-900 mt-1 block">
                ₹{financials.netOperatingIncome.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-indigo-600">Rent Collected - Expenses</span>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-100 p-3.5">
              <span className="text-[10px] font-bold text-amber-900 uppercase block">True Net Rental Yield</span>
              <span className="text-base font-black text-amber-800 mt-1 block">
                {financials.netYieldPercent}%
              </span>
              <span className="text-[10px] text-amber-700">Real ROI after expenses</span>
            </div>
          </div>

          {/* Statutory Note */}
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-[11px] text-gray-500 space-y-1">
            <p className="font-bold text-gray-700">📌 Income Tax Disclaimer & Guidelines:</p>
            <p>
              Under Section 24(a) of the Income Tax Act 1961, a standard deduction of 30% on Net Annual Value (NAV) is allowed irrespective of the actual expenditure incurred on insurance, repairs, ground rent, or maintenance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
