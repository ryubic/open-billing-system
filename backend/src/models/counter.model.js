import mongoose, { Schema } from "mongoose";

const counterSchema = new Schema({
  organization: {
    type: Schema.Types.ObjectId,
    ref: "Organization",
    required: true,
  },
  store: {
    type: Schema.Types.ObjectId,
    ref: "Store",
    required: true,
  },
  key: {
    type: String,
    required: true, // e.g. "invoice", "quote", "reciept", "refund", "replacement"
  },
  seq: {
    type: Number,
    default: 0,
  },
});

counterSchema.index({ organization: 1, store: 1, key: 1 }, { unique: true });

export const Counter = mongoose.model("Counter", counterSchema);

//  atomically get the next sequence number for a store
//  const seq = await getNextSequence(orgId, storeId, "invoice");
export const getNextSequence = async (organization, store, key) => {
  const counter = await Counter.findOneAndUpdate(
    { organization, store, key },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
};
