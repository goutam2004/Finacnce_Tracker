import mongoose from "mongoose";

const walletSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ["Bank", "Cash", "UPI", "Credit Card"],
    required: true,
  },
  balance: { type: Number, default: 0 },
  currency: { type: String, default: "INR" },
  is_default: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
});

const Wallet = mongoose.model("Wallet", walletSchema);

export default Wallet;