"use client";

import { useEffect, useState, useCallback } from "react";
import ItrTaxReportModal from "@/components/ItrTaxReportModal";

const EXPENSE_CATEGORIES = [
  { value: "SOCIETY_DUES", label: "🏢 Society Maintenance Dues", color: "bg-indigo-500" },
  { value: "REPAIRS", label: "🔧 Plumbing & Electrical Repairs", color: "bg-amber-500" },
  { value: "PROPERTY_TAX", label: "🏛️ Municipal / Property Tax", color: "bg-rose-500" },
  { value: "PAINTING", label: "🎨 Painting & Deep Cleaning", color: "bg-purple-500" },
  { value: "INSURANCE", label: "🛡️ Property Insurance", color: "bg-blue-500" },
  { value: "MAINTENANCE", label: "🧹 General Maintenance", color: "bg-teal-500" },
  { value: "LEGAL_FEES", label: "⚖️ Legal & Agreement Stamp Duty", color: "bg-slate-500" },
  { value: "OTHER", label: "📦 Miscellaneous", color: "bg-gray-500" },
];

export default function OwnerExpensesPage() {
  const [financialYear, setFinancialYear] = useState("2026-27");
  const [selectedProperty, setSelectedProperty] = useState("");
  const [properties, setProperties] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [taxSummary, setTaxSummary] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showLogModal, setShowLogModal] = useState(false);
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Form State
  const [form, setForm] = useState({
    propertyId: "",
    category: "SOCIETY_DUES",
    title: "",
    amount: "",
    expenseDate: new Date().toISOString().split("T")[0],
    paidVia: "UPI",
    description: "",
    receiptUrl: "",
    isTaxDeductible: true,
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams({
        financialYear,
        ...(selectedProperty ? { propertyId: selectedProperty } : {}),
      });

      const [expRes, taxRes, propRes] = await Promise.all([
        fetch(`/api/expenses?${queryParams.toString()}`),
        fetch(`/api/expenses/tax-summary?${queryParams.toString()}`),
        fetch("/api/properties"),
      ]);

      if (expRes.ok) {
        const data = await expRes.json();
        setExpenses(data.expenses || []);
      }
      if (taxRes.ok) {
        const data = await taxRes.json();
        setTaxSummary(data);
      }
      if (propRes.ok) {
        const data = await propRes.json();
        setProperties(data.properties || []);
      }
    } catch (err) {
      console.error("Failed to load expense data:", err);
    } finally {
      setLoading(false);
    }
  }, [financialYear, selectedProperty]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.propertyId || !form.title || !form.amount) {
      setFormError("Please fill in property, title, and amount.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Failed to log expense");
        return;
      }

      setShowLogModal(false);
      setForm({
        propertyId: properties[0]?._id || "",
        category: "SOCIETY_DUES",
        title: "",
        amount: "",
        expenseDate: new Date().toISOString().split("T")[0],
        paidVia: "UPI",
        description: "",
        receiptUrl: "",
        isTaxDeductible: true,
      });
      fetchData();
    } catch {
      setFormError("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm("Are you sure you want to delete this expense record?")) return;
    try {
      const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const financials = taxSummary?.financials || {
    totalRentCollected: 0,
    totalExpenses: 0,
    netOperatingIncome: 0,
    grossYieldPercent: 0,
    netYieldPercent: 0,
    categoryTotals: {},
  };

  return (
    <>
      <div className={`space-y-6 ${showTaxModal ? "print:hidden" : ""}`}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Landlord Expense & Net Yield Tracker
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Track property operating costs, real ROI yield %, and statutory Section 24 ITR tax deductions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {taxSummary && (
              <button
                type="button"
                onClick={() => setShowTaxModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 px-4 py-2.5 text-xs font-bold text-indigo-700 transition"
              >
                <span>📑</span>
                <span>ITR Schedule HP Tax Report</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (properties.length > 0) {
                  setForm((f) => ({ ...f, propertyId: properties[0]._id }));
                }
                setShowLogModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 transition"
            >
              <span>➕</span>
              <span>Log Expense</span>
            </button>
          </div>
        </div>

        {/* Filter Controls (Financial Year & Property) */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Financial Year:
            </span>
            {["2026-27", "2025-26", "2024-25"].map((fy) => (
              <button
                key={fy}
                onClick={() => setFinancialYear(fy)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  financialYear === fy
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                FY {fy}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">Filter Property:</span>
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 outline-none focus:border-indigo-500"
            >
              <option value="">All Managed Properties ({properties.length})</option>
              {properties.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.location})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Top Financial KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Total Rent Collected
              </span>
              <span className="text-xl">💰</span>
            </div>
            <p className="mt-2 text-2xl font-black text-emerald-950">
              ₹{financials.totalRentCollected.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-[11px] text-emerald-700">Gross Income (Paid Invoices)</p>
          </div>

          <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-800 uppercase tracking-wider">
                Total Operating Costs
              </span>
              <span className="text-xl">🧾</span>
            </div>
            <p className="mt-2 text-2xl font-black text-rose-950">
              ₹{financials.totalExpenses.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-[11px] text-rose-700">{expenses.length} Logged Expenses</p>
          </div>

          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-800 uppercase tracking-wider">
                Net Cash Flow (NOI)
              </span>
              <span className="text-xl">📈</span>
            </div>
            <p className="mt-2 text-2xl font-black text-indigo-950">
              ₹{financials.netOperatingIncome.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-[11px] text-indigo-700">Gross Rent - Expenses</p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                Real Net Yield %
              </span>
              <span className="text-xl">🎯</span>
            </div>
            <p className="mt-2 text-2xl font-black text-amber-950">
              {financials.netYieldPercent}%
            </p>
            <p className="mt-1 text-[11px] text-amber-800">
              Gross Yield: {financials.grossYieldPercent}%
            </p>
          </div>
        </div>

        {/* Category Breakdown Progress Bar */}
        {financials.totalExpenses > 0 && (
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Operating Expense Distribution
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {EXPENSE_CATEGORIES.map((cat) => {
                const amount = financials.categoryTotals[cat.value] || 0;
                if (amount === 0) return null;
                const pct = Math.round((amount / financials.totalExpenses) * 100);
                return (
                  <div key={cat.value} className="bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <span className="text-[11px] font-semibold text-gray-600 block truncate">
                      {cat.label}
                    </span>
                    <span className="text-sm font-bold text-gray-900 block mt-0.5">
                      ₹{amount.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[10px] text-gray-400 font-semibold">{pct}% of total</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Expenses Table */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">
              Expense Log ({expenses.length})
            </h3>
            <span className="text-xs text-gray-400 font-semibold">
              FY {financialYear}
            </span>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <p className="text-2xl mb-2">🧾</p>
              <p className="text-sm font-semibold text-gray-700">No expenses recorded for FY {financialYear}</p>
              <p className="text-xs text-gray-400 mt-1">
                Log society dues, maintenance bills, and property taxes to track ROI and generate ITR deduction sheets.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 font-bold uppercase tracking-wider text-[10px] border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3">Expense Title & Property</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Payment Mode</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {expenses.map((exp) => (
                    <tr key={exp._id} className="hover:bg-gray-50/70 transition">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{exp.title}</p>
                        <p className="text-[11px] text-gray-500">{exp.property?.title}</p>
                        {exp.description && (
                          <p className="text-[10px] text-gray-400 mt-0.5 truncate max-w-xs">
                            {exp.description}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-full bg-indigo-50 border border-indigo-100 text-indigo-800 px-2.5 py-1 text-[10px] font-bold">
                          {exp.category.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">
                        {new Date(exp.expenseDate).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-6 py-4 font-mono font-black text-sm text-gray-900">
                        ₹{exp.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-semibold">
                        {exp.paidVia}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {exp.receiptUrl && (
                          <a
                            href={exp.receiptUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg bg-gray-100 hover:bg-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-700 inline-block"
                          >
                            📎 Receipt
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(exp._id)}
                          className="rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 px-2.5 py-1 text-[11px] font-semibold transition"
                        >
                          ✕ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Log Expense Modal */}
        {showLogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-lg rounded-3xl bg-white shadow-2xl my-8 border border-gray-100 text-gray-900 overflow-hidden">
              <div className="flex items-center justify-between border-b border-gray-100 bg-white/95 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white text-lg shadow-md">
                    ➕
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Log Property Expense</h2>
                    <p className="text-xs text-gray-500">Record maintenance, repairs, or municipal tax.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleLogExpense} className="p-6 space-y-4 text-xs">
                {formError && (
                  <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600 border border-red-100">
                    {formError}
                  </p>
                )}

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                    Select Property *
                  </label>
                  <select
                    value={form.propertyId}
                    onChange={(e) => setForm({ ...form, propertyId: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                  >
                    <option value="">-- Choose Property --</option>
                    {properties.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.title} ({p.location})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    >
                      {EXPENSE_CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                      Amount (₹) *
                    </label>
                    <input
                      type="number"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      placeholder="e.g. 4500"
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 font-bold outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                    Expense Title *
                  </label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Q2 Society Maintenance or Geyser coil fix"
                    className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                      Expense Date
                    </label>
                    <input
                      type="date"
                      value={form.expenseDate}
                      onChange={(e) => setForm({ ...form, expenseDate: e.target.value })}
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                      Payment Mode
                    </label>
                    <select
                      value={form.paidVia}
                      onChange={(e) => setForm({ ...form, paidVia: e.target.value as any })}
                      className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                    >
                      <option value="UPI">UPI / GPay / PhonePe</option>
                      <option value="NET_BANKING">Net Banking / IMPS</option>
                      <option value="CREDIT_CARD">Credit Card</option>
                      <option value="CHEQUE">Cheque</option>
                      <option value="CASH">Cash</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                    Receipt URL / Attachment (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.receiptUrl}
                    onChange={(e) => setForm({ ...form, receiptUrl: e.target.value })}
                    placeholder="https://example.com/receipt.pdf"
                    className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase text-gray-500 mb-1">
                    Notes / Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Vendor details, warranty info, etc."
                    className="w-full rounded-xl border border-gray-200 bg-white p-2.5 text-xs text-gray-900 outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex gap-3 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowLogModal(false)}
                    className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 shadow-sm disabled:opacity-50"
                  >
                    {submitting ? "Saving..." : "Save Expense Record"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ITR Tax Report Modal */}
      {showTaxModal && taxSummary && (
        <ItrTaxReportModal
          data={taxSummary}
          onClose={() => setShowTaxModal(false)}
        />
      )}
    </>
  );
}
