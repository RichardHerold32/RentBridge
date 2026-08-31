import mongoose, { Schema, models, model, Document } from "mongoose";

export interface IPayment extends Document {
  property: mongoose.Types.ObjectId;
  lease?: mongoose.Types.ObjectId | null;
  tenant: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  amount: number;
  type: "RENT" | "DEPOSIT" | "MAINTENANCE" | "UTILITY" | "OTHER";
  dueDate: Date;
  paidDate?: Date | null;
  paymentMethod?: "UPI" | "CARD" | "NETBANKING" | "CASH" | "BANK_TRANSFER" | "ONLINE" | null;
  status: "PENDING" | "PAID" | "OVERDUE" | "FAILED" | "WAIVED";
  transactionId?: string;
  receiptUrl?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    lease: {
      type: Schema.Types.ObjectId,
      ref: "Lease",
      default: null,
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    type: {
      type: String,
      enum: ["RENT", "DEPOSIT", "MAINTENANCE", "UTILITY", "OTHER"],
      default: "RENT",
    },
    dueDate: {
      type: Date,
      required: true,
    },
    paidDate: {
      type: Date,
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: ["UPI", "CARD", "NETBANKING", "CASH", "BANK_TRANSFER", "ONLINE"],
      default: null,
    },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "OVERDUE", "FAILED", "WAIVED"],
      default: "PENDING",
      index: true,
    },
    transactionId: {
      type: String,
      default: "",
    },
    receiptUrl: {
      type: String,
      default: "",
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Payment = models.Payment || model<IPayment>("Payment", PaymentSchema);

export default Payment;
