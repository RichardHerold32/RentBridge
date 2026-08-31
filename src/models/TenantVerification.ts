import mongoose, { Schema, models, model, Document } from "mongoose";

export interface ITenantVerification extends Document {
  tenant: mongoose.Types.ObjectId;
  idType: "AADHAAR" | "PAN" | "PASSPORT" | "VOTER_ID";
  idNumber: string;
  idDocumentUrl?: string;
  employmentType: "SALARIED" | "SELF_EMPLOYED" | "STUDENT" | "OTHER";
  companyName?: string;
  designation?: string;
  monthlyIncome?: number;
  employmentProofUrl?: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  permanentAddress?: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  rejectionReason?: string;
  verifiedBy?: mongoose.Types.ObjectId;
  verifiedAt?: Date;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TenantVerificationSchema = new Schema<ITenantVerification>(
  {
    tenant: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    idType: {
      type: String,
      enum: ["AADHAAR", "PAN", "PASSPORT", "VOTER_ID"],
      required: true,
      default: "AADHAAR",
    },
    idNumber: {
      type: String,
      required: true,
    },
    idDocumentUrl: {
      type: String,
      default: "",
    },
    employmentType: {
      type: String,
      enum: ["SALARIED", "SELF_EMPLOYED", "STUDENT", "OTHER"],
      required: true,
      default: "SALARIED",
    },
    companyName: {
      type: String,
      default: "",
    },
    designation: {
      type: String,
      default: "",
    },
    monthlyIncome: {
      type: Number,
      default: 0,
    },
    employmentProofUrl: {
      type: String,
      default: "",
    },
    emergencyContact: {
      name: { type: String, default: "" },
      phone: { type: String, default: "" },
      relationship: { type: String, default: "" },
    },
    permanentAddress: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["PENDING", "VERIFIED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
    rejectionReason: {
      type: String,
      default: "",
    },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    verifiedAt: {
      type: Date,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const TenantVerification =
  models.TenantVerification ||
  model<ITenantVerification>("TenantVerification", TenantVerificationSchema);

export default TenantVerification;
