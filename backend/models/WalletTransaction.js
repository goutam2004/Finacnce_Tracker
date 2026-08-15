import mongoose from "mongoose";
const walletTransactionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  wallet_id: { type: String, required: true },
  type: {
    type: String,
    enum: [
      "Income",
      "Expense",
      "Transfer In",
      "Transfer Out",
      "Receivable Out",
      "Receivable In",
      "Investment Buy",
      "Investment Sell",
      "Liability Borrow",
      "Liability Repayment",
      "Income Reversal",
      "Expense Reversal",
      "Transfer Reversal",
      "Receivable Reversal",
    ],
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  reference_type: {
    type: String,
    enum: [
      "Expense",
      "Income",
      "Transfer",
      "Receivable",
      "Investment",
      "Liability",
    ],
    default: null,
  },
  reference_id: { type: String, default: null },
  created_at: { type: Date, default: Date.now },
});

const WalletTransaction = mongoose.model(
    "WalletTransaction",
    walletTransactionSchema
);

export default WalletTransaction;