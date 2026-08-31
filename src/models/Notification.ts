import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId;
  sender?: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type:
    | "PAYMENT_DUE"
    | "RENT_OVERDUE"
    | "LEASE_EXPIRING"
    | "RENEWAL_OFFER"
    | "KYC_UPDATE"
    | "MAINTENANCE_UPDATE"
    | "CHAT_MESSAGE"
    | "INSPECTION";
  link: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema: Schema<INotification> = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        "PAYMENT_DUE",
        "RENT_OVERDUE",
        "LEASE_EXPIRING",
        "RENEWAL_OFFER",
        "KYC_UPDATE",
        "MAINTENANCE_UPDATE",
        "CHAT_MESSAGE",
        "INSPECTION",
      ],
      default: "PAYMENT_DUE",
    },
    link: {
      type: String,
      default: "/dashboard",
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema);

export default Notification;
