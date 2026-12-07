import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import { useAuthStore } from "../store/authStore";

/* ----------------------------------------------------
   ZOD VALIDATION SCHEMA
---------------------------------------------------- */
const schema = z.object({
  surname: z.string().min(1, "Surname is required").max(50, "Max 50 characters allowed"),
  firstName: z.string().min(1, "First name is required").max(50, "Max 50 characters allowed"),

  email: z.string()
    .min(1, "Email is required")
    .max(50, "Max 50 characters allowed")
    .email("Enter a valid email"),

  password: z.string().min(1, "Password is required").max(50, "Max 50 characters allowed"),

  dateOfBirth: z.string().min(1, "Date of birth is required").max(50, "Max 50 characters allowed"),

  placeOfBirth: z.string().min(1, "Place of birth is required").max(50, "Max 50 characters allowed"),
  country: z.string().min(1, "Country is required").max(50, "Max 50 characters allowed"),

  gender: z.enum(["Male", "Female", "Other"], {
    message: "Gender is required",
  }),

  contactNo: z.string()
    .min(1, "Phone number is required")
    .max(50, "Max 50 characters allowed"),

  address: z.string().min(1, "Address is required").max(50, "Max 50 characters allowed"),
  motherTongue: z.string().min(1, "Mother tongue is required").max(50, "Max 50 characters allowed"),

  city: z.string().min(1, "City is required").max(50, "Max 50 characters allowed"),
  pincode: z.string().min(1, "Pincode is required").max(50, "Max 50 characters allowed"),

  state: z.string().min(1, "State is required").max(50, "Max 50 characters allowed"),

  examType: z.enum(["Only Written", "Only Speaking", "Complete Exam"], {
    message: "Select exam mode",
  }),

  hasAgreedToTerms: z.boolean().refine((val) => val === true, {
    message: "You must agree to Terms & Conditions",
  }),
});


/* ----------------------------------------------------
   REUSABLE INPUT
---------------------------------------------------- */
function InputField({
  name,
  label,
  register,
  error,
  type = "text",
  readOnly = false
}: {
  name: string;
  label: string;
  register: any;
  error: any;
  type?: string;
  readOnly?: boolean;
}) {
  return (
    <div className="relative w-full">
      <input
        type={type}
        {...register(name)}
        style={{ textTransform: type === "text" ? "uppercase" : "none" }}
        readOnly={readOnly}
        className={`w-full px-4 py-3 pt-6 pb-2 border rounded-lg bg-white 
          focus:outline-none focus:ring-2 focus:ring-green-600 text-black
          ${error ? "border-red-500" : "border-gray-300"}
          ${readOnly ? "bg-gray-100 cursor-not-allowed" : ""}`}
      />
      <label
        className={`absolute left-4 transition-all duration-200 pointer-events-none
        ${true ? "top-1 text-xs text-gray-500" : "top-3 text-sm text-gray-700"}`}
      >
        {label}
      </label>

      {error && <p className="text-red-600 text-xs mt-1">{error.message}</p>}
    </div>
  );
}

