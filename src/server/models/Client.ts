import mongoose, { Schema, type Model } from "mongoose";

export type ClientDocument = {
  userId: mongoose.Types.ObjectId;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  createdAt: Date;
};

const clientSchema = new Schema<ClientDocument>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, required: [true, "Please provide a client name"] },
    email: {
      type: String,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please add a valid email"],
    },
    phone: { type: String },
    address: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export const Client: Model<mongoose.InferSchemaType<typeof clientSchema>> =
  mongoose.models.Client || mongoose.model("Client", clientSchema);

