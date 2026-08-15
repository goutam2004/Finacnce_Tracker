import mongoose from "mongoose";

const investmentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  name: { type: String, required: true },
  type: { type: String, required: true },
  quantity: { type: Number, required: true },
  buy_price: { type: Number, required: true },
  current_price: { type: Number, required: true },
  wallet_id: { type: String, required: true },
  purchase_date: { type: Date, default: Date.now },
  date: { type: Date, default: Date.now },
});

const Investment = mongoose.model("Investment", investmentSchema);

export default Investment;