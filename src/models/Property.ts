import mongoose, { Schema, models, model, Document } from "mongoose";

export interface IProperty extends Document {
  owner: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  propertyType: "APARTMENT" | "INDEPENDENT_HOUSE" | "VILLA" | "STUDIO" | "COMMERCIAL";
  location: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    landmark?: string;
  };
  rent: number;
  deposit?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities: string[];
  images: string[];
  status: "TO-LET" | "FILLED" | "MAINTENANCE";
  currentTenant?: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const PropertySchema = new Schema<IProperty>(
  {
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
      default: "",
    },
    propertyType: {
      type: String,
      enum: ["APARTMENT", "INDEPENDENT_HOUSE", "VILLA", "STUDIO", "COMMERCIAL"],
      default: "APARTMENT",
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      street: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      pincode: { type: String, default: "" },
      landmark: { type: String, default: "" },
    },
    rent: {
      type: Number,
      required: true,
      min: 0,
    },
    deposit: {
      type: Number,
      default: 0,
      min: 0,
    },
    bedrooms: {
      type: Number,
      default: 1,
      min: 0,
    },
    bathrooms: {
      type: Number,
      default: 1,
      min: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["TO-LET", "FILLED", "MAINTENANCE"],
      default: "TO-LET",
      index: true,
    },
    currentTenant: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

const Property = models.Property || model<IProperty>("Property", PropertySchema);

export default Property;
