import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import clgimg from "../../assets/collegeimage.jpg";
import { useApiUpdate } from "../../services/api/useApiUpdate";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import toast from 'react-hot-toast';

export default function AdminLogin() {

  // this field can be either username or email; backend receives it as "identifier"
  const [identifier, setIdentifier] = useState("");

  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const { update, isLoading, error } = useApiUpdate<Record<string, unknown>>();

  const handleLogin = async (e: React.FormEvent) => {

    e.preventDefault();
    try {
      const data = { identifier, password };
      const res = await update({ endpoint: API_ENDPOINTS.adminlogin, data, method: 'post' });
      console.log("admin resposne", res);

      // Try common token fields returned by APIs
      const token = res?.token || res?.accessToken || res?.admin_token || res?.tokenData || res;

      if (token) {
        // Use centralized token service
        const { setToken } = await import('../../services/auth/tokenService');
        const resAny = res as any;
        setToken(token, "admin", {
          admin_name: resAny?.fullName,          
          role: resAny?.role,                    
          user: resAny?.adminUserId,            
        });

        toast.success('Login successful');
        navigate("/admin/dashboard");

      } else {
        toast.error("Login failed: invalid response from server");
      }
    } catch (err: unknown) {
      console.error(err);
      // ✅ Extract Axios error message
      let message = "Login failed. Please check your credentials or try again.";

      if (err && typeof err === "object" && "response" in err) {
        const axiosErr = err as any;
        if (axiosErr.response?.data) {
          message = axiosErr.response.data; // backend sends string
        } else if (axiosErr.message) {
          message = axiosErr.message; // fallback
        }
      }

      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen flex">

      {/* LEFT SIDE IMAGE */}
      <div className="hidden md:flex md:w-1/2 bg-gray-100">
        <img
          src={clgimg}
          alt="Admin Background"
          className="w-full h-full object-cover"
        />
      </div>

      {/* RIGHT SIDE FORM */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">

          <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
            Admin Portal
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Secure access for administrators
          </p>

          <form onSubmit={handleLogin} className="space-y-6">

            {/* IDENTIFIER (username or email) */}
            <div className="relative">
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-4 py-3 pt-6 pb-2 border border-gray-300 rounded-lg 
                focus:outline-none focus:ring-2 focus:ring-orange-500 
                focus:border-transparent transition duration-200 text-black"
                required
              />
              <label
                className={`absolute left-4 transition-all duration-200 pointer-events-none 
                ${identifier ? "top-1 text-xs text-gray-500" : "top-3 text-sm text-gray-700"}`}
              >
                Username or Email
              </label>
            </div>

            {/* PASSWORD */}
            {/* <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pt-6 pb-2 border border-gray-300 rounded-lg 
                focus:outline-none focus:ring-2 focus:ring-orange-500 
                focus:border-transparent transition duration-200 text-black"
                required
              />
              <label
                className={`absolute left-4 transition-all duration-200 pointer-events-none 
                ${password ? "top-1 text-xs text-gray-500" : "top-3 text-sm text-gray-700"}`}
              >
                Password
              </label>
            </div> */}
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pt-6 pb-2 border border-gray-300 rounded-lg 
    focus:outline-none focus:ring-2 focus:ring-orange-500 
    focus:border-transparent transition duration-200 text-black pr-10"
                required
              />

              <label
                className={`absolute left-4 transition-all duration-200 pointer-events-none 
    ${password ? "top-1 text-xs text-gray-500" : "top-3 text-sm text-gray-700"}`}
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
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full bg-[rgb(242,129,0)] text-white py-3 rounded-lg font-semibold transition duration-200 shadow-lg ${isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:bg-orange-700'}`}
            >
              {isLoading ? 'Signing in…' : 'Sign In'}
            </button>

          </form>
          {/* Footer */}


        </div>
      </div>
    </div>
  );
}
