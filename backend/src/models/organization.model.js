import mongoose, { Schema } from "mongoose";
import { SUPPORTED_CURRENCIES } from "../constants.js";

const organizationSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      required: true,
      unique: true,
      validate: {
        validator: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
        message: "Invalid email format",
      },
    },
    registeredAddress: {
      line1: { type: String, trim: true, required: true },
      line2: { type: String, trim: true },
      city: { type: String, trim: true, required: true },
      state: { type: String, trim: true },
      postalCode: { type: String, trim: true },
      country: { type: String, trim: true, required: true },
    },
    taxNumber: {
      type: String,
      trim: true,
    },
    logoUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || /^https?:\/\/.+/.test(v),
        message: "Invalid URL",
      },
    },
    billingMode: {
      type: String,
      enum: ["flexible", "catalog"],
      default: "flexible",
    },
    invoicePrefix: {
      type: String,
      trim: true,
      uppercase: true,
      default: "INV",
      match: /^[A-Z0-9-]{1,10}$/,
    },
    currency: {
      type: String,
      uppercase: true,
      default: "USD",
      enum: SUPPORTED_CURRENCIES,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Organization = mongoose.model("Organization", organizationSchema);
