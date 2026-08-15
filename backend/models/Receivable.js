import mongoose from "mongoose";

const receivableSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  person_name: { type: String, required: true },
  wallet_id: { type: String, required: true },
  phone: { type: String, default: "" },
  description: { type: String, default: "" },
  notes: { type: String, default: "" },
  total_amount: { type: Number, required: true },
  received_amount: { type: Number, default: 0 },
  remaining_amount: { type: Number, required: true },
  due_date: { type: Date, default: null },
  status: {
    type: String,
    enum: ["Pending", "Partial", "Paid", "Overdue"],
    default: "Pending",
  },
  created_at: { type: Date, default: Date.now },
});

const Receivable = mongoose.model("Receivable", receivableSchema);

export default Receivable;