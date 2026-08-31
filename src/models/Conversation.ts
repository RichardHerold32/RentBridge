import mongoose, { Schema, models, model, Document } from "mongoose";

export interface IConversation extends Document {
  property: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  tenant: mongoose.Types.ObjectId;
  lastMessage?: string;
  lastMessageAt?: Date;
  unreadOwner: number;
  unreadTenant: number;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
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
    lastMessage: {
      type: String,
      default: "",
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
    unreadOwner: {
      type: Number,
      default: 0,
    },
    unreadTenant: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Compound index to ensure uniqueness per property + tenant
ConversationSchema.index({ property: 1, tenant: 1 }, { unique: true });

const Conversation =
  models.Conversation || model<IConversation>("Conversation", ConversationSchema);

export default Conversation;
