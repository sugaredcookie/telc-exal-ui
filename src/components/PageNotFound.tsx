import { useNavigate } from "react-router-dom";

export default function PageNotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FCEAEA] to-white flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-white rounded-2xl p-10 shadow-xl border border-[#A81411]/30 text-center">
        
        {/* 404 Text */}
        <h1 className="text-7xl font-extrabold text-[#A81411] mb-4">
          404
        </h1>

        {/* Title */}
        <h2 className="text-2xl font-bold text-[#7E0F0D] mb-3">
          Page Not Found
        </h2>

        {/* Description */}
        <p className="text-gray-600 mb-8">
          Sorry, the page you are looking for doesn’t exist it's in progress.
        </p>

        {/* Action Buttons */}
        <div className="justify-center">
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="px-6 py-3 rounded-xl bg-gray-500 text-white shadow-lg hover:bg-gray-600 transition"
          >
            Go Back
          </button>
{/* 
          <button
            onClick={() => navigate("/")}
            className="px-6 py-3 rounded-xl bg-[#A81411] text-white shadow-lg hover:opacity-90 transition"
          >
            Go to Dashboard
          </button> */}
        </div>
      </div>
    </div>
  );
}
