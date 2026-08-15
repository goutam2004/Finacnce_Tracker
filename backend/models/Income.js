import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  wallet_id: { type: String, required: true },
  source: { type: String, required: true },
  amount: { type: Number, required: true },
  description: { type: String, default: "" },
  date: { type: Date, default: Date.now },
  isRecurring: { type: Boolean, default: false },
  frequency: { type: String, default: "" },
  creditDay: { type: Number, default: null },
  created_at: { type: Date, default: Date.now },
});

const Income = mongoose.model("Income", incomeSchema);

export default Income;