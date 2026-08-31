import mongoose, { Schema, Document, Model } from "mongoose";

export interface IExpense extends Document {
  property: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  category:
    | "MAINTENANCE"
    | "REPAIRS"
    | "SOCIETY_DUES"
    | "PROPERTY_TAX"
    | "INSURANCE"
    | "PAINTING"
    | "LEGAL_FEES"
    | "MUNICIPAL_TAX"
    | "OTHER";
  title: string;
  amount: number;
  expenseDate: Date;
  description?: string;
  receiptUrl?: string;
  paidVia: "UPI" | "NET_BANKING" | "CREDIT_CARD" | "CASH" | "CHEQUE";
  isTaxDeductible: boolean;
  financialYear: string; // e.g. "2025-26" or "2026-27"
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: [true, "Property reference is required"],
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner reference is required"],
      index: true,
    },
    category: {
      type: String,
      enum: [
        "MAINTENANCE",
        "REPAIRS",
        "SOCIETY_DUES",
        "PROPERTY_TAX",
        "INSURANCE",
        "PAINTING",
        "LEGAL_FEES",
        "MUNICIPAL_TAX",
        "OTHER",
      ],
      required: [true, "Expense category is required"],
    },
    title: {
      type: String,
      required: [true, "Expense title is required"],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Expense amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    expenseDate: {
      type: Date,
      required: [true, "Expense date is required"],
      default: Date.now,
    },
    description: {
      type: String,
      default: "",
    },
    receiptUrl: {
      type: String,
      default: "",
    },
    paidVia: {
      type: String,
      enum: ["UPI", "NET_BANKING", "CREDIT_CARD", "CASH", "CHEQUE"],
      default: "UPI",
    },
    isTaxDeductible: {
      type: Boolean,
      default: true,
    },
    financialYear: {
      type: String,
      default: "2026-27",
    },
  },
  { timestamps: true }
);

const Expense: Model<IExpense> =
  mongoose.models.Expense || mongoose.model<IExpense>("Expense", ExpenseSchema);

export default Expense;
