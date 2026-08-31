import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRoomInspection {
  roomName: string;
  condition: "EXCELLENT" | "GOOD" | "MINOR_WEAR" | "DAMAGED";
  notes?: string;
  photos: string[];
  deductionAmount?: number;
  damageDescription?: string;
}

export interface IPropertyInspection extends Document {
  property: mongoose.Types.ObjectId;
  lease?: mongoose.Types.ObjectId;
  tenant: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  inspectionType: "MOVE_IN" | "MOVE_OUT";
  status: "DRAFT" | "SUBMITTED" | "APPROVED" | "DISPUTED";
  rooms: IRoomInspection[];
  totalDeduction: number;
  initialDeposit: number;
  finalRefundAmount: number;
  signedByTenant: boolean;
  tenantSignedAt?: Date;
  signedByOwner: boolean;
  ownerSignedAt?: Date;
  inspectionDate: Date;
  overallNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const RoomInspectionSchema = new Schema({
  roomName: { type: String, required: true },
  condition: {
    type: String,
    enum: ["EXCELLENT", "GOOD", "MINOR_WEAR", "DAMAGED"],
    default: "GOOD",
  },
  notes: { type: String, default: "" },
  photos: [{ type: String }],
  deductionAmount: { type: Number, default: 0 },
  damageDescription: { type: String, default: "" },
});

const PropertyInspectionSchema: Schema<IPropertyInspection> = new Schema(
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
    inspectionType: {
      type: String,
      enum: ["MOVE_IN", "MOVE_OUT"],
      required: true,
      default: "MOVE_IN",
    },
    status: {
      type: String,
      enum: ["DRAFT", "SUBMITTED", "APPROVED", "DISPUTED"],
      default: "SUBMITTED",
    },
    rooms: [RoomInspectionSchema],
    totalDeduction: {
      type: Number,
      default: 0,
    },
    initialDeposit: {
      type: Number,
      default: 0,
    },
    finalRefundAmount: {
      type: Number,
      default: 0,
    },
    signedByTenant: {
      type: Boolean,
      default: false,
    },
    tenantSignedAt: {
      type: Date,
    },
    signedByOwner: {
      type: Boolean,
      default: true,
    },
    ownerSignedAt: {
      type: Date,
      default: Date.now,
    },
    inspectionDate: {
      type: Date,
      default: Date.now,
    },
    overallNotes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const PropertyInspection: Model<IPropertyInspection> =
  mongoose.models.PropertyInspection ||
  mongoose.model<IPropertyInspection>(
    "PropertyInspection",
    PropertyInspectionSchema
  );

export default PropertyInspection;
