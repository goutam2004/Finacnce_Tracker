import mongoose from "mongoose";

const transferSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  from_wallet_id: { type: String, required: true },
  to_wallet_id: { type: String, required: true },
  amount: { type: Number, required: true },
  notes: { type: String, default: "" },
  date: { type: Date, default: Date.now },
});

const Transfer = mongoose.model("Transfer", transferSchema);

export default Transfer;