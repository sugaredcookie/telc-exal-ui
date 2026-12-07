import { useState, useEffect, useRef } from "react";

interface OtpVerificationModalProps {
  email: string;
  onClose: () => void;
  onVerify: (otp: string) => Promise<void>;
  isLoading?: boolean;
  error?: string | null;
  otpExpiresAt?: string | null;
  reusedExistingOtp?: boolean;
}

export default function OtpVerificationModal({
  email,
  onClose,
  onVerify,
  isLoading = false,
  error = null,
  otpExpiresAt = null,
  reusedExistingOtp = false,
}: OtpVerificationModalProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    const digits = pastedData.replace(/\D/g, "").slice(0, 6).split("");

    if (digits.length === 6) {
      const newOtp = [...otp];
      digits.forEach((digit, idx) => {
        newOtp[idx] = digit;
      });
      setOtp(newOtp);
      inputRefs.current[5]?.focus();
    }
  };

  const handleSubmit = async () => {
    const otpString = otp.join("");
    if (otpString.length === 6) {
      await onVerify(otpString);
    }
  };

  const formatExpiryTime = (expiresAt: string | null) => {
    if (!expiresAt) return "";
    try {
      const date = new Date(expiresAt);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-md rounded-xl p-6 shadow-xl relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 text-xl font-bold"
          disabled={isLoading}
        >
          ✕
        </button>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Verify Your Email
          </h2>
          <p className="text-sm text-gray-600">
            We've sent a 6-digit OTP to
          </p>
          <p className="text-sm font-semibold text-gray-800 mt-1">{email}</p>
        </div>

        {/* OTP Input Fields */}
        <div className="flex justify-center gap-2 mb-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={index === 0 ? handlePaste : undefined}
              className="w-12 h-14 text-center text-xl font-semibold border-2 rounded-lg focus:border-green-600 focus:ring-2 focus:ring-green-500 outline-none"
              disabled={isLoading}
            />
          ))}
        </div>

        {/* Info Messages */}
        {reusedExistingOtp && (
          <p className="text-xs text-blue-600 text-center mb-2">
            Using existing OTP (valid for 10 minutes)
          </p>
        )}
        {otpExpiresAt && (
          <p className="text-xs text-gray-500 text-center mb-2">
            OTP expires at {formatExpiryTime(otpExpiresAt)}
          </p>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
            <p className="text-red-600 text-sm text-center">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={otp.join("").length !== 6 || isLoading}
          className={`w-full py-3 rounded-lg font-semibold text-white transition ${
            otp.join("").length === 6 && !isLoading
              ? "bg-green-600 hover:bg-green-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          {isLoading ? "Verifying..." : "Verify OTP"}
        </button>

        {/* Resend Option */}
        <p className="text-center text-sm text-gray-600 mt-4">
          Didn't receive OTP?{" "}
          <button
            onClick={onClose}
            className="text-green-600 hover:text-green-700 font-semibold underline"
            disabled={isLoading}
          >
            Register again to resend
          </button>
        </p>
      </div>
    </div>
  );
}

