import mongoose, { Schema, type Model } from "mongoose";

export type InvoiceStatus = "pending" | "paid" | "overdue";

export type InvoiceItem = {
  name: string;
  quantity: number;
  price: number;
};

export type InvoiceDocument = {
  userId: mongoose.Types.ObjectId;
  clientId: mongoose.Types.ObjectId;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  createdAt: Date;
};

const itemSchema = new Schema<InvoiceItem>(
  {
    name: { type: String, required: [true, "Please provide item name"] },
    quantity: { type: Number, required: [true, "Please provide item quantity"], min: 1 },
    price: { type: Number, required: [true, "Please provide item price"], min: 0 },
  },
  { _id: true }
);

const invoiceSchema = new Schema<InvoiceDocument>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: "Client", required: true },
    items: [itemSchema],
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["pending", "paid", "overdue"], default: "pending" },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: [true, "Please provide a due date"] },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

export const Invoice: Model<mongoose.InferSchemaType<typeof invoiceSchema>> =
  mongoose.models.Invoice || mongoose.model("Invoice", invoiceSchema);

