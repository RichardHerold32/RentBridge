import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPropertyInquiry extends Document {
  property: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  preferredMoveInDate?: Date;
  visitScheduleDate?: Date;
  message?: string;
  status: "NEW" | "CONTACTED" | "VISIT_SCHEDULED" | "CONVERTED" | "ARCHIVED";
  createdAt: Date;
  updatedAt: Date;
}

const PropertyInquirySchema = new Schema<IPropertyInquiry>(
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
    applicantName: {
      type: String,
      required: [true, "Applicant name is required"],
      trim: true,
    },
    applicantPhone: {
      type: String,
      required: [true, "Applicant phone number is required"],
      trim: true,
    },
    applicantEmail: {
      type: String,
      required: [true, "Applicant email is required"],
      trim: true,
      lowercase: true,
    },
    preferredMoveInDate: {
      type: Date,
    },
    visitScheduleDate: {
      type: Date,
    },
    message: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["NEW", "CONTACTED", "VISIT_SCHEDULED", "CONVERTED", "ARCHIVED"],
      default: "NEW",
      index: true,
    },
  },
  { timestamps: true }
);

const PropertyInquiry: Model<IPropertyInquiry> =
  mongoose.models.PropertyInquiry ||
  mongoose.model<IPropertyInquiry>("PropertyInquiry", PropertyInquirySchema);

export default PropertyInquiry;
