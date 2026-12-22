import mongoose, { Schema } from "mongoose";
import { SUPPORTED_CURRENCIES } from "../constants.js";

function money(options = {}) {
  return {
    type: Number,
    validate: {
      validator: Number.isInteger,
      message: "Amount must be an integer in the smallest currency unit",
    },
    ...options,
  };
}

const lineItemSchema = new Schema(
  {
    // product is optional, one-off items in flexible mode may have no catalog entry
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    // snapshots, so later product edits never change old invoices
    name: { type: String, trim: true, required: true },
    unit: { type: String, trim: true },
    unitPrice: money({ required: true, min: 0 }),
    quantity: { type: Number, required: true, min: 0 },
    discount: money({ default: 0, min: 0 }),
    taxRate: { type: Number, default: 0, min: 0, max: 100 },
    taxAmount: money({ default: 0, min: 0 }),
    lineTotal: money({ required: true, min: 0 }), // after discount, including tax
  },
  { _id: false }
);

const invoiceSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    store: {
      type: Schema.Types.ObjectId,
      ref: "Store",
      required: true,
    },
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
    },
    // snapshot so walk-ins and later customer edits print correctly
    customerSnapshot: {
      name: { type: String, trim: true },
      phone: { type: String, trim: true },
      taxNumber: { type: String, trim: true },
    },
    // assigned when the invoice is issued, not at draft creation
    invoiceNumber: { type: String, trim: true },
    sequence: { type: Number },

    status: {
      type: String,
      enum: ["draft", "issued", "paid", "cancelled"],
      default: "draft",
    },

    items: {
      type: [lineItemSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: "Invoice needs at least one item",
      },
    },

    // totals are computed on the server only
    subtotal: money({ required: true, min: 0 }),
    discountTotal: money({ default: 0, min: 0 }),
    taxTotal: money({ default: 0, min: 0 }),
    total: money({ required: true, min: 0 }),

    // snapshot from the organization at creation time
    currency: {
      type: String,
      uppercase: true,
      required: true,
      enum: SUPPORTED_CURRENCIES,
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "card", "paypal", "upi", "bank_transfer", "other"],
    },
    issuedAt: { type: Date },
    paidAt: { type: Date },
    dueDate: { type: Date },
    notes: { type: String, trim: true },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    cancelledBy: { type: Schema.Types.ObjectId, ref: "User" },
    cancelledAt: { type: Date },
    cancelReason: { type: String, trim: true },
  },
  { timestamps: true }
);

// invoice number is unique per store, only once assigned
invoiceSchema.index(
  { organization: 1, store: 1, invoiceNumber: 1 },
  {
    unique: true,
    partialFilterExpression: { invoiceNumber: { $type: "string" } },
  }
);
invoiceSchema.index({ organization: 1, store: 1, createdAt: -1 });
invoiceSchema.index({ organization: 1, customer: 1 });
invoiceSchema.index({ organization: 1, status: 1 });

export const Invoice = mongoose.model("Invoice", invoiceSchema);
