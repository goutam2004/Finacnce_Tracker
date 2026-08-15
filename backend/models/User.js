import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  full_name: { type: String, default: "" },
  phone_number: { type: String, default: "" },
  date_of_birth: { type: Date },
  gender: { type: String, default: "" },
  income_source: { type: String, default: "" },
  monthly_income: { type: Number, default: 0 },
  email_verified: { type: Boolean, default: false },
  otp: { type: String, default: null },
  otp_expiry: { type: Date, default: null },
  created_at: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);

export default User;