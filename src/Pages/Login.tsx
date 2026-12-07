import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import collegeImage from "../assets/collegeimage.jpg";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import apiClient from "../services/api/axios";
import toast from "react-hot-toast";
import { useState } from "react";
import { Eye, EyeOff, Home } from "lucide-react";


// ✅ Zod Schema
const LoginSchema = z.object({
  email: z
    .string()
    .email("Invalid email address")
    .min(1, "Email is required"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password state
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [forgotStep, setForgotStep] = useState<"email" | "otp" | "new-password">("email");
  const [resetToken, setResetToken] = useState("");
  const [isProcessingForgot, setIsProcessingForgot] = useState(false);


  const redirectPath =
    new URLSearchParams(location.search).get("redirect") || "/exam-calender";

  // ⭐ React Hook Form + Zod
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({
    resolver: zodResolver(LoginSchema),
  });

  const emailValue = watch("email");
  const passwordValue = watch("password");

  // ⭐ Final Submit Handler
  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      const payload = {
        emailID: data.email,
        password: data.password,
      };

      const response = await apiClient.post(API_ENDPOINTS.loginStudent, payload);
      // console.log("all data : ", response.data);

      if (response?.data) {
        const token =
          response.data?.token ||
          response.data?.accessToken ||
          response.data?.student_token ||
          response.data;

        // Use centralized token service
        const { setToken } = await import('../services/auth/tokenService');
        setToken(token, 'student', {
          student_email: data.email,
          user: response.data?.studentId,
        });

        toast.success("Login successful!");
        navigate(redirectPath);
      } else {
        toast.error("Invalid credentials!");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Login failed!");
    }
  };

  const handleOpenForgotPassword = () => {
    setForgotEmail(emailValue || "");
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setResetToken("");
    setForgotStep("email");
    setIsForgotPasswordOpen(true);
  };

  const handleSendForgotOtp = async () => {
    const email = forgotEmail.trim() || (emailValue || "").trim();

    if (!email) {
      toast.error("Please enter your registered email first.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    try {
      setIsProcessingForgot(true);
      const response = await apiClient.post(API_ENDPOINTS.studentForgotPasswordRequest, {
        emailID: email,
      });

      if (response?.data?.success && response.data.resetToken) {
        setResetToken(response.data.resetToken);
        setForgotEmail(email.trim().toLowerCase());
        setForgotStep("otp");
        toast.success(response.data.message || "OTP sent to your email.");
      } else {
        toast.error(response?.data?.message || "Unable to send OTP. Please try again.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to send OTP. Please try again.");
    } finally {
      setIsProcessingForgot(false);
    }
  };

  const handleResetPassword = async () => {
    const email = forgotEmail.trim();

    if (!email) {
      toast.error("Email is required.");
      return;
    }

    if (!forgotOtp || forgotOtp.length !== 6) {
      toast.error("Please enter the 6-digit OTP sent to your email.");
      return;
    }

    if (!forgotNewPassword || forgotNewPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (!resetToken) {
      toast.error("Reset token is missing. Please request OTP again.");
      return;
    }

    try {
      setIsProcessingForgot(true);
      const response = await apiClient.post(API_ENDPOINTS.studentResetPassword, {
        emailID: email,
        otp: forgotOtp,
        newPassword: forgotNewPassword,
        resetToken,
      });

      if (response?.data?.success) {
        toast.success(response.data.message || "Password reset successfully.");
        setIsForgotPasswordOpen(false);
      } else {
        toast.error(response?.data?.message || "Failed to reset password.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to reset password. Please try again.");
    } finally {
      setIsProcessingForgot(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row justify-center">

      {/* Left Side Image */}
      <div className="hidden md:flex md:w-1/2 bg-gray-100">
        <img
          src={collegeImage}
          alt="College"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Right Side Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-white">
        <div className="w-full max-w-md">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-6 sm:mb-8 text-gray-800">
            Student Login
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            {/* EMAIL FIELD */}
            <div className="relative">
              <input
                type="email"
                {...register("email")}
                className="w-full px-4 py-3 pt-6 border border-gray-300 rounded-lg 
                focus:outline-none focus:ring-2 focus:ring-red-500 transition"
              />

              <label
                className={`absolute left-4 transition-all duration-200 pointer-events-none ${emailValue
                    ? "top-1 text-xs text-gray-500"
                    : "top-3 text-sm text-gray-700"
                  }`}
              >
                Email Address
              </label>

              {errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* PASSWORD FIELD */}
            {/* <div className="relative">
              <input
                type="password"
                {...register("password")}
                className="w-full px-4 py-3 pt-6 border border-gray-300 rounded-lg 
                focus:outline-none focus:ring-2 focus:ring-red-500 transition"
              />

              <label
                className={`absolute left-4 transition-all duration-200 pointer-events-none ${
                  passwordValue
                    ? "top-1 text-xs text-gray-500"
                    : "top-3 text-sm text-gray-700"
                }`}
              >
                Password
              </label>

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div> */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                {...register("password")}
                className="w-full px-4 py-3 pt-6 border border-gray-300 rounded-lg 
    focus:outline-none focus:ring-2 focus:ring-red-500 transition pr-10"
              />

              {/* Floating Label */}
              <label
                className={`absolute left-4 transition-all duration-200 pointer-events-none ${passwordValue
                    ? "top-1 text-xs text-gray-500"
                    : "top-3 text-sm text-gray-700"
                  }`}
              >
                Password
              </label>

              {/* Eye Icon */}
              <div
                className="absolute right-3 top-3 cursor-pointer text-gray-600"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </div>

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end -mt-4">
              <button
                type="button"
                onClick={handleOpenForgotPassword}
                className="text-sm text-red-500 hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full bg-red-500 text-white py-3 rounded-lg font-semibold transition duration-200 
              ${isSubmitting ? "opacity-60 cursor-not-allowed" : "hover:bg-red-600"}`}
            >
              {isSubmitting ? "Signing in..." : "Login"}
            </button>

            {/* Signup Button */}
            <Link
              to="/register"
              className="block w-full text-center py-3 border border-red-500 text-red-500 rounded-lg 
              font-semibold hover:bg-red-500 hover:text-white transition"
            >
              Create Account / Sign Up
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 w-full py-2 text-sm font-medium
                  border border-black rounded-lg text-black hover:bg-gray-100"
            >
              <Home size={16} />
              <span>Go to Home</span>
            </Link>

          </form>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-md rounded-xl p-6 shadow-xl relative">
            <button
              type="button"
              onClick={() => !isProcessingForgot && setIsForgotPasswordOpen(false)}
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 text-xl font-bold"
              disabled={isProcessingForgot}
            >
              ✕
            </button>

            <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
              Reset Password
            </h2>

            {forgotStep === "email" && (
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full px-4 py-3 pt-6 border border-gray-300 rounded-lg 
                    focus:outline-none focus:ring-2 focus:ring-red-500 transition"
                  />
                  <label
                    className={`absolute left-4 transition-all duration-200 pointer-events-none ${forgotEmail
                      ? "top-1 text-xs text-gray-500"
                      : "top-3 text-sm text-gray-700"
                      }`}
                  >
                    Registered Email Address
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleSendForgotOtp}
                  disabled={isProcessingForgot}
                  className={`w-full bg-red-500 text-white py-3 rounded-lg font-semibold transition duration-200 
                  ${isProcessingForgot ? "opacity-60 cursor-not-allowed" : "hover:bg-red-600"}`}
                >
                  {isProcessingForgot ? "Sending OTP..." : "Send OTP"}
                </button>
              </div>
            )}

            {forgotStep === "otp" && (
              <div className="space-y-4 mt-2">
                <p className="text-sm text-gray-700">
                  We have sent a 6-digit OTP to <span className="font-semibold">{forgotEmail}</span>.
                </p>

                <div className="relative">
                  <input
                    type="text"
                    value={forgotOtp}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setForgotOtp(value);
                    }}
                    className="w-full px-4 py-3 pt-6 border border-gray-300 rounded-lg 
                    focus:outline-none focus:ring-2 focus:ring-red-500 transition"
                  />
                  <label
                    className={`absolute left-4 transition-all duration-200 pointer-events-none ${forgotOtp
                      ? "top-1 text-xs text-gray-500"
                      : "top-3 text-sm text-gray-700"
                      }`}
                  >
                    Enter 6-digit OTP
                  </label>
                </div>

                <div className="relative">
                  <input
                    type="password"
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    className="w-full px-4 py-3 pt-6 border border-gray-300 rounded-lg 
                    focus:outline-none focus:ring-2 focus:ring-red-500 transition"
                  />
                  <label
                    className={`absolute left-4 transition-all duration-200 pointer-events-none ${forgotNewPassword
                      ? "top-1 text-xs text-gray-500"
                      : "top-3 text-sm text-gray-700"
                      }`}
                  >
                    New Password
                  </label>
                </div>

                <div className="relative">
                  <input
                    type="password"
                    value={forgotConfirmPassword}
                    onChange={(e) => setForgotConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 pt-6 border border-gray-300 rounded-lg 
                    focus:outline-none focus:ring-2 focus:ring-red-500 transition"
                  />
                  <label
                    className={`absolute left-4 transition-all duration-200 pointer-events-none ${forgotConfirmPassword
                      ? "top-1 text-xs text-gray-500"
                      : "top-3 text-sm text-gray-700"
                      }`}
                  >
                    Confirm New Password
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={isProcessingForgot}
                  className={`w-full bg-red-500 text-white py-3 rounded-lg font-semibold transition duration-200 
                  ${isProcessingForgot ? "opacity-60 cursor-not-allowed" : "hover:bg-red-600"}`}
                >
                  {isProcessingForgot ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
