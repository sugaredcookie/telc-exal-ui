import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileText } from "lucide-react";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import { useAuthStore } from "../store/authStore";


import { useRef } from "react";





/* ----------------------------------------------------
   ZOD VALIDATION SCHEMA
---------------------------------------------------- */
const schema = z.object({
  surname: z.string().min(1, "Surname is required").min(2, "Surname must be at least 2 characters").max(100, "Surname can't exceed 100 characters"),
  firstName: z.string().min(1, "First name is required").min(2, "First name must be at least 2 characters").max(100, "First name can't exceed 100 characters"),

  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address")
    .max(100, "Email can't exceed 100 characters"),
  // password: z.string().min(1, "Password is required"),

  dateOfBirth: z.string().min(1, "Date of birth is required"),

  placeOfBirth: z.string().min(1, "Place of birth is required").min(2, "Place of birth must be at least 2 characters").max(100, "Place of birth can't exceed 100 characters"),
  country: z.string().min(1, "Country is required").min(2, "Country must be at least 2 characters").max(50, "Country can't exceed 50 characters"),

  gender: z.enum(["Male", "Female", "Other"], {
    message: "Gender is required",
  }),

  CountryCode: z.string().min(1, "Country code is required"),
  contactNo: z.string().min(7, "Enter valid phone number").max(15, "Phone number can't exceed 15 digits"),

  address: z.string().min(1, "Address is required").min(3, "Address must be at least 3 characters").max(255, "Address can't exceed 255 characters"),
  motherTongue: z.string().min(1, "Mother tongue is required").min(2, "Mother tongue must be at least 2 characters").max(50, "Mother tongue can't exceed 50 characters"),
  city: z.string().min(1, "City is required").min(2, "City must be at least 2 characters").max(50, "City can't exceed 50 characters"),
  pincode: z.string().min(1, "Pincode is required").min(2, "Pincode must be at least 2 characters").max(10, "Pincode can't exceed 10 characters"),

  state: z.string().min(1, "State is required").min(2, "State must be at least 2 characters").max(50, "State can't exceed 50 characters"),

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
// function InputField({
//   name,
//   label,
//   register,
//   error,
//   type = "text",
//   readOnly = false
// }: {
//   name: string;
//   label: string;
//   register: any;
//   error: any;
//   type?: string;
//   readOnly?: boolean;
// }) {
//   return (
//     <div className="relative w-full">
//       <input
//         type={type}
//         {...register(name)}
//         style={{ textTransform: type === "text" ? "uppercase" : "none" }}
//         readOnly={readOnly}
//         className={`w-full px-4 py-3 pt-6 pb-2 border rounded-lg bg-white 
//           focus:outline-none focus:ring-2 focus:ring-green-600 text-black
//           ${error ? "border-red-500" : "border-gray-300"}
//           ${readOnly ? "bg-gray-100 cursor-not-allowed" : ""}`}
//       />
//       <label
//         className={`absolute left-4 transition-all duration-200 pointer-events-none
//         ${true ? "top-1 text-xs text-gray-500" : "top-3 text-sm text-gray-700"}`}
//       >
//         {label}
//       </label>

//       {error && <p className="text-red-600 text-xs mt-1">{error.message}</p>}
//     </div>
//   );
// }
type Option = {
  label: string;
  value: string;
};
function InputField({
  name,
  label,
  register,
  error,
  type = "text",
  readOnly = false,
  options = [],
  onChange
}: {
  name: string;
  label: string;
  register: any;
  error: any;
  type?: "text" | "number" | "email" | "select" | "date";
  readOnly?: boolean;
  options?: Option[];
  onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
}) {
  const isSelect = type === "select";
  return (
    <div className="relative w-full">
      {isSelect ? (
        <select
          {...register(name)}
          className={`w-full px-4 py-3 pt-6 pb-2 border rounded-lg bg-white
            focus:outline-none focus:ring-2 focus:ring-green-600 text-black
            ${error ? "border-red-500" : "border-black"}`}
        >
          <option value="">Select {label}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          {...register(name, {
            onChange: onChange
          })}
          style={{ textTransform: type === "text" ? "uppercase" : "none" }}
          readOnly={readOnly}
          className={`w-full px-4 py-3 pt-6 pb-2 border rounded-lg bg-white
            focus:outline-none focus:ring-2 focus:ring-green-600 text-black
            ${error ? "border-red-500" : "border-black"}
            ${readOnly ? "bg-gray-100 cursor-not-allowed" : ""}`}
        />
      )}
      {/* Floating Label */}
      <label
        className="absolute left-4 top-1 text-xs text-black pointer-events-none"
      >
        {label}
      </label>

      {error && (<p className="text-red-600 text-xs mt-1">{error.message}</p>)}
    </div>
  );
}

/* ----------------------------------------------------
   MAIN FORM
---------------------------------------------------- */
export default function ExamRegistrationForm() {
  const navigate = useNavigate();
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
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [signaturePreviewUrl, setSignaturePreviewUrl] = useState<string | null>(null);
  const [idProofPreviewUrl, setIdProofPreviewUrl] = useState<string | null>(null);
  const [partialExamProofPreviewUrl, setPartialExamProofPreviewUrl] = useState<string | null>(null);
  const [consentFormPreviewUrl, setConsentFormPreviewUrl] = useState<string | null>(null);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showIdProofModal, setShowIdProofModal] = useState(false);
  const [showPartialExamProofModal, setShowPartialExamProofModal] = useState(false);
  const [showConsentFormModal, setShowConsentFormModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const photoRef = useRef<HTMLInputElement | null>(null);
  const signatureRef = useRef<HTMLInputElement | null>(null);
  const idProofRef = useRef<HTMLInputElement | null>(null);
  const partialExamProofRef = useRef<HTMLInputElement | null>(null);
  const consentFormRef = useRef<HTMLInputElement | null>(null);
  const COUNTRY_CODE_OPTIONS = [
    { label: "+90 (Turkey)", value: "+90" },
    { label: "+91 (India)", value: "+91" },
    { label: "+92 (Pakistan)", value: "+92" },
    { label: "+93 (Afghanistan)", value: "+93" },
    { label: "+94 (Sri Lanka)", value: "+94" },
  ];

  const [fileErrors, setFileErrors] = useState<Record<string, string>>({
    partialExamProof: "",
    photo: "",
    signature: "",
    idProof: "",
    consentForm: "",
  });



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
      CountryCode: "",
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

  /* ----- Watch for form value changes ----- */
  useEffect(() => {
    const subscription = watch((data) => {
      // console.log("Form values changed:", data);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  /* ----- Fetch Student Data on Mount ----- */
  const formatDateForInput = (date?: string) => {
    if (!date) return "";
    return date.includes("T") ? date.split("T")[0] : date.split(" ")[0];
  };

  const formatDateForDisplay = (date?: string) => {
    if (!date) return "";
    const dateOnly = date.includes("T") ? date.split("T")[0] : date.split(" ")[0];
    const [yyyy, mm, dd] = dateOnly.split("-");
    if (!yyyy || !mm || !dd) return dateOnly;
    return `${dd}-${mm}-${yyyy}`;
  };
  useEffect(() => {
    const fetchStudentData = async () => {
      console.log("user form auth store : ", user);
      console.log("user Id local storage : ", userid);
      try {
        if (!userid) {
          toast.error("User not authenticated");
          return;
        }

        // Token is automatically added by axios interceptor
        const response = await apiClient.get(
          `${API_ENDPOINTS.getStudentById}/${userid}`
        );

        console.log("repsosne registration : ", response.data);

        if (response?.data?.success && response.data.data) {
          const studentData = response.data.data;

          // Populate core identity fields
          setValue("surname", studentData.surname || "");
          setValue("firstName", studentData.firstName || "");
          setValue("email", studentData.emailId || "");
          setValue("dateOfBirth", studentData.dateOfBirth?.split("T")[0] || "");
          setValue("placeOfBirth", studentData.placeOfBirth || studentData.city || "Pune");
          setValue("gender", studentData.gender || "");

          // Populate address / ExamRegister fields if present
          setValue("address", studentData.address || "");
          setValue("motherTongue", studentData.motherTongue || "");
          setValue("city", studentData.city || "");
          setValue("state", studentData.state || "");
          setValue("country", studentData.country || "");
          setValue("pincode", studentData.pincode || "");
          setValue("CountryCode", studentData.countryCode || "");
          setValue("contactNo", studentData.contactNo || "");

          // toast.success("Student data loaded!");
        } else {
          toast.error("Failed to load student data");
        }
      } catch (err: any) {
        console.error("Error fetching student data:", err);
        console.log("messahe erro : ", err.response?.data?.message);
        toast.error(err.response?.data?.message || "Error loading student data");
      }
    };

    fetchStudentData();
  }, [user?.studentID, setValue]);
  // },[]);

  /* ----- Fetch Exam Details on Mount ----- */
  useEffect(() => {
    const fetchExamDetails = async () => {
      try {
        if (!scheduledExamId) {
          // toast.error("Exam schedule not found.");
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

  // Determine if file is an image
  const isImageFile = (file: File): boolean => {
    return file.type.startsWith("image/");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const name = input.name;
    const file = input.files?.[0];
    if (!file) {

      setFiles((prev) => ({ ...prev, [name]: null }));

      if (name === "photo") setPhotoPreviewUrl(null);
      if (name === "signature") setSignaturePreviewUrl(null);
      if (name === "idProof") setIdProofPreviewUrl(null);
      if (name === "partialExamProof") setPartialExamProofPreviewUrl(null);
      if (name === "consentForm") setConsentFormPreviewUrl(null);

      return;
    }

    // ✅ PDF validation for idProof
    if (name === "partialExamProof" && file.type !== "application/pdf") {
      toast.error("Only PDF files are allowed for Exam Proof");

      input.value = ""; // reset input
      setFiles(prev => ({ ...prev, [name]: null }));
      setFileErrors(prev => ({ ...prev, [name]: "Only PDF files are allowed" }));

      return;
    } else {
      // Photo, Signature, ID Proof, Consent Form: png, jpg, jpeg, pdf
      const allowedTypes = ["image/png", "image/jpg", "image/jpeg", "application/pdf"];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Only PNG, JPG, JPEG, or PDF files are allowed");
        input.value = "";
        setFiles(prev => ({ ...prev, [name]: null }));
        setFileErrors(prev => ({ ...prev, [name]: "Invalid file type" }));
        return;
      }
    }

    // size validation
    if (file.size > 1024 * 1024) {
      toast.error("File size must be less than 1MB");
      input.value = ""; // reset input

      // clear file state
      setFiles(prev => ({
        ...prev,
        [name]: null,
      }));

      // clear preview state
      if (name === "photo") setPhotoPreviewUrl(null);
      if (name === "signature") setSignaturePreviewUrl(null);
      if (name === "idProof") setIdProofPreviewUrl(null);
      if (name === "partialExamProof") setPartialExamProofPreviewUrl(null);
      if (name === "consentForm") setConsentFormPreviewUrl(null);

      setFileErrors(prev => ({
        ...prev,
        [name]: "File size must be less than 1MB"
      }));
      return;
    }

    setFiles((prev) => ({ ...prev, [name]: file }));

    setFileErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    // Set preview URL for all files
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;

      if (name === "photo") setPhotoPreviewUrl(result);
      if (name === "signature") setSignaturePreviewUrl(result);
      if (name === "idProof") setIdProofPreviewUrl(result);
      if (name === "partialExamProof") setPartialExamProofPreviewUrl(result);
      if (name === "consentForm") setConsentFormPreviewUrl(result);
    };

    reader.readAsDataURL(file);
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
    payload.CountryCode = data.CountryCode || "";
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
      payload.address = data.address;
      payload.motherTongue = data.motherTongue;
      payload.city = data.city;
      payload.state = data.state;
      payload.country = data.country;
      payload.pincode = data.pincode;
    }

    // Add scheduledExamID from URL parameters
    if (scheduledExamId) {
      payload.scheduledExamID = scheduledExamId;
    }

    // Add registration status
    payload.registrationStatus = "Pending";

    const examTypeMap: Record<string, string> = {
      "Only Written": "written",
      "Only Speaking": "speaking",
      "Complete Exam": "complete",
    };

    payload.examType = examTypeMap[data.examType];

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


  const validateFiles = (examType: string) => {
    const errors: Record<string, string> = {
      partialExamProof: "",
      photo: "",
      signature: "",
      idProof: "",
      consentForm: "",
    };

    if (!files.photo) {
      errors.photo = "Photo is required";
    }

    if (!files.signature) {
      errors.signature = "Signature is required";
    }

    if (!files.idProof) {
      errors.idProof = "ID proof is required";
    }

    if (!files.consentForm) {
      errors.consentForm = "Consent form is required";
    }

    if (
      (examType === "Only Written" || examType === "Only Speaking") &&
      !files.partialExamProof
    ) {
      errors.partialExamProof = "Partial exam result is required";
    }

    setFileErrors(errors);

    // return false if any error exists
    return !Object.values(errors).some(Boolean);
  };



  const onSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);

      // 🔴 validate files first
      const isValid = validateFiles(data.examType);
      if (!isValid) {
        setIsSubmitting(false);
        return;
      }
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

      // 1) Update student profile/exam-register data via StudentsController
      const studentPayload = buildStudentPayload(data);
      await apiClient.put(`${API_ENDPOINTS.updateStudent}/${userid}`, studentPayload);

      // 2) Create exam registration via RegistrationsController
      const registrationPayload = await buildRegistrationPayload(data);
      console.log("Selected examType (UI):", data.examType);
      console.log("Mapped examType (API):", registrationPayload.examType);

      // ✅ Console the payload fully
      console.log("🔹 Registration payload (with files):", {
        ...registrationPayload,
        partialExamProof: registrationPayload.partialExamProof ? "[BASE64 FILE]" : "",
        photo: registrationPayload.photo ? "[BASE64 FILE]" : "",
        signature: registrationPayload.signature ? "[BASE64 FILE]" : "",
        idProof: registrationPayload.idProof ? "[BASE64 FILE]" : "",
      });
      const response = await apiClient.post(API_ENDPOINTS.ExamRegistrations, registrationPayload);

      toast.success("Registration submitted successfully!");
      // Navigate to sidebar with payments tab active
      // navigate("/sidebar?tab=payments", {
      //   state: {
      //     registrationId: response.data.registrationId,
      //     scheduledExamID: scheduledExamId
      //   }
      // });
      navigate("/sidebar?tab=payments");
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

      console.log("Error message :", errorMsg);
      toast.error(errorMsg);

    } finally {
      setIsSubmitting(false);
    }
  };

  const examType = watch("examType");
  useEffect(() => {
    if (!examType) return;

    // 🔥 Clear file objects
    setFiles({
      partialExamProof: null,
      photo: null,
      signature: null,
      idProof: null,
      consentForm: null,
    });

    // 🔥 Clear previews
    setPhotoPreviewUrl(null);
    setSignaturePreviewUrl(null);
    setIdProofPreviewUrl(null);
    setPartialExamProofPreviewUrl(null);
    setConsentFormPreviewUrl(null);

    // 🔥 Clear file validation errors
    setFileErrors({
      partialExamProof: "",
      photo: "",
      signature: "",
      idProof: "",
      consentForm: "",
    });

    // 🔥 Reset file input elements (MOST IMPORTANT)
    if (photoRef.current) photoRef.current.value = "";
    if (signatureRef.current) signatureRef.current.value = "";
    if (idProofRef.current) idProofRef.current.value = "";
    if (partialExamProofRef.current) partialExamProofRef.current.value = "";
    if (consentFormRef.current) consentFormRef.current.value = "";

  }, [examType]);

  const formValues = watch();

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "dateOfBirth" && value) {
      const parts = value.split("-"); // YYYY-MM-DD
      if (parts[0]?.length > 4) {
        parts[0] = parts[0].slice(0, 4);
        e.target.value = parts.join("-");
      }
    }
  };

  const handlePrintPreview = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const printContent = `
    <html>
  <head>
    <title>Exam Registration Preview</title>

    <style>
      @page {
        size: A4;
        margin: 18mm;
      }

      body {
        font-family: "Segoe UI", Arial, sans-serif;
        font-size: 12px;
        color: #000;
        margin: 0;
        padding: 0;
        background: #fff;
      }

      .container {
        width: 100%;
      }

      /* HEADER */
      .header {
        text-align: center;
        padding-bottom: 12px;
        margin-bottom: 20px;
        border-bottom: 2px solid #000;
      }

      .header h2 {
        margin: 0;
        font-size: 18px;
        letter-spacing: 0.5px;
        text-transform: uppercase;
      }

      /* SECTION */
      .section {
        margin-top: 18px;
        padding: 12px 14px;
        border: 1px solid #ddd;
        border-radius: 6px;
      }

      .section-title {
        font-weight: 600;
        font-size: 13px;
        margin-bottom: 10px;
        padding-bottom: 4px;
        border-bottom: 1px solid #bbb;
        text-transform: uppercase;
      }

      /* TABLE */
      table {
        width: 100%;
        border-collapse: collapse;
      }

      td {
        padding: 7px 8px;
        vertical-align: top;
      }

      td.label {
        width: 30%;
        font-weight: 600;
        color: #333;
      }

      td.value {
        width: 70%;
        border-bottom: 1px dotted #999;
        color: #000;
      }

      /* FOOTER */
      .footer {
  margin-top: 30px;
  font-size: 11px;
}

      .signature {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.signature-box {
  text-align: center;
}

.signature-box img {
  max-width: 100%;
  max-height: 120px;
  object-fit: contain;
  border: 1px solid #ccc;
  padding: 4px;
}

.signature-title {
  font-weight: 600;
  margin-bottom: 6px;
  text-transform: uppercase;
}

.signature-box iframe {
  width: 100%;
  height: 160px;
  border: 1px solid #ccc;
}

.signature-box img {
  max-width: 100%;
  max-height: 160px;
  object-fit: contain;
  border: 1px solid #ccc;
  padding: 4px;
}



      @media print {
        body {
          margin: 0;
        }
      }
    </style>
  </head>

  <body>
    <div class="container">

      <!-- HEADER -->
      <div class="header">
        <h2>Exam Registration Preview</h2>
      </div>

      <!-- Images -->
      <div class="signature">

    ${photoPreviewUrl ? `
      <div class="signature-box">
        <div class="signature-title">Photo</div>
        ${photoPreviewUrl.startsWith("data:image") || photoPreviewUrl.match(/\.(jpg|jpeg|png|webp)$/i)
          ? `<img src="${photoPreviewUrl}" />`
          : `<iframe src="${photoPreviewUrl}" width="100%" height="120"></iframe>`
        }
      </div>
    ` : ""}

    ${signaturePreviewUrl ? `
      <div class="signature-box">
        <div class="signature-title">Signature</div>
        ${signaturePreviewUrl.startsWith("data:image") || signaturePreviewUrl.match(/\.(jpg|jpeg|png|webp)$/i)
          ? `<img src="${signaturePreviewUrl}" />`
          : `<iframe src="${signaturePreviewUrl}" width="100%" height="120"></iframe>`
        }
      </div>
    ` : ""}


  </div>

      <!-- PERSONAL DETAILS -->
      <div class="section">
       
        <div class="section-title">Personal Information</div>
        <table>
          <tr><td class="label">Surname</td><td class="value">${formValues.surname || "Not provided"}</td></tr>
          <tr><td class="label">First Name</td><td class="value">${formValues.firstName || "Not provided"}</td></tr>
          <tr><td class="label">Email</td><td class="value">${formValues.email || "Not provided"}</td></tr>
          <tr><td class="label">Date of Birth</td><td class="value">${formatDateForDisplay(formValues.dateOfBirth) || "Not provided"}</td></tr>
          <tr><td class="label">Place of Birth</td><td class="value">${formValues.placeOfBirth || "Not provided"}</td></tr>
          <tr><td class="label">Gender</td><td class="value">${formValues.gender || "Not provided"}</td></tr>
          <tr><td class="label">Mother Tongue</td><td class="value">${formValues.motherTongue || "Not provided"}</td></tr>
        </table>
      </div>

      <!-- CONTACT DETAILS -->
      <div class="section">
        <div class="section-title">Contact Information</div>
        <table>
          <tr><td class="label">Country</td><td class="value">${formValues.country || "Not provided"}</td></tr>
          <tr><td class="label">Country Code</td><td class="value">${formValues.CountryCode || "Not provided"}</td></tr>
          <tr><td class="label">Contact Number</td><td class="value">${formValues.contactNo || "Not provided"}</td></tr>
          <tr><td class="label">Address</td><td class="value">${formValues.address || "Not provided"}</td></tr>
          <tr><td class="label">City</td><td class="value">${formValues.city || "Not provided"}</td></tr>
          <tr><td class="label">State</td><td class="value">${formValues.state || "Not provided"}</td></tr>
          <tr><td class="label">Pincode</td><td class="value">${formValues.pincode || "Not provided"}</td></tr>
        </table>
      </div>

      <!-- EXAM DETAILS -->
      <div class="section">
        <div class="section-title">Fill details to complete your registration</div>
        <table>
          <tr><td class="label">Exam Level</td><td class="value">${examDetails?.levelName || examDetails?.LevelName || "Not provided"}</td></tr>
          <tr><td class="label">Exam Date</td><td class="value">${formatDateForDisplay(examDetails?.examDate || examDetails?.ExamDate) || "Not provided"}</td></tr>
        </table>
      </div>



    </div>
  </body>
</html>

    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();

  };

  const handleDownloadInvoice = () => {
    window.open("/invoice", "_blank");
  };


  return (
    <div className="min-h-screen w-full bg-white">

      <div className="w-full  items-center justify-center p-4 sm:p-6 md:p-12 overflow-y-auto">
        <div className="w-full ">
          <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3 text-center">
            Exam Registration
          </h2>
          <p className="text-black  mt-2 mb-8 text-center">Fill details to complete your registration</p>
          <p className="text-center text-black mt-1 mb-4">
            Exam Level: {examDetails?.levelName || examDetails?.LevelName || "Loading..."}
            Exam Date: {formatDateForDisplay(examDetails?.examDate || examDetails?.ExamDate) || "Loading..."}
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
            {/* PERSONAL DETAILS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6 col-span-2">  
            <InputField name="surname" label="Surname" register={register} error={errors.surname} />
            <InputField name="firstName" label="First Name" register={register} error={errors.firstName} />

            <InputField type="email" name="email" label="Email ID" register={register} error={errors.email} />
            {/* <InputField type="password" name="password" label="Password" register={register} error={errors.password} /> */}

            <InputField type="date" name="dateOfBirth" label="Date of Birth" register={register} error={errors.dateOfBirth} onChange={onChange} />

            <InputField name="placeOfBirth" label="Place of Birth" register={register} error={errors.placeOfBirth} />
            <InputField name="country" label="Country" register={register} error={errors.country} />

            {/* GENDER */}
            <div>
              <select
                {...register("gender")}
                className={`w-full px-4 py-3 border rounded-lg bg-white ${errors.gender ? "border-red-500" : "border-black"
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
              name="CountryCode"
              label="Country Code"
              type="select"
              options={COUNTRY_CODE_OPTIONS}
              register={register}
              error={errors.CountryCode}
            />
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
            </div>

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
                <label>
                  Upload Partial Exam Result (1MB) <span className="text-red-600">*</span><br />
                  <small className=" text-black-400">
                    (“Please upload the result of the exam in which you passed the writing/ speaking module for the first time, and not the most recent exam result.”)
                  </small>
                </label>

                 <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                  <input type="file" accept="application/pdf" name="partialExamProof" ref={partialExamProofRef} onChange={handleFileChange} className="flex-1 border p-2 rounded-lg" />
                  {partialExamProofPreviewUrl && (
                    <div title="View uploaded document" className="cursor-help">
                      <FileText
                        className="w-6 h-6 text-green-500 cursor-pointer hover:text-green-700"
                        onClick={() => setShowPartialExamProofModal(true)}
                      />
                    </div>
                  )}

                </div>
                {fileErrors.partialExamProof && (
                  <p className="text-red-600 text-xs mt-1">
                    {fileErrors.partialExamProof}
                  </p>
                )}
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
              <label>Upload Signed Candidate Undertaking (Required, 1MB, PDF/Image) <span className="text-red-600">*</span></label>
               <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full mt-1">
                <input type="file" name="consentForm" ref={consentFormRef} onChange={handleFileChange} className="flex-1 border p-2 rounded-lg" />
                {consentFormPreviewUrl && (
                  <div title="View uploaded document" className="cursor-help">
                    <FileText
                      className="w-6 h-6 text-green-500 cursor-pointer hover:text-green-700"
                      onClick={() => setShowConsentFormModal(true)}
                    />
                  </div>
                )}
              </div>
              {fileErrors.consentForm && (
                <p className="text-red-600 text-xs mt-1">
                  {fileErrors.consentForm}
                </p>
              )}
            </div>
            <div className="col-span-2">
              <label>Upload Photo (1MB) <span className="text-red-600">*</span></label>
               <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                <input type="file" name="photo" ref={photoRef} onChange={handleFileChange} className="flex-1 border p-2 rounded-lg" />
                {photoPreviewUrl && (
                  <div title="View uploaded photo" className="cursor-help">
                    <FileText
                      className="w-6 h-6 text-green-500 cursor-pointer hover:text-green-700"
                      onClick={() => setShowPhotoModal(true)}
                    />
                  </div>
                )}

              </div>
              {fileErrors.photo && (
                <p className="text-red-600 text-xs mt-1">{fileErrors.photo}</p>
              )}
            </div>

            <div className="col-span-2">
              <label>Upload Signature (1MB) <span className="text-red-600">*</span></label>
               <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                <input type="file" name="signature" ref={signatureRef} onChange={handleFileChange} className="flex-1 border p-2 rounded-lg" />
                {signaturePreviewUrl && (
                  <div title="View uploaded signature" className="cursor-help">
                    <FileText
                      className="w-6 h-6 text-green-500 cursor-pointer hover:text-green-700"
                      onClick={() => setShowSignatureModal(true)}
                    />
                  </div>
                )}
              </div>
              {fileErrors.signature && (
                <p className="text-red-600 text-xs mt-1">{fileErrors.signature}</p>
              )}
            </div>

            <div className="col-span-2">
              <label>Upload ID Proof (1MB) <span className="text-red-600">*</span></label>
               <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full">
                <input type="file" name="idProof" ref={idProofRef} onChange={handleFileChange} className="flex-1 border p-2 rounded-lg" />
                {idProofPreviewUrl && (
                  <div title="View uploaded ID proof" className="cursor-help">
                    <FileText
                      className="w-6 h-6 text-green-500 cursor-pointer hover:text-green-700"
                      onClick={() => setShowIdProofModal(true)}
                    />
                  </div>
                )}

              </div>
              {fileErrors.idProof && (
                <p className="text-red-600 text-xs mt-1">{fileErrors.idProof}</p>
              )}
            </div>

            {/* TERMS */}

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
                <div className="text-xs text-black space-y-2 border p-3 rounded bg-gray-50 mt-2">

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
              <div className="mb-4 flex gap-2">
                <button
                  type="button"
                  onClick={handlePrintPreview}
                  className="w-full mb-3 bg-white border border-green-600 text-green-600 py-3 rounded-lg hover:bg-green-50"
                >
                  Preview &amp; Print
                </button>
                {/* <button
                  type="button"
                  onClick={handleDownloadInvoice}
                  className="w-full mb-3 bg-white border border-green-600 text-green-600 py-3 rounded-lg hover:bg-green-50"
                >
                  Download Invoice
                </button> */}
              </div>

              {seatsFull ? (
                <div className="w-full bg-red-600 text-white py-3 rounded-lg text-center">
                  Seats are full for this course.
                </div>
              ) : (
                // <button
                //   type="submit"
                //   className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                //   disabled={loadingExam || formValues?.hasAgreedToTerms === false}
                // >
                //   {loadingExam ? "Loading..." : "Save & Pay "}
                // </button>
                <button
                  type="submit"
                  disabled={
                    loadingExam ||
                    isSubmitting ||
                    formValues?.hasAgreedToTerms === false
                  }
                  className="w-full bg-green-600 text-white py-3 rounded-lg
    hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Processing..." : "Save & Pay"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Photo Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 bg-[rgba(55,65,81,0.5)] flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-auto">
            <h3 className="text-lg font-semibold mb-4">Photo Preview</h3>
            {photoPreviewUrl && (
              isImageFile(files.photo!) ? (
                <img src={photoPreviewUrl} alt="Uploaded Photo" className="w-full h-auto rounded-lg" />
              ) : (
                <iframe src={photoPreviewUrl} title="Uploaded Photo" className="w-full h-96 border rounded-lg" />
              )
            )}
            <button
              onClick={() => setShowPhotoModal(false)}
              className="bg-[#A81411] border border-white mt-4 w-full px-4 py-2 text-white rounded hover:bg-red-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Signature Modal */}
      {showSignatureModal && (
        <div className="fixed inset-0 bg-[rgba(55,65,81,0.5)] flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-auto">
            <h3 className="text-lg font-semibold mb-4">Signature Preview</h3>
            {signaturePreviewUrl && (
              isImageFile(files.signature!) ? (
                <img src={signaturePreviewUrl} alt="Uploaded Signature" className="w-full h-auto rounded-lg" />
              ) : (
                <iframe src={signaturePreviewUrl} title="Uploaded Signature" className="w-full h-96 border rounded-lg" />
              )
            )}
            <button
              onClick={() => setShowSignatureModal(false)}
              className="bg-[#A81411] border border-white mt-4 w-full px-4 py-2 text-white rounded hover:bg-red-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ID Proof Modal */}
      {showIdProofModal && (
        <div className="fixed inset-0 bg-[rgba(55,65,81,0.5)] flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-auto">
            <h3 className="text-lg font-semibold mb-4">ID Proof Preview</h3>
            {idProofPreviewUrl && (
              isImageFile(files.idProof!) ? (
                <img src={idProofPreviewUrl} alt="Uploaded ID Proof" className="w-full h-auto rounded-lg" />
              ) : (
                <iframe src={idProofPreviewUrl} title="Uploaded ID Proof" className="w-full h-96 border rounded-lg" />
              )
            )}
            <button
              onClick={() => setShowIdProofModal(false)}
              className="bg-[#A81411] border border-white mt-4 w-full px-4 py-2 text-white rounded hover:bg-red-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Partial Exam Proof Modal */}
      {showPartialExamProofModal && (
        <div className="fixed inset-0 bg-[rgba(55,65,81,0.5)] flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-auto">
            <h3 className="text-lg font-semibold mb-4">Partial Exam Result Preview</h3>
            {partialExamProofPreviewUrl && (
              isImageFile(files.partialExamProof!) ? (
                <img src={partialExamProofPreviewUrl} alt="Uploaded Partial Exam Proof" className="w-full h-auto rounded-lg" />
              ) : (
                <iframe src={partialExamProofPreviewUrl} title="Uploaded Partial Exam Proof" className="w-full h-96 border rounded-lg" />
              )
            )}
            <button
              onClick={() => setShowPartialExamProofModal(false)}
              className="bg-[#A81411] border border-white mt-4 w-full px-4 py-2 text-white rounded hover:bg-red-700"

            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Consent Form Modal */}
      {showConsentFormModal && (
        <div className="fixed inset-0 bg-[rgba(55,65,81,0.5)] flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-auto">
            <h3 className="text-lg font-semibold mb-4">Consent Form Preview</h3>
            {consentFormPreviewUrl && (
              isImageFile(files.consentForm!) ? (
                <img src={consentFormPreviewUrl} alt="Uploaded Consent Form" className="w-full h-auto rounded-lg" />
              ) : (
                <iframe src={consentFormPreviewUrl} title="Uploaded Consent Form" className="w-full h-96 border rounded-lg" />
              )
            )}
            <button
              onClick={() => setShowConsentFormModal(false)}
              className="bg-[#A81411] border border-white mt-4 w-full px-4 py-2 text-white rounded hover:bg-red-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div> 
  );
}
