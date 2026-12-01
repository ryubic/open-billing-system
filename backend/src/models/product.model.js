import mongoose, { Schema } from "mongoose";

const productSchema = new Schema(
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
    nameLowerCase: {
      type: String,
      required: true,
      select: false,
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
    },
    category: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    // smallest currency unit
    price: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Price must be an integer in the smallest currency unit",
      },
    },
    taxRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    unit: {
      type: String,
      trim: true,
      default: "pcs",
    },
    // when true, stock will be tracked (StockLevel model will be added later)
    trackStock: {
      type: Boolean,
      default: false,
    },
    // "auto" = created on the fly from an invoice in flexible mode
    source: {
      type: String,
      enum: ["manual", "auto"],
      default: "manual",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// sku is unique per organization, only when set
productSchema.index(
  { organization: 1, sku: 1 },
  { unique: true, partialFilterExpression: { sku: { $type: "string" } } }
);

// name is unique per organization, case-insensitive ("Coffee" == "coffee")
productSchema.index({ organization: 1, nameLowerCase: 1 }, { unique: true });

productSchema.pre("validate", function () {
  if (this.isModified("name") && this.name) {
    this.nameLowerCase = this.name.trim().replace(/\s+/g, " ").toLowerCase();
  }
});

export const Product = mongoose.model("Product", productSchema);
