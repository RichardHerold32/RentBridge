import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Expense from "@/models/Expense";
import Payment from "@/models/Payment";
import Property from "@/models/Property";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const authUser = await getCurrentUser();
    if (!authUser || authUser.role !== "OWNER") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const financialYear = searchParams.get("financialYear") || "2026-27";
    const propertyId = searchParams.get("propertyId");

    // Fetch user details for PAN & Name
    const owner = await User.findById(authUser.userId).select("name email phoneNumber panNumber");

    // Get owner's properties
    const propertyFilter: any = { owner: authUser.userId };
    if (propertyId) propertyFilter._id = propertyId;
    const properties = await Property.find(propertyFilter);
    const propertyIds = properties.map((p) => p._id);

    // Fetch all PAID payments
    const payments = await Payment.find({
      property: { $in: propertyIds },
      status: "PAID",
    }).populate("property", "title location rent");

    // Fetch all expenses for this financial year
    const expenseQuery: any = {
      owner: authUser.userId,
      property: { $in: propertyIds },
      financialYear,
    };
    const expenses = await Expense.find(expenseQuery).populate("property", "title location");

    // Aggregate Rent Received
    const totalRentCollected = payments.reduce((acc, p) => acc + (p.amount || 0), 0);

    // Aggregate Expenses by Category
    const categoryTotals: Record<string, number> = {
      MAINTENANCE: 0,
      REPAIRS: 0,
      SOCIETY_DUES: 0,
      PROPERTY_TAX: 0,
      MUNICIPAL_TAX: 0,
      INSURANCE: 0,
      PAINTING: 0,
      LEGAL_FEES: 0,
      OTHER: 0,
    };

    let totalExpenses = 0;
    let municipalTaxesPaid = 0;

    for (const exp of expenses) {
      const cat = exp.category;
      if (categoryTotals[cat] !== undefined) {
        categoryTotals[cat] += exp.amount;
      } else {
        categoryTotals.OTHER += exp.amount;
      }
      totalExpenses += exp.amount;

      if (cat === "PROPERTY_TAX" || cat === "MUNICIPAL_TAX") {
        municipalTaxesPaid += exp.amount;
      }
    }

    // Net Operating Income (NOI)
    const netOperatingIncome = totalRentCollected - totalExpenses;

    // Estimate Property Portfolio Valuation (approx 22x annual rent benchmark)
    const totalAnnualizedRent = properties.reduce((acc, p) => acc + (p.rent * 12), 0);
    const estimatedPortfolioValuation = totalAnnualizedRent * 22;

    const grossYieldPercent =
      estimatedPortfolioValuation > 0
        ? Number(((totalRentCollected / (estimatedPortfolioValuation || 1)) * 100).toFixed(2))
        : 0;

    const netYieldPercent =
      estimatedPortfolioValuation > 0
        ? Number(((netOperatingIncome / (estimatedPortfolioValuation || 1)) * 100).toFixed(2))
        : 0;

    // --- ITR Schedule HP (Income from House Property) Calculation ---
    // 1. Gross Annual Value (GAV) = Total actual rent received
    const grossAnnualValue = totalRentCollected;

    // 2. Net Annual Value (NAV) = GAV - Municipal Taxes Paid
    const netAnnualValue = Math.max(0, grossAnnualValue - municipalTaxesPaid);

    // 3. Section 24(a) Standard Deduction (30% of NAV)
    const standardDeductionSec24a = Math.round(netAnnualValue * 0.30);

    // 4. Net Taxable Rental Income under Section 24
    const netTaxableIncomeHouseProperty = Math.max(0, netAnnualValue - standardDeductionSec24a);

    // Estimated Tax Savings from 30% Standard Deduction (assuming 30% slab rate)
    const estimatedTaxSaved = Math.round(standardDeductionSec24a * 0.30);

    return NextResponse.json({
      financialYear,
      owner,
      propertiesCount: properties.length,
      financials: {
        totalRentCollected,
        totalExpenses,
        netOperatingIncome,
        estimatedPortfolioValuation,
        grossYieldPercent,
        netYieldPercent,
        categoryTotals,
      },
      itrScheduleHp: {
        financialYear,
        assessmentYear: `${Number(financialYear.split("-")[0]) + 1}-${String(Number(financialYear.split("-")[0]) + 2).slice(-2)}`,
        grossAnnualValue,
        municipalTaxesPaid,
        netAnnualValue,
        standardDeductionSec24a,
        interestOnLoanSec24b: 0,
        netTaxableIncomeHouseProperty,
        estimatedTaxSaved,
      },
    });
  } catch (error) {
    console.error("GET /api/expenses/tax-summary error:", error);
    return NextResponse.json(
      { error: "Failed to generate tax summary" },
      { status: 500 }
    );
  }
}