/* ----------------------------------------------------
   MAIN FORM
---------------------------------------------------- */
export default function ExamRegistrationForm() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const { user } = useAuthStore();

  // Extract scheduledExamId from URL
  const scheduledExamId = params.get("scheduledExamId") || "";
  const userid = localStorage.getItem("user");

  // State for exam details
  const [examDetails, setExamDetails] = useState<any>(null);
  const [loadingExam, setLoadingExam] = useState(true);
  const [seatsFull, setSeatsFull] = useState(false);
  const [isCompleteFull, setIsCompleteFull] = useState(false);
  const [isSpeakingFull, setIsSpeakingFull] = useState(false);
  const [showMoreTerms, setShowMoreTerms] = useState(false);

  /* ----- React Hook Form Setup ----- */
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      surname: "",
      firstName: "",
      email: "",
      // password: "",
      dateOfBirth: "",
      placeOfBirth: "",
      country: "",
      gender: undefined as any,
      contactNo: "",
      address: "",
      motherTongue: "",
      city: "",
      pincode: "",
      state: "",
      examType: undefined as any,
      hasAgreedToTerms: false,
    },
  });

  /* ----- Fetch Student Data on Mount ----- */
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        if (!userid) {
          toast.error("User not authenticated");
          return;
        }

        // Token is automatically added by axios interceptor
        const response = await apiClient.get(
          `${API_ENDPOINTS.getStudentById}/${userid}`
        );

        if (response?.data?.success && response.data.data) {
          const studentData = response.data.data;

          // Populate core identity fields
          setValue("surname", studentData.surname || "");
          setValue("firstName", studentData.firstName || "");
          setValue("email", studentData.emailID || "");
          setValue("dateOfBirth", studentData.dateOfBirth?.split("T")[0] || "");
          setValue("placeOfBirth", studentData.placeOfBirth || "");
          setValue("gender", studentData.gender || "");

          // Populate address / ExamRegister fields if present
          setValue("address", studentData.address || "");
          setValue("motherTongue", studentData.motherTongue || "");
          setValue("city", studentData.city || "");
          setValue("state", studentData.state || "");
          setValue("country", studentData.country || "");
          setValue("pincode", studentData.pincode || "");
          setValue("contactNo", studentData.contactNo || "");

          toast.success("Student data loaded!");
        } else {
          toast.error("Failed to load student data");
        }
      } catch (err: any) {
        console.error("Error fetching student data:", err);
        toast.error(err.response?.data?.message || "Error loading student data");
      }
    };

    fetchStudentData();
  }, [user?.studentID, setValue]);

  /* ----- Fetch Exam Details on Mount ----- */
  useEffect(() => {
    const fetchExamDetails = async () => {
      try {
        if (!scheduledExamId) {
          toast.error("Exam schedule not found.");
          setLoadingExam(false);
          return;
        }

        // Token is automatically added by axios interceptor
        const response = await apiClient.get(
          `${API_ENDPOINTS.getScheduledExams}/${scheduledExamId}`
        );

        if (response?.data) {
          const examData = response.data;
          setExamDetails(examData);

          // Check if seats are full for both types
          const completeFull = examData.intakeCompleteWritten <= 0;
          const speakingFull = examData.intakeSpeaking <= 0;

          setIsCompleteFull(completeFull);
          setIsSpeakingFull(speakingFull);

          if (completeFull && speakingFull) {
            setSeatsFull(true);
            toast.error("Seats are full for this course.");
          } else if (completeFull) {
            toast.error("Seats are full for complete exam.");
          } else if (speakingFull) {
            toast.error("Seats are full for speaking exam.");
          }
        } else {
          toast.error("Failed to load exam details");
        }
      } catch (err: any) {
        console.error("Error fetching exam details:", err);
        toast.error(err.response?.data?.message || "Error loading exam details");
      } finally {
        setLoadingExam(false);
      }
    };

    fetchExamDetails();
  }, [scheduledExamId]);

  /* ----- File State ----- */
  const [files, setFiles] = useState<Record<string, File | null>>({
    partialExamProof: null,
    photo: null,
    signature: null,
    idProof: null,
    consentForm: null,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      toast.error("File size must be less than 1MB");
      return;
    }
    setFiles({ ...files, [e.target.name]: file });
  };

  // Helper: Convert File to Base64 (keep full data URL so backend can detect MIME/extension)
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Keep full data URL: "data:image/png;base64,...."
        resolve(result);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Build payload for StudentsController (profile + exam register data)
  const buildStudentPayload = (data: any) => {
    const payload: Record<string, any> = {};

    payload.surname = data.surname;
    payload.firstName = data.firstName;
    payload.emailID = data.email;
    // payload.password = data.password;
    payload.dateOfBirth = data.dateOfBirth || "";
    payload.placeOfBirth = data.placeOfBirth;
    payload.gender = data.gender;
    payload.contactNo = data.contactNo || "";
    payload.address = data.address;
    payload.motherTongue = data.motherTongue;
    payload.city = data.city;
    payload.state = data.state;
    payload.country = data.country;
    payload.pincode = data.pincode;

    return payload;
  };

  // Build payload for RegistrationsController (exam registration only)
  const buildRegistrationPayload = async (data: any) => {
    const payload: Record<string, any> = {};

    // Add studentID from logged-in user
    if (userid) {
      payload.studentID = userid;
    }

    // Add scheduledExamID from URL parameters
    if (scheduledExamId) {
      payload.scheduledExamID = scheduledExamId;
    }

    // Add registration status
    payload.registrationStatus = "Pending";

    // Map examType: "Only Written" → "complete", "Only Speaking" → "partial", "Complete Exam" → "complete"
    const examTypeMap: Record<string, string> = {
      "Only Written": "complete",
      "Only Speaking": "partial",
      "Complete Exam": "complete",
    };

    payload.examType = examTypeMap[data.examType] || "complete";

    // Add file data (full data URL) + original file names
    if (files.partialExamProof) {
      const base64 = await fileToBase64(files.partialExamProof);
      payload.partialExamProof = base64;
      payload.partialExamProofFileName = files.partialExamProof.name;
    } else {
      payload.partialExamProof = "";
      payload.partialExamProofFileName = "";
    }

    if (files.photo) {
      const base64 = await fileToBase64(files.photo);
      payload.photo = base64;
      payload.photoFileName = files.photo.name;
    } else {
      payload.photo = "";
      payload.photoFileName = "";
    }

    if (files.signature) {
      const base64 = await fileToBase64(files.signature);
      payload.signature = base64;
      payload.signatureFileName = files.signature.name;
    } else {
      payload.signature = "";
      payload.signatureFileName = "";
    }

    if (files.idProof) {
      const base64 = await fileToBase64(files.idProof);
      payload.idProof = base64;
      payload.idProofFileName = files.idProof.name;
    } else {
      payload.idProof = "";
      payload.idProofFileName = "";
    }

    if (files.consentForm) {
      const base64 = await fileToBase64(files.consentForm);
      payload.consentForm = base64;
      payload.consentFormFileName = files.consentForm.name;
    } else {
      payload.consentForm = "";
      payload.consentFormFileName = "";
    }

    // Add boolean field
    payload.hasAgreedToTerms = data.hasAgreedToTerms === true;

    // Add optional fields
    payload.paymentReceipt = "";
    payload.admitCardPath = "";
    payload.resultPath = "";

    return payload;
  };

  const onSubmit = async (data: any) => {
    try {
      // Check if user is logged in
      if (!userid) {
        toast.error("User not authenticated. Please log in first.");
        return;
      }

      // Check if scheduledExamId is present
      if (!scheduledExamId) {
        toast.error("Exam schedule not found. Please select from exam calendar.");
        return;
      }

      if (!files.consentForm) {
        toast.error("Please download, sign and upload the Candidate Consent/Undertaking form.");
        return;
      }

      // 1) Update student profile/exam-register data via StudentsController
      const studentPayload = buildStudentPayload(data);
      await apiClient.put(`${API_ENDPOINTS.updateStudent}/${userid}`, studentPayload);

      // 2) Create exam registration via RegistrationsController
      const registrationPayload = await buildRegistrationPayload(data);
      const response = await apiClient.post(API_ENDPOINTS.ExamRegistrations, registrationPayload);

      toast.success("Registration submitted successfully!");
      console.log("Student payload sent:", studentPayload);
      console.log("Registration payload sent:", registrationPayload);
      console.log("Registration response:", response.data);
    } catch (err: any) {
      console.error("Submission error:", err.response?.data || err.message);
      const errorMsg = err.response?.data?.errors
        ? Object.entries(err.response.data.errors)
          .map(([key, msgs]: any) => `${key}: ${msgs.join(", ")}`)
          .join("\n")
        : err.response?.data?.message || "Submission failed!";

      // Check if the error is about seats being full
      if (errorMsg.includes("Seats are full")) {
        setSeatsFull(true);
      }

      toast.error(errorMsg);
    }
  };

  const examType = watch("examType");
  const formValues = watch();

  const handlePrintPreview = () => {
    // Optional: log current form state for debugging
    console.log("Current form values:", formValues);
    window.print();
  };

  return (
    <div className="min-h-screen  w-full bg-white">
      {/* LEFT IMAGE */}
      {/* <div className="hidden md:flex md:w-1/2 bg-gray-100">
        <img
          src="https://images.pexels.com/photos/3184328/pexels-photo-3184328.jpeg"
          className="w-full h-full object-cover"
          alt="Exam"
        />
      </div> */}

      {/* RIGHT FORM */}
      <div className="w-full  items-center justify-center p-4 sm:p-6 md:p-12 overflow-y-auto">
        <div className="w-full ">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-2 sm:mb-3 md:mb-4">Exam Registration</h1>
          <p className="text-center text-gray-600 mb-6 sm:mb-8 md:mb-10 text-sm sm:text-base">Fill details to complete your registration</p>

          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
            {/* PERSONAL DETAILS */}
            <InputField name="surname" label="Surname" register={register} error={errors.surname} />
            <InputField name="firstName" label="First Name" register={register} error={errors.firstName} />

            <InputField type="email" name="email" label="Email ID" register={register} error={errors.email} />
            {/* <InputField type="password" name="password" label="Password" register={register} error={errors.password} /> */}

            <InputField type="date" name="dateOfBirth" label="Date of Birth" register={register} error={errors.dateOfBirth} />

            <InputField name="placeOfBirth" label="Place of Birth" register={register} error={errors.placeOfBirth} />
            <InputField name="country" label="Country" register={register} error={errors.country} />

            {/* GENDER */}
            <div>
              <select
                {...register("gender")}
                className={`w-full px-4 py-3 border rounded-lg bg-white ${errors.gender ? "border-red-500" : "border-gray-300"
                  }`}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && typeof errors.gender.message === "string" && (
                <p className="text-red-600 text-xs">{errors.gender.message}</p>
              )}
            </div>

            {/* CONTACT */}
            <InputField
              name="contactNo"
              label="Contact Number"
              register={register}
              error={errors.contactNo}
            />

            <InputField name="address" label="Address" register={register} error={errors.address} />
            <InputField name="motherTongue" label="Mother Tongue" register={register} error={errors.motherTongue} />

            <InputField name="city" label="City" register={register} error={errors.city} />
            <InputField name="pincode" label="Pincode" register={register} error={errors.pincode} />

            <InputField name="state" label="State" register={register} error={errors.state} />

            {/* EXAM MODE */}
            <div className="col-span-2">
              <p className="font-medium">Partial exam / Complete exam?</p>

              {["Only Written", "Only Speaking", "Complete Exam"].map((mode) => {
                const isDisabled =
                  (mode === "Only Speaking" && isSpeakingFull) ||
                  ((mode === "Only Written" || mode === "Complete Exam") && isCompleteFull);

                return (
                  <label key={mode} className={`flex items-center gap-3 mt-2 ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}`}>
                    <input
                      type="radio"
                      value={mode}
                      {...register("examType")}
                      disabled={isDisabled}
                    />
                    {mode}
                    {isDisabled && (
                      <span className="text-red-500 text-sm">
                        {mode === "Only Speaking" ? "(Seats full for speaking exam)" : "(Seats full for complete exam)"}
                      </span>
                    )}
                  </label>
                );
              })}

              {errors.examType && typeof errors.examType.message === "string" && (
                <p className="text-red-600 text-xs">{errors.examType.message}</p>
              )}
            </div>

            {/* CONDITIONAL UPLOAD */}
            {(examType === "Only Written" || examType === "Only Speaking") && (
              <div className="col-span-2">
                <label>Upload Partial Exam Result (1MB)</label>
                <input type="file" name="partialExamProof" onChange={handleFileChange} className="w-full border p-2 rounded-lg" />
              </div>
            )}

            {/* FILE UPLOADS */}
            <div className="col-span-2 bg-gray-50 border border-dashed border-gray-300 p-4 rounded-xl mb-2">
              <h3 className="font-semibold text-gray-800 text-sm mb-1">Candidate Undertaking / Consent Form</h3>
              <p className="text-xs text-gray-600 mb-2">
                Please download the blank Candidate Undertaking form below, fill in your details (including Candidate Signature, Name, Date & Place), and upload the signed copy.
              </p>
              <a
                href="/TELC_Candidate_Undertaking.pdf"
                download="TELC_Candidate_Undertaking.pdf"
                className="inline-flex items-center text-xs font-semibold text-green-600 hover:text-green-800 underline"
              >
                Download Candidate Undertaking PDF
              </a>
            </div>

            <div className="col-span-2">
              <label className="font-medium">Upload Signed Candidate Undertaking (Required, 1MB, PDF/Image) <span className="text-red-500">*</span></label>
              <input type="file" name="consentForm" onChange={handleFileChange} className="w-full border p-2 rounded-lg mt-1" />
            </div>

            <div className="col-span-2">
              <label>Upload Photo (1MB)</label>
              <input type="file" name="photo" onChange={handleFileChange} className="w-full border p-2 rounded-lg" />
            </div>

            <div className="col-span-2">
              <label>Upload Signature (1MB)</label>
              <input type="file" name="signature" onChange={handleFileChange} className="w-full border p-2 rounded-lg" />
            </div>

            <div className="col-span-2">
              <label>Upload ID Proof (1MB)</label>
              <input type="file" name="idProof" onChange={handleFileChange} className="w-full border p-2 rounded-lg" />
            </div>

            {/* TERMS */}
            {/* <div className="col-span-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" {...register("hasAgreedToTerms")} />
                 I declare that I have read and understood the examination guidelines and agree to comply with them in full.
              </label>
              {errors.hasAgreedToTerms && (
                <p className="text-red-600 text-xs">{errors.hasAgreedToTerms.message}</p>
              )}
            </div> */}
            <div className="col-span-2 space-y-2">
              {/* Toggle Button */}
              <button
                type="button"
                onClick={() => setShowMoreTerms((prev: boolean) => !prev)}
                className="text-xs text-blue-500 underline"
              >
                {showMoreTerms ? "Hide Terms and Conditions" : "Read Terms and Conditions"}
              </button>

              {/* Animated Terms Box */}
              <div
                className={`overflow-hidden transition-all duration-500 ease-in-out 
      ${showMoreTerms ? "max-h-[1500px] opacity-100" : "max-h-0 opacity-0"}
    `}
              >
                <div className="text-xs text-gray-700 space-y-2 border p-3 rounded bg-gray-50 mt-2">

                  <p>
                    I am aware that I am expected to  be at the exam centre exactly one hour before the scheduled examination time. I understand that I will not be allowed to take the exam if I come once the exam instructions begin.
                  </p>

                  <p>
                    I am aware that I must present a valid official identity proof in original with a recent photograph before the examination commences. Photocopy will not be accepted.
                  </p>

                  <p>
                    I certify that the information provided by me during registration is complete, true and accurate. Failure to provide accurate and complete information may cause my application to be rejected.
                  </p>

                  <p>
                    I understand that I may bring pencils, pens, pencil sharpener and eraser in a transparent pouch only into the preparation room for the oral examination if applicable. Water is only allowed in transparent bottles without labels. Items of personal hygiene such as paper tissues are also permitted. Devices which are able to save, display or transmit information and/or which can be connected to the internet (e.g. mobile phones, wearables such as smartwatches or glasses) are not permissible, irrespective of whether or not these devices display such information.
                  </p>

                  <p>
                    I am aware that I must not cheat during the examination. Cheating or attempted cheating leads to expulsion from the examination. I understand that if any other person attempts to take the examination in my place, both I and such person will be expelled from the exam. It can lead to debarment from future TELC exams and necessary legal action.
                  </p>

                  <p>
                    I will abide by the TELC regulations and instructions given by the exam centre coordinators, invigilators and examiners.
                  </p>

                  <p>
                    I understand that only if I successfully pass the TELC examination, will I receive a certificate. If I do not pass the examination, I will receive only a result sheet.
                  </p>

                  <p>
                    I understand that appeals and applications for results review can be made once only within the first six weeks after notification of the examination results (the date on the certificate or the results sheet) in writing, using the application form provided on the TELC website www.telc.net. Incase of a third party appeal or application for a review, I will provide a written permission.
                  </p>

                  <p>
                    I understand that the exam centre has duly informed me of the exact date and time upon registration and will not issue any further reminder, unless the schedule has changed for a valid reason.
                  </p>

                  <p>
                    I consent that my data be used for the examination and evaluation process.
                  </p>

                </div>
              </div>
              {/* Checkbox */}
              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" {...register("hasAgreedToTerms")} className="mt-1" />
                <span className="text-sm leading-5">
                  I declare that I have read and understood the examination guidelines and agree to comply with them in full.
                </span>
              </label>

              {errors.hasAgreedToTerms && (
                <p className="text-red-600 text-xs">{errors.hasAgreedToTerms.message}</p>
              )}
            </div>


            {/* SUBMIT */}
            <div className="col-span-2">
              {/* PREVIEW & PRINT BUTTON */}
              <button
                type="button"
                onClick={handlePrintPreview}
                className="w-full mb-3 bg-white border border-green-600 text-green-600 py-3 rounded-lg hover:bg-green-50"
              >
                Preview &amp; Print
              </button>

              {seatsFull ? (
                <div className="w-full bg-red-600 text-white py-3 rounded-lg text-center">
                  Seats are full for this course.
                </div>
              ) : (
                
                <button
                  type="submit"
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700"
                  disabled={loadingExam}
                >
                  {loadingExam ? "Loading..." : "Submit Registration"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
