import { useState } from "react";
import { Eye, EyeOff, Home } from "lucide-react";
import collegeImage from "../assets/collegeimage.jpg";
import { Link, useNavigate } from "react-router-dom";
import { useApiUpdate } from "../services/api/useApiUpdate";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import toast from "react-hot-toast";
import OtpVerificationModal from "../components/OtpVerificationModal";

// ZOD SCHEMA
import { RegisterSchema } from "../validations/registerValidation";

/* -------------------- REUSABLE INPUT FIELD -------------------- */
function InputField({
  name,
  label,
  value,
  onChange,
  type = "text",
  error,
}: any) {
  const [showPassword, setShowPassword] = useState(false);
  const inputType =
    type === "password" ? (showPassword ? "text" : "password") : type;

  const handleInput = (e: React.FormEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    if (type === "date" && name === "dateOfBirth" && target.value) {
      const parts = target.value.split("-");
      if (parts[0] && parts[0].length > 4) {
        parts[0] = parts[0].slice(0, 4);
        target.value = parts.join("-");
      }
    }
    onChange(e as any);
  };

  return (
    <div className="relative">
      <input
        type={inputType}
        name={name}
        value={value}
        onChange={type === "date" && name === "dateOfBirth" ? undefined : onChange}
        onInput={type === "date" && name === "dateOfBirth" ? handleInput : undefined}
        className={`w-full px-4 py-3 pt-6 pb-2 border rounded-lg
          ${error ? "border-red-500" : "border-black"}
          focus:ring-2 focus:ring-green-500`}
      />

      <label
        className={`absolute left-4 transition-all duration-200 ${value ? "top-1 text-xs" : "top-3 text-sm"
          } ${error ? "text-red-500" : "text-black"}`}
      >
        {label}
      </label>
      {type === "password" && (
        <div
          className="absolute right-3 top-3 cursor-pointer text-gray-600"
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const { update, isLoading, error } = useApiUpdate<Record<string, unknown>>();
  const { update: sendOtp, isLoading: isSendingOtp, error: sendOtpError } = useApiUpdate<Record<string, unknown>>();
  const { update: verifyOtp, isLoading: isVerifyingOtp, error: verifyOtpError } = useApiUpdate<Record<string, unknown>>();

  const [formData, setFormData] = useState({
    surname: "",
    firstName: "",
    emailID: "",
    dateOfBirth: "",
    placeOfBirth: "",
    gender: "",
    CountryCode: "",
    contactNo: "",
    password: "",
    // address: "",
    // motherTongue: "",
    // city: "",
    // state: "",
    // country: "",
    // pincode: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpData, setOtpData] = useState<{
    email: string;
    otpExpiresAt: string | null;
    reusedExistingOtp: boolean;
  } | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  // const handleChange = (
  //   e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  // ) => {
  //   const { name, value } = e.target;
  //   const uppercaseFields = ["surname", "firstName", "placeOfBirth", "address", "motherTongue", "city", "state", "country"];

  //   setFormData({
  //     ...formData,
  //     [name]: uppercaseFields.includes(name) ? value.toUpperCase() : value,
  //   });

  //   setErrors((prev) => ({ ...prev, [name]: "" }));
  // };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    const uppercaseFields = [
      "surname",
      "firstName",
      "placeOfBirth",
      "address",
      "motherTongue",
      "city",
      "state",
      "country",
    ];

    let finalValue = value;

    // 🔒 Lock year to 4 digits for dateOfBirth
    if (name === "dateOfBirth" && value) {
      const parts = value.split("-"); // YYYY-MM-DD

      if (parts[0]?.length > 4) {
        parts[0] = parts[0].slice(0, 4);
        finalValue = parts.join("-");
      }
    }

    setFormData({
      ...formData,
      [name]: uppercaseFields.includes(name)
        ? finalValue.toUpperCase()
        : finalValue,
    });

    setErrors((prev) => ({ ...prev, [name]: "" }));

    // Reset email verification if email changes
    if (name === "emailID") {
      setIsEmailVerified(false);
    }
  };


  const submitForm = async () => {
    try {
      const payload = {
        ...formData,
      };

      const response = await update({
        endpoint: API_ENDPOINTS.createStudent,
        data: payload,
        method: "post",
      }) as any;

      if (response?.success) {
        toast.success(response.message || "Registration successful!");
        navigate("/login");
      } else {
        toast.error(response?.message || "Registration failed!");
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || error || "Registration failed!";
      toast.error(errorMessage);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Extra age validation to mirror backend (must be >= 18 years)
    if (formData.dateOfBirth) {
      const today = new Date();
      const dob = new Date(formData.dateOfBirth);
      let age = today.getFullYear() - dob.getFullYear();
      const m = today.getMonth() - dob.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
        age--;
      }
      if (age < 18) {
        setErrors(prev => ({
          ...prev,
          dateOfBirth: "You must be at least 18 years old to register.",
        }));
        toast.error("You must be at least 18 years old to register.");
        return;
      }
    }

    const validation = RegisterSchema.safeParse(formData);

    if (!validation.success) {
      const newErrors: Record<string, string> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        newErrors[field] = issue.message;
      });
      setErrors(newErrors);
      return;
    }

    // Check if email is verified
    if (!isEmailVerified) {
      // Send OTP and show modal
      await handleSendEmailOtp();
      return;
    }

    // Email is verified, proceed with registration
    await submitForm();
  };

  const handleSendEmailOtp = async () => {
    const email = formData.emailID.trim();
    if (!email) {
      toast.error("Please enter an email address first");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const response = await sendOtp({
        endpoint: API_ENDPOINTS.sendEmailOtp,
        data: {
          EmailID: email,
        },
        method: "post",
      }) as any;

      if (response?.success) {
        if (response.alreadyVerified) {
          setIsEmailVerified(true);
          toast.success("Email is already verified!");
        } else {
          setOtpData({
            email: email.toLowerCase(),
            otpExpiresAt: response.otpExpiresAtUtc || null,
            reusedExistingOtp: response.reusedExistingOtp || false,
          });
          setShowOtpModal(true);
          toast.success(response.message || "OTP sent to your email!");
        }
      } else {
        toast.error(response?.message || "Failed to send OTP!");
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || sendOtpError || "Failed to send OTP!";
      toast.error(errorMessage);
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    if (!otpData) return;

    if (!otp || otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const response = await verifyOtp({
        endpoint: API_ENDPOINTS.verifyEmailOtp,
        data: {
          EmailID: otpData.email,
          OTP: otp,
        },
        method: "post",
      }) as any;

      if (response?.success) {
        toast.success(response.message || "Email verified successfully!");
        setIsEmailVerified(true);
        setShowOtpModal(false);
        setOtpData(null);
        // Proceed with form submission
        await submitForm();
      } else {
        toast.error(response?.message || "OTP verification failed!");
      }
    } catch (err: any) {
      // Extract error message from axios error response
      const errorMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        verifyOtpError ||
        "OTP verification failed!";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">

      {/* LEFT IMAGE */}
      <div className="hidden md:flex md:w-1/2">
        <img src={collegeImage} alt="College" className="w-full h-full object-cover" />
      </div>

      {/* RIGHT FORM */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-3xl">

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-2 text-black">
            Create Account
          </h1>
          <p className="text-center text-black mb-6 sm:mb-8 md:mb-10 text-sm sm:text-base">
            Student Registration Form
          </p>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6">

            {/* NAME FIELDS */}
            <InputField
              name="surname"
              label="Surname (as per passport)"
              value={formData.surname}
              onChange={handleChange}
              error={errors.surname}
            />

            <InputField
              name="firstName"
              label="First Name (as per passport)"
              value={formData.firstName}
              onChange={handleChange}
              error={errors.firstName}
            />

            {/* EMAIL FIELD */}
            <div className="relative col-span-1 md:col-span-2">
              <input
                type="text"
                name="emailID"
                value={formData.emailID}
                onChange={handleChange}
                className={`w-full px-4 py-3 pt-6 pb-2 border rounded-lg 
                  ${errors.emailID ? "border-red-500" : "border-black"}
                  focus:ring-2 focus:ring-green-500`}
              />

              <label
                className={`absolute left-4 transition-all duration-200 ${formData.emailID ? "top-1 text-xs" : "top-3 text-sm"
                  } ${errors.emailID ? "text-red-500" : "text-black"}`}
              >
                Email ID
              </label>

              <button
                type="button"
                className={`absolute right-3 top-1/2 -translate-y-1/2 text-white px-3 py-1 text-sm rounded-md ${
                  isEmailVerified ? 'bg-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                }`}
                onClick={handleSendEmailOtp}
                disabled={isEmailVerified}
              >
                {isEmailVerified ? "Verified" : "Verify"}
              </button>

              {errors.emailID && <p className="text-red-500 text-xs mt-1">{errors.emailID}</p>}
            </div>

            <InputField
              type="date"
              name="dateOfBirth"
              label="Date of Birth (as per passport)"
              value={formData.dateOfBirth}
              onChange={handleChange}
              error={errors.dateOfBirth}
            />

            <InputField
              name="placeOfBirth"
              label="Place of Birth (as per passport)"
              value={formData.placeOfBirth}
              onChange={handleChange}
              error={errors.placeOfBirth}
            />

            {/* GENDER */}
            <div className="relative">
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={`w-full px-4 py-4 border rounded-lg bg-white 
                  ${errors.gender ? "border-red-500" : "border-black"}`}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>

              <label className="absolute left-4 -top-3 text-xs px-1 text-black bg-white">
                Gender
              </label>

              {errors.gender && <p className="text-red-500 text-xs mt-1">{errors.gender}</p>}
            </div>

            {/* PASSWORD */}
            <InputField
              type="password"
              name="password"
              label="Password"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
            />

            {/* COUNTRY CODE AND CONTACT NUMBER IN ONE ROW */}
            <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">

              {/* COUNTRY CODE DROPDOWN */}
              <div className="relative">
                <select
                  name="CountryCode"
                  value={formData.CountryCode}
                  onChange={handleChange}
                  className={`w-full px-4 py-4 border rounded-lg bg-white
                    ${errors.CountryCode ? "border-red-500" : "border-black"}
                    focus:ring-2 focus:ring-green-500`}
                >
                  <option value="">Select Country Code</option>
                  <option value="+90">+90 (Turkey)</option>
                  <option value="+91">+91 (India)</option>
                  <option value="+92">+92 (Pakistan)</option>
                  <option value="+93">+93 (Afghanistan)</option>
                  <option value="+94">+94 (Sri Lanka)</option>
                </select>

                <label className="absolute left-4 -top-3 text-xs px-1 text-black bg-white">
                  Country Code
                </label>

                {errors.CountryCode && <p className="text-red-500 text-xs mt-1">{errors.CountryCode}</p>}
              </div>

              {/* CONTACT NUMBER */}
              <div className="relative md:col-span-2">
                <input
                  type="number"
                  name="contactNo"
                  value={formData.contactNo}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 pt-6 pb-2 border rounded-lg
                    ${errors.contactNo ? "border-red-500" : "border-black"}
                    focus:ring-2 focus:ring-green-500`}
                />

                <label
                  className={`absolute left-4 transition-all duration-200 ${formData.contactNo ? "top-1 text-xs" : "top-3 text-sm"
                    } ${errors.contactNo ? "text-red-500" : "text-black"}`}
                >
                  Contact Number
                </label>

                {/* <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-blue-600 text-white px-3 py-1 text-sm rounded-md"
                >
                  Verify
                </button> */}

                {errors.contactNo && <p className="text-red-500 text-xs mt-1">{errors.contactNo}</p>}
              </div>
            </div>

            {/* ADDRESS & PROFILE FIELDS */}

            {/* <InputField
              name="address"
              label="Address"
              value={formData.address}
              onChange={handleChange}
              error={errors.address}
            /> */}


            {/* <InputField
              name="motherTongue"
              label="Mother Tongue"
              value={formData.motherTongue}
              onChange={handleChange}
              error={errors.motherTongue}
            /> */}


            {/* <InputField
              name="city"
              label="City"
              value={formData.city}
              onChange={handleChange}
              error={errors.city}
            /> */}


            {/* <InputField
              name="state"
              label="State"
              value={formData.state}
              onChange={handleChange}
              error={errors.state}
            /> */}

            {/* <InputField
              name="country"
              label="Country"
              value={formData.country}
              onChange={handleChange}
              error={errors.country}
            /> */}


            {/* <InputField
              name="pincode"
              label="Pincode"
              value={formData.pincode}
              onChange={handleChange}
              error={errors.pincode}
            /> */}

            {/* SUBMIT BUTTON */}
            <div className="col-span-1 md:col-span-2">
              <button
                type="submit"
                className={`w-full bg-green-600 text-white py-3 rounded-lg font-semibold shadow-lg transition 
                ${isLoading ? "opacity-60 cursor-not-allowed" : "hover:bg-green-700"}`}
              >
                {isLoading ? "Creating Account…" : "Create Account"}
              </button>

              <div className="mt-4 text-center space-y-2">
                <Link
                  to="/login"
                  className="inline-block w-full py-3 rounded-lg font-semibold border border-green-600 text-green-600 hover:bg-green-50"
                >
                  Already have an account? Login
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center justify-center gap-2 w-full py-2 text-sm font-medium
                  border border-black rounded-lg text-black hover:bg-gray-100"
                >
                  <Home size={16} />
                  <span>Go to Home</span>
                </Link>

              </div> 

            </div>

          </form>
        </div>
      </div>

      {/* OTP Verification Modal */}
      {showOtpModal && otpData && (
        <OtpVerificationModal
          email={otpData.email}
          onClose={() => {
            setShowOtpModal(false);
            setOtpData(null);
          }}
          onVerify={handleVerifyOtp}
          isLoading={isVerifyingOtp}
          error={verifyOtpError}
          otpExpiresAt={otpData.otpExpiresAt}
          reusedExistingOtp={otpData.reusedExistingOtp}
        />
      )}
    </div>
  );
}
