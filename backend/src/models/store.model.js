import mongoose, { Schema } from "mongoose";

const storeSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      required: true,
    },
    code: {
      type: String,
      trim: true,
      uppercase: true,
      required: true,
      match: /^[A-Z0-9-]{1,10}$/,
    },
    address: {
      line1: { type: String, trim: true, required: true },
      line2: { type: String, trim: true },
      city: { type: String, trim: true, required: true },
      state: { type: String, trim: true },
      postalCode: { type: String, trim: true },
      country: { type: String, trim: true, required: true },
    },
    phone: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    invoicePrefix: {
      type: String,
      trim: true,
      uppercase: true,
      match: /^[A-Z0-9-]{1,10}$/,
    },
    taxNumber: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

storeSchema.index({ organization: 1, code: 1 }, { unique: true });

export const Store = mongoose.model("Store", storeSchema);
