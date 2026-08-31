import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Expense from "@/models/Expense";
import Property from "@/models/Property";
import { getCurrentUser } from "@/lib/auth";

function getFinancialYear(date: Date): string {
  const d = new Date(date);
  const month = d.getMonth(); // 0-indexed: Jan=0, Mar=2, Apr=3
  const year = d.getFullYear();
  if (month >= 3) {
    // April or later: FY is year-(year+1) e.g., 2026-27
    return `${year}-${String(year + 1).slice(-2)}`;
  } else {
    // Jan to March: FY is (year-1)-year e.g., 2025-26
    return `${year - 1}-${String(year).slice(-2)}`;
  }
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "OWNER") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get("propertyId");
    const category = searchParams.get("category");
    const financialYear = searchParams.get("financialYear");

    const query: any = { owner: user.userId };
    if (propertyId) query.property = propertyId;
    if (category) query.category = category;
    if (financialYear) query.financialYear = financialYear;

    const expenses = await Expense.find(query)
      .populate("property", "title location rent city")
      .sort({ expenseDate: -1 });

    return NextResponse.json({ expenses });
  } catch (error) {
    console.error("GET /api/expenses error:", error);
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "OWNER") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const body = await request.json();
    const {
      propertyId,
      category,
      title,
      amount,
      expenseDate,
      description,
      receiptUrl,
      paidVia,
      isTaxDeductible,
    } = body;

    if (!propertyId || !category || !title || amount === undefined) {
      return NextResponse.json(
        { error: "Property, category, title, and amount are required" },
        { status: 400 }
      );
    }

    await connectToDatabase();

    // Verify property ownership
    const property = await Property.findOne({
      _id: propertyId,
      owner: user.userId,
    });

    if (!property) {
      return NextResponse.json(
        { error: "Property not found or unauthorized" },
        { status: 404 }
      );
    }

    const date = expenseDate ? new Date(expenseDate) : new Date();
    const financialYear = getFinancialYear(date);

    const expense = await Expense.create({
      property: propertyId,
      owner: user.userId,
      category,
      title,
      amount: Number(amount),
      expenseDate: date,
      description: description || "",
      receiptUrl: receiptUrl || "",
      paidVia: paidVia || "UPI",
      isTaxDeductible: isTaxDeductible !== undefined ? isTaxDeductible : true,
      financialYear,
    });

    const populated = await Expense.findById(expense._id).populate(
      "property",
      "title location rent city"
    );

    return NextResponse.json({ expense: populated }, { status: 201 });
  } catch (error) {
    console.error("POST /api/expenses error:", error);
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}
