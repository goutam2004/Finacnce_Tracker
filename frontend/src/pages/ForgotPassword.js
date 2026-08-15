import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { PiggyBank, Envelope, Lock, User } from "@phosphor-icons/react";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval;

    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timer]);

  const handleSendOTP = async () => {
    try {
      setLoading(true);

      await axios.post(`${API}/auth/forgot-password`, {
        email,
      });

      setOtpSent(true);
      setTimer(300);

      toast.success("OTP sent");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    try {
      await axios.post(`${API}/auth/verify-reset-otp`, {
        email,
        otp,
      });

      setOtpVerified(true);

      toast.success("OTP verified");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Invalid OTP");
    }
  };

  const handleResetPassword = async () => {
    try {
      await axios.post(`${API}/auth/reset-password`, {
        email,
        password,
      });

      toast.success("Password reset successful");

      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } catch (error) {
      toast.error(error.response?.data?.detail);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F6] p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#2B5A41] mb-4">
            <PiggyBank size={32} weight="bold" className="text-white" />
          </div>

          <h1 className="text-4xl font-light text-[#1A1D1A] mb-2 font-['Work_Sans']">
            Smart Expense Tracker
          </h1>

          <p className="text-[#5C665D]">Reset your password securely</p>
        </div>

        {/* Card */}
        <div className="stat-card p-8 space-y-6">
          {/* Email */}
          <div>
            <Label className="mb-2 block">Email</Label>

            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpSent}
                className="flex-1"
              />

              <Button
                onClick={handleSendOTP}
                disabled={loading || otpSent}
                className="bg-[#2B5A41] px-4"
              >
                {loading ? "Sending" : "Send OTP"}
              </Button>
            </div>
          </div>

          {/* OTP */}
          {otpSent && (
            <div>
              <Label className="mb-2 block">OTP Verification</Label>

              <div className="flex gap-2">
                <Input
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  disabled={otpVerified}
                  className="flex-1"
                />

                <Button
                  onClick={handleVerifyOTP}
                  disabled={otpVerified}
                  className="bg-[#2B5A41] px-4"
                >
                  {otpVerified ? "✓ Verified" : "Verify"}
                </Button>
              </div>

              <p className="text-sm text-red-500 mt-2">
                ⏳ OTP expires in {Math.floor(timer / 60)}:
                {(timer % 60).toString().padStart(2, "0")}
              </p>

              {timer === 0 && !otpVerified && (
                <Button
                  onClick={handleSendOTP}
                  variant="outline"
                  className="mt-3 border-[#2B5A41] text-[#2B5A41]"
                >
                  Resend OTP
                </Button>
              )}
            </div>
          )}

          {/* Password */}
          {otpVerified && (
            <div>
              <Label className="mb-2 block">New Password</Label>

              <Input
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button
                onClick={handleResetPassword}
                className="w-full mt-4 bg-[#2B5A41]"
              >
                Reset Password
              </Button>
            </div>
          )}

          {/* Back to login */}
          <div className="text-center">
            <a href="/" className="text-[#2B5A41] hover:underline text-sm">
              ← Back to Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
