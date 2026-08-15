import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { User } from "@phosphor-icons/react";
import { API } from "../App";
import { toast } from "sonner";

const Profile = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [incomeSource, setIncomeSource] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const navigate = useNavigate();
  const inputClass =
    "w-full h-10 px-3 border border-[#E8EAE6] rounded-lg bg-white focus:ring-2 focus:ring-[#2B5A41] outline-none";
  const completion = [
    fullName,
    phoneNumber,
    dateOfBirth,
    gender,
    incomeSource,
    monthlyIncome,
  ].filter(Boolean).length;

  const percent = Math.round((completion / 6) * 100);
  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API}/profile`);

      const data = response.data;

      setFullName(data.full_name || "");
      setEmail(data.email || "");
      setPhoneNumber(data.phone_number || "");
      setDateOfBirth(
        data.date_of_birth ? data.date_of_birth.split("T")[0] : "",
      );
      setGender(data.gender || "");
      setIncomeSource(data.income_source || "");
      setMonthlyIncome(data.monthly_income || "");
    } catch (error) {
      console.error(error);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await axios.put(`${API}/profile`, {
        full_name: fullName,
        phone_number: phoneNumber,
        date_of_birth: dateOfBirth,
        gender,
        income_source: incomeSource,
        monthly_income: monthlyIncome,
      });

      toast.success("Profile Updated Successfully");
      navigate("/");
    } catch (error) {
      console.error(error);
    }
  };

  const handleSendDeleteOTP = async () => {
    try {
      await axios.post(`${API}/profile/send-delete-otp`);

      toast.success("OTP sent to your registered email");

      setOtpSent(true);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to send OTP");
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await axios.delete(`${API}/profile/delete-account`, {
        data: { otp },
      });

      // toast.success("Account deleted successfully");
      setOtp("");
      setOtpSent(false);
      setShowDeleteModal(false);

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      toast.success("Account deleted successfully");

      setTimeout(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/");

        window.location.reload();
      }, 1500);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to delete account");
    }
  };

  const maskEmail = (email) => {
    if (!email) return "";

    const [name, domain] = email.split("@");

    return `${name.substring(0, 2)}${"*".repeat(
      Math.max(name.length - 2, 0),
    )}@${domain}`;
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-md border border-[#E8EAE6] p-5">
      <div className="flex items-center gap-5 mb-8">
        <div className="w-16 h-16 rounded-full bg-[#2B5A41] flex items-center justify-center">
          <User size={28} weight="fill" className="text-white" />
        </div>

        <div>
          <h1 className="text-2xl font-semibold text-[#1A1D1A] mb-1">
            {fullName || "My Profile"}
          </h1>

          <p className="text-[#5C665D]">
            Manage your personal and financial information
          </p>
        </div>
      </div>
      <div className="mb-8">
        <p className="text-sm text-[#5C665D] mt-2">
          Complete your profile for better financial insights
        </p>
        <div className="mt-4 mb-6">
          <div className="flex justify-between mb-2">
            <span className="font-medium text-[#1A1D1A]">
              Profile Completion
            </span>

            <span className="font-semibold text-[#2B5A41]">{percent}%</span>
          </div>

          <div className="w-full h-2 bg-[#E8EAE6] rounded-full">
            <div
              className="h-3 bg-[#2B5A41] rounded-full transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold text-[#1A1D1A] border-b border-[#E8EAE6] pb-3 mb-6">
            Personal Information
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-2 font-medium">
                Full Name <span className="text-red-500">*</span>
              </label>

              <input
                className={inputClass}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Email Address <span className="text-red-500">*</span>
              </label>

              <input className={inputClass} value={email} readOnly />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label>Phone Number</label>
            <input
              className={inputClass}
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="w-64">
              <label>Date of Birth</label>
              <input
                type="date"
                className={inputClass}
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label>Gender</label>
            <select
              className="w-full h-12 px-4 border border-[#E8EAE6] rounded-xl"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <h2 className="text-xl font-semibold text-[#1A1D1A] border-b border-[#E8EAE6] pb-3 mb-6 mt-8">
          Financial Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label>Income Source</label>
            <select
              className="w-full border p-2 rounded"
              value={incomeSource}
              onChange={(e) => setIncomeSource(e.target.value)}
            >
              <option value="">Select Source</option>
              <option value="Student">Student</option>
              <option value="Salaried">Salaried</option>
              <option value="Freelancer">Freelancer</option>
              <option value="Business">Business</option>
            </select>
          </div>

          <div>
            <label>Monthly Income</label>
            <div className="relative">
              <span className="absolute left-4 top-3 text-[#5C665D]">₹</span>

              <input
                type="number"
                className={inputClass}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="mt-8">
          <button
            onClick={handleSaveProfile}
            className="px-6 py-2.5 bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-lg font-medium transition"
          >
            Save Changes
          </button>
        </div>

        <div className="mt-6 border-t border-red-200 pt-6">
          <h2 className="text-lg font-semibold text-red-600">Danger Zone</h2>

          <p className="text-sm text-[#5C665D] mt-2">
            Permanently delete your account and all associated data.
          </p>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="mt-5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
          >
            Delete Account
          </button>
        </div>
      </div>
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-8">
            <h2 className="text-3xl font-bold text-[#1A1D1A]">
              Delete Account
            </h2>

            <p className="text-[#5C665D] mt-4 leading-7">
              To protect your account, please verify your identity. We'll send a
              verification code to
            </p>

            <p className="mt-2 font-semibold text-[#1A1D1A]">
              {maskEmail(email)}
            </p>

            {!otpSent ? (
              <>
                <button
                  onClick={handleSendDeleteOTP}
                  className="w-full h-12 mt-8 rounded-xl bg-[#2B5A41] hover:bg-[#224A35] text-white font-medium"
                >
                  Send OTP
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  maxLength={6}
                  inputMode="numeric"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  // placeholder="Enter 6-digit OTP"
                  className="w-full h-14 mt-8 border border-[#D7D7D7] rounded-xl px-5 text-center text-xl tracking-[8px] outline-none focus:ring-2 focus:ring-[#2B5A41]"
                />

                <button
                  onClick={handleSendDeleteOTP}
                  className="w-full mt-4 text-[#2B5A41] hover:underline"
                >
                  Resend OTP
                </button>

                <button
                  disabled={otp.length !== 6}
                  onClick={handleDeleteAccount}
                  className={`w-full h-12 mt-6 rounded-xl font-medium text-white transition
              ${
                otp.length === 6
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-gray-300 cursor-not-allowed"
              }`}
                >
                  Delete Account
                </button>
              </>
            )}

            <button
              onClick={() => {
                setShowDeleteModal(false);
                setOtp("");
                setOtpSent(false);
              }}
              className="w-full h-12 mt-4 border border-[#E5E7EB] rounded-xl hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
