import mongoose, { Schema, models, model, Document } from "mongoose";

export interface ILease extends Document {
  property: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  tenant: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
  monthlyRent: number;
  securityDeposit: number;
  rentDueDay: number;
  agreementUrl?: string;
  status: "PENDING" | "ACTIVE" | "EXPIRED" | "TERMINATED";
  notes?: string;
  renewalOffer?: {
    offeredRent: number;
    newStartDate: Date;
    newEndDate: Date;
    status: "NONE" | "OFFERED" | "ACCEPTED" | "DECLINED";
    notes?: string;
    offeredAt?: Date;
    respondedAt?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const LeaseSchema = new Schema<ILease>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tenant: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    monthlyRent: {
      type: Number,
      required: true,
      min: 0,
    },
    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    rentDueDay: {
      type: Number,
      default: 1,
      min: 1,
      max: 31,
    },
    agreementUrl: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["PENDING", "ACTIVE", "EXPIRED", "TERMINATED"],
      default: "ACTIVE",
      index: true,
    },
    notes: {
      type: String,
      default: "",
    },
    renewalOffer: {
      offeredRent: { type: Number },
      newStartDate: { type: Date },
      newEndDate: { type: Date },
      status: {
        type: String,
        enum: ["NONE", "OFFERED", "ACCEPTED", "DECLINED"],
        default: "NONE",
      },
      notes: { type: String, default: "" },
      offeredAt: { type: Date },
      respondedAt: { type: Date },
    },
  },
  { timestamps: true }
);

const Lease = models.Lease || model<ILease>("Lease", LeaseSchema);

export default Lease;
