import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (password: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[350px] rounded-xl p-6 shadow-lg relative">

        {/* X Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-600 text-lg"
        >
          ✕
        </button>

        <h2 className="text-xl font-semibold text-[#A81411] mb-4 text-center">
          Enter Current Password
        </h2>

        <div className="relative mb-4">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Current Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg pr-10"
          />

          <div
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-600"
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </div>
        </div>

        <div className="flex justify-between gap-3">
          <button
            className="flex-1 bg-gray-400 text-white py-2 rounded-lg"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="flex-1 bg-[#A81411] text-white py-2 rounded-lg"
            onClick={() => onSubmit(password)}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}
