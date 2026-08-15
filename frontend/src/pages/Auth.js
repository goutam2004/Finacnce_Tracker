import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { API } from "../App";
import { PiggyBank, Envelope, Lock, User } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";

const Auth = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [timer, setTimer] = useState(60);
  const [otpSent, setOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);

  useEffect(() => {
    let interval;

    if (otpSent && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [otpSent, timer]);

  const handleSendOTP = async () => {
    //  alert("Button clicked");  It was for test only
    //  console.log("Toast called");
    // toast.success("TEST SUCCESS");

    if (!email) {
      toast.error("Enter email first");
      return;
    }

    try {
      setOtpLoading(true);

      await axios.post(`${API}/auth/send-otp`, {
        email,
      });

      setOtpSent(true);
      setTimer(60);

      toast.success("OTP Sent 📩", {
        description: `Verification code sent to ${email}`,
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to send OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp) {
      toast.error("Enter OTP");
      return;
    }

    try {
      setVerifyLoading(true);

      await axios.post(`${API}/auth/verify-otp`, {
        email,
        otp,
      });

      setEmailVerified(true);

      toast.success("Email Verified ✅", {
        description: "You can now create your account",
      });
    } catch (error) {
      toast.error("Verification Failed ❌", {
        description: error.response?.data?.detail || "Invalid OTP entered",
      });
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!isLogin && !emailVerified) {
      toast.error("Please verify your email first");
      setLoading(false);
      return;
    }

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin ? { email, password } : { email, password, name };

      const response = await axios.post(`${API}${endpoint}`, payload);

      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      if (isLogin) {
        toast.success("Welcome Back 👋");
      } else {
        toast.success("Account Created 🎉", {
          description: "Welcome to Smart Expense Tracker",
        });
      }
      onLogin(response.data.user);
    } catch (error) {
      console.error("Auth error:", error);
      toast.error(error.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F6] p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#2B5A41] mb-4">
            <PiggyBank size={32} weight="bold" className="text-white" />
          </div>
          <h1 className="text-4xl font-light text-[#1A1D1A] mb-2 font-['Work_Sans']">
            Smart Expense Tracker
          </h1>
          <p className="text-[#5C665D]">
            {isLogin ? "Welcome back!" : "Start tracking your finances"}
          </p>
        </div>

        <div className="stat-card">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
            data-testid="auth-form"
          >
            {!isLogin && (
              <div>
                <Label
                  htmlFor="name"
                  className="text-sm font-medium text-[#1A1D1A] mb-2 block"
                >
                  Full Name
                </Label>
                <div className="relative">
                  <User
                    size={20}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5C665D]"
                  />
                  <Input
                    id="name"
                    data-testid="name-input"
                    type="text"
                    placeholder="Your Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="border-[#E8EAE6] rounded-xl pl-10"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <Label
                htmlFor="email"
                className="text-sm font-medium text-[#1A1D1A] mb-2 block"
              >
                Email
              </Label>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Envelope
                    size={20}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5C665D]"
                  />

                  <Input
                    id="email"
                    type="email"
                    value={email}
                    placeholder="you@example.com"
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={otpSent || emailVerified}
                    className="border-[#E8EAE6] rounded-xl pl-10"
                    required
                  />
                </div>

                {!isLogin && (
                  <Button
                    type="button"
                    onClick={handleSendOTP}
                    disabled={
                      otpLoading || emailVerified || (otpSent && timer > 0)
                    }
                    className="bg-[#2B5A41]"
                  >
                    {otpLoading ? "Sending..." : "Send OTP"}
                  </Button>
                )}
              </div>

              {!isLogin && emailVerified && (
                <p className="text-green-600 text-sm mt-2">✓ Email Verified</p>
              )}
            </div>
            {!isLogin && otpSent && !emailVerified && (
              <div>
                <Label className="text-sm font-medium text-[#1A1D1A] mb-2 block">
                  OTP Verification
                </Label>

                <div className="flex gap-2">
                  <Input
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 6-digit OTP"
                    className="border-[#E8EAE6] rounded-xl"
                  />
                  <Button
                    type="button"
                    onClick={handleVerifyOTP}
                    disabled={verifyLoading}
                    className="bg-[#2B5A41]"
                  >
                    {verifyLoading ? "Verifying..." : "Verify"}
                  </Button>
                </div>
                {/* <p className="text-sm text-[#2B5A41] mt-2">
                  📩 Verification code sent to {email}
                </p> */}
                <p className="text-sm text-red-500 mt-1">
                  ⏳ OTP expires in 5 minutes
                </p>
                {timer > 0 ? (
                  <p className="text-sm text-gray-500 mt-2">
                    You can resend OTP after {timer}s
                  </p>
                ) : (
                  <Button
                    type="button"
                    onClick={handleSendOTP}
                    variant="outline"
                    // className="mt-3 border-[#2B5A41] text-[#2B5A41] hover:bg-[#2B5A41] hover:text-white"
                    className="mt-3 bg-[#2B5A41] hover:bg-[#224A35] text-white"
                  >
                    Re-send OTP
                  </Button>
                )}
              </div>
            )}
            <div>
              <Label
                htmlFor="password"
                className="text-sm font-medium text-[#1A1D1A] mb-2 block"
              >
                Password
              </Label>
              <div className="relative">
                <Lock
                  size={20}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5C665D]"
                />
                <Input
                  id="password"
                  data-testid="password-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-[#E8EAE6] rounded-xl pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <Button
              type="submit"
              data-testid="auth-submit-button"
              disabled={loading || (!isLogin && !emailVerified)}
              className="w-full bg-[#2B5A41] hover:bg-[#224A35] text-white rounded-xl py-3 font-medium"
            >
              {loading
                ? isLogin
                  ? "Signing In..."
                  : "Creating Account..."
                : isLogin
                  ? "Sign In"
                  : "Create Account"}
            </Button>
          </form>

          <div className="text-center mt-3">
            <Link
              to="/forgot-password"
              className="text-[#2B5A41] hover:underline text-sm font-medium"
            >
              Forgot Password?
            </Link>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              data-testid="toggle-auth-mode"
              className="text-[#2B5A41] hover:underline text-sm font-medium"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
