import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  category: { type: String, required: true },
  payment_mode: { type: String, default: "UPI" },
  wallet_id: { type: String, default: "" },
  notes: { type: String, default: "" },
  date: { type: Date, default: Date.now },
});

const Expense = mongoose.model("Expense", expenseSchema);

export default Expense;