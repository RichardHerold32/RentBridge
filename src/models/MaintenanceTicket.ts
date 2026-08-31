import mongoose, { Schema, models, model, Document } from "mongoose";

export interface IMaintenanceTicket extends Document {
  property: mongoose.Types.ObjectId;
  tenant: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: "PLUMBING" | "ELECTRICAL" | "CARPENTRY" | "APPLIANCE" | "PEST_CONTROL" | "OTHER";
  priority: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CANCELLED";
  photos: string[];
  cost?: number;
  resolutionNotes?: string;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const MaintenanceTicketSchema = new Schema<IMaintenanceTicket>(
  {
    property: {
      type: Schema.Types.ObjectId,
      ref: "Property",
      required: true,
      index: true,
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
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["PLUMBING", "ELECTRICAL", "CARPENTRY", "APPLIANCE", "PEST_CONTROL", "OTHER"],
      default: "OTHER",
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "EMERGENCY"],
      default: "MEDIUM",
      index: true,
    },
    status: {
      type: String,
      enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "CANCELLED"],
      default: "OPEN",
      index: true,
    },
    photos: {
      type: [String],
      default: [],
    },
    cost: {
      type: Number,
      default: 0,
      min: 0,
    },
    resolutionNotes: {
      type: String,
      default: "",
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const MaintenanceTicket =
  models.MaintenanceTicket ||
  model<IMaintenanceTicket>("MaintenanceTicket", MaintenanceTicketSchema);

export default MaintenanceTicket;
