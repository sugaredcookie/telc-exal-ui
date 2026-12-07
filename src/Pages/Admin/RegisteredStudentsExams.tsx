import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import apiClient from "../../services/api/axios";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import DataTable from "../../components/DataTable";
import { useRef } from "react";
import FileDropzone from "../../components/DropZone";
import {z} from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import * as XLSX from 'xlsx';
import { parsePhoneNumber } from 'libphonenumber-js';

const requiredText = (label: string, max: number) =>
  z.string().superRefine((val, ctx) => {
    const value = val.trim();

    if (!value) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${label} is required`,
      });
      return;
    }

    if (value.length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${label} must be at least 2 characters`,
      });
      return;
    }

    if (value.length > max) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `${label} must be maximum ${max} characters`,
      });
    }
  });


const isDateSearch = (value: string) => {
  // YYYY-MM-DD (from input type=date or manual)
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return "yyyy-mm-dd";

  // DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return "dd/mm/yyyy";

  return null;
};


const examRegistrationSchema = z.object({

  // READ-ONLY / AUTO FILLED (optional)

  studentRegNumber: z.string().optional(),

  registrationStatus: z.string().optional(),

  examType: z.string().optional(),
  
  levelName: z.string().optional(),

  // ADDRESS (required)
  address: requiredText("Address", 255),

  motherTongue: requiredText("Mother Tongue", 50),

  city: requiredText("City", 50),

  state: requiredText("State", 50),

  country: requiredText("Country", 50),

  pincode: z.string().superRefine((val, ctx) => {
    const value = val.trim();

    if (!value) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pincode is required",
      });
      return;
    }

    if (!/^\d+$/.test(value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pincode must contain only digits",
      });
      return;
    }

    if (value.length < 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pincode must be at least 6 digits",
      });
      return;
    }

    if (value.length > 10) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Pincode must be maximum 10 digits",
      });
    }
  }),

  // FILES (safe union)
  photo: z.any().optional(),
  idProof: z.any().optional(),
  signature: z.any().optional(),
  partialExamProof: z.any().optional(),
  paymentReceipt: z.any().optional(),
  admitCard: z.any().optional(),
  result: z.any().optional(),
  consentForm: z.any().optional(),

  hasAgreedToTerms: z.boolean().optional(),
});
// const examRegistrationSchema = z.object({
//   // READ-ONLY / AUTO FILLED (optional)
//   studentRegNumber: z.string().optional(),
//   registrationStatus: z.string().optional(),
//   examType: z.string().optional(),
//   levelName: z.string().optional(),

//   // ADDRESS (required – aligned messages & limits)
//   address: z
//     .string()
//     .min(1, "Address is required")
//     .min(3, "Address must be at least 3 characters")
//     .max(255, "Address can't exceed 255 characters"),

//   motherTongue: z
//     .string()
//     .min(1, "Mother tongue is required")
//     .min(2, "Mother tongue must be at least 2 characters")
//     .max(50, "Mother tongue can't exceed 50 characters"),

//   city: z
//     .string()
//     .min(1, "City is required")
//     .min(2, "City must be at least 2 characters")
//     .max(50, "City can't exceed 50 characters"),

//   state: z
//     .string()
//     .min(1, "State is required")
//     .min(2, "State must be at least 2 characters")
//     .max(50, "State can't exceed 50 characters"),

//   country: z
//     .string()
//     .min(1, "Country is required")
//     .min(2, "Country must be at least 2 characters")
//     .max(50, "Country can't exceed 50 characters"),

//   pincode: z
//     .string()
//     .min(1, "Pincode is required")
//     .min(2, "Pincode must be at least 2 characters")
//     .max(10, "Pincode can't exceed 10 characters"),

//   // FILES (unchanged – optional)
//   photo: z.any().optional(),
//   idProof: z.any().optional(),
//   signature: z.any().optional(),
//   partialExamProof: z.any().optional(),
//   paymentReceipt: z.any().optional(),
//   admitCard: z.any().optional(),
//   result: z.any().optional(),

//   // TERMS (same rule as reference)
//   hasAgreedToTerms: z.boolean().refine((val) => val === true, {
//     message: "You must agree to Terms & Conditions",
//   }),
// });

const validateForm = (data: any) => {
  const result = examRegistrationSchema.safeParse(data);

  const errors: Record<string, string> = {};
  if (!result.success) {
    result.error.issues.forEach((err) => {
      errors[err.path[0] as string] = err.message;
    });
  }

  // Conditional file validation
  if (!data.photo) {
    errors.photo = "Photo is required";
  }

  if (!data.idProof) {
    errors.idProof = "ID Proof is required";
  }

  if (!data.signature) {
    errors.signature = "Signature is required";
  }

  if (!data.consentForm) {
    errors.consentForm = "Consent Form is required";
  }

  // if (data.examType === "partial" && !data.partialExamProof) {
  //   errors.partialExamProof = "Partial exam proof is required";
  // }
  if ((data.examType === "written" || data.examType === "speaking") && !data.partialExamProof) {
    errors.partialExamProof = "Partial Exam Proof is required";
  }

  return errors;
};



const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = (err) => reject(err);
  });
};

const InputField = ({
  name,
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
  error,
}: any) => (
  <div className="relative w-full">
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm
      ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"}
      ${error ? "border-red-500" : ""}
      focus:ring-2 focus:ring-[#A81411] transition text-black`}
    />
    <label
      className={`absolute left-4 transition-all duration-200 pointer-events-none
      ${value ? "top-1 text-xs text-[#7E0F0D]" : "top-3 text-sm text-gray-700"}`}
    >
      {label}
    </label>
    {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
  </div>
);

export default function ExamRegistrationManagement() {
  const navigate = useNavigate();

  const initialForm = {
    levelName: "",
    StudentName: "",
    studentID: "",
    scheduledExamID: "",
    studentRegNumber: "",
    registrationStatus: "",
    examType: "",
    hasAgreedToTerms: false,


    photo: null as File | string | null,
    idProof: null as File | string | null,
    signature: null as File | string | null,
    partialExamProof: null as File | string | null,
    paymentReceipt: null as File | string | null,
    admitCard: null as File | string | null,
    result: null as File | string | null,
    consentForm: null as File | string | null,

    // ADDRESS
    address: "",
    motherTongue: "",
    city: "",
    state: "",
    country: "",
    pincode: "",

  };

  const [formData, setFormData] = useState(initialForm);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [editingReg, setEditingReg] = useState<any | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    registrationStatus: '',
    examType: '',
    examLevel: '',
    period: '',
    examDate: '',
  });
  const [examLevels, setExamLevels] = useState<any[]>([]);
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  const applyFilters = () => {
    if (filters.startDate && filters.endDate && new Date(filters.endDate) < new Date(filters.startDate)) {
      toast.error("End date cannot be before start date");
      return;
    }
    setCurrentPage(1);
    setIsFilterApplied(true);
  };

  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      registrationStatus: '',
      examType: '',
      examLevel: '',
      period: '',
      examDate: '',
    });
    setSearchTerm('');
    setCurrentPage(1);
    setIsFilterApplied(false);
  };

  const topRef = useRef<HTMLDivElement | null>(null);


  /* Fetch Registrations */
  const fetchData = async (page: number = 1, search: string = "") => {
    try {
      setLoading(true);
      setError(null); 

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
      });

      // Add filters as separate query parameters
      if (filters.startDate) {
        params.append("startDate", filters.startDate);
      }
      if (filters.endDate) {
        params.append("endDate", filters.endDate);
      }
      if (filters.registrationStatus) {
        params.append("registrationStatus", filters.registrationStatus.toLowerCase());
      }
      if (filters.examType) {
        params.append("examType", filters.examType);
      }
      if (filters.examLevel) {
        params.append("levelName", filters.examLevel);
      }
      if (filters.examDate) {
        params.append("examDate", filters.examDate);
      }

      // if (search) {
      //   params.append('search', search);
      // }

      const dateType = isDateSearch(search);

      if (search) {
        if (dateType === "yyyy-mm-dd") {
          params.append("examDate", search);
        } else if (dateType === "dd/mm/yyyy") {
          const [day, month, year] = search.split("/");
          params.append("examDate", `${year}-${month}-${day}`);
        } else {
          params.append("search", search);
        }
      }

      const response = await apiClient.get(`${API_ENDPOINTS.getAllRegistrationbypaged}?${params}`);

      // Handle paged response
      let data = response.data?.data || [];
      let totalPagesFromResponse = response.data?.totalPages || 1;

      // Apply client-side filtering for exam level if selected
      if (filters.examLevel) {
        data = data.filter((reg: any) =>
          reg.scheduledExam?.examLevel?.levelName === filters.examLevel
        );
        // Recalculate total pages based on filtered data
        const totalRecords = data.length;
        totalPagesFromResponse = Math.ceil(totalRecords / pageSize);
      }

      setRegistrations(data);
      setTotalPages(totalPagesFromResponse);
      setCurrentPage(page);

    } catch (err) {
      console.error(err);
      setError("Failed to load registrations");
    } finally {
      setLoading(false); 
    }

  };

  useEffect(() => {
    fetchData(currentPage, searchTerm);
  }, [currentPage, searchTerm, isFilterApplied]);

  /* Fetch Exam Levels */
  useEffect(() => {
    const fetchExamLevels = async () => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.getExamLevels);
        setExamLevels(response.data || []);
      } catch (err) {
        console.error("Failed to fetch exam levels:", err);
      }
    };
    fetchExamLevels();
  }, []);

  /* Handle Input Changes */
  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === "checkbox" ? checked : value;
    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    // Clear the error for this field when user starts typing
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: "",
    }));
  };

  /* Handle Filter Changes */
  const handleFilterChange = (e: any) => {
    const { name, value } = e.target;
    let newFilters = { ...filters, [name]: value };

    if (name === 'period') {
      const now = new Date();
      let startDate = '';
      let endDate = '';

      if (value === 'week') {
        const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        startDate = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
        endDate = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
      } else if (value === 'month') {
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        startDate = `${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, '0')}-${String(firstDay.getDate()).padStart(2, '0')}`;
        endDate = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;
      } else if (value === 'year') {
        const firstDay = new Date(now.getFullYear(), 0, 1);
        const lastDay = new Date(now.getFullYear(), 11, 31);

        startDate = `${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, '0')}-${String(firstDay.getDate()).padStart(2, '0')}`;
        endDate = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;
      }

      newFilters.startDate = startDate;
      newFilters.endDate = endDate;
    } else if (name === 'startDate' || name === 'endDate' || name === 'examDate') {
      // If manually changing dates, clear period to avoid conflicts
      newFilters.period = '';
    }

    setFilters(newFilters);
  };

  /* Prepare Form Data for API */
  const prepareFormDataForAPI = async (data: any) => {
    const preparedData = { ...data };
    const fileFields = ['photo', 'idProof', 'signature', 'partialExamProof', 'consentForm', 'paymentReceipt', 'admitCard', 'result'];

    for (const field of fileFields) {
      if (preparedData[field] instanceof File) {
        try {
          const file: File = preparedData[field] as File;
          // Use full data URL so backend can detect MIME and extension
          preparedData[field] = await fileToBase64(file);
          // Also include filename so backend can preserve extension
          const fileNameKey = `${field.charAt(0).toUpperCase()}${field.slice(1)}FileName`;
          preparedData[fileNameKey] = file.name;
        } catch (error) {
          console.error(`Error converting ${field} to base64:`, error);
          preparedData[field] = null;
        }
      } else if (typeof preparedData[field] === 'string' && preparedData[field].startsWith('http')) {
        // If it's a URL (existing file), set to null to avoid re-uploading
        preparedData[field] = null;
      }
    }

    // Map frontend field names to backend DTO field names
    preparedData.AdmitCardPath = preparedData.admitCard;
    preparedData.ResultPath = preparedData.result;
    delete preparedData.admitCard;
    delete preparedData.result;

    return preparedData;
  };

  /* ADD REGISTRATION */
  const handleAdd = async (e: any) => {
    e.preventDefault();

    // ✅ VALIDATION
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsLoading(true);

    try {
      const preparedData = await prepareFormDataForAPI(formData);
      await apiClient.post(API_ENDPOINTS.ExamRegistrations, preparedData);

      await fetchData(currentPage, searchTerm);
      setIsAdding(false);
      setFormData(initialForm);
      setErrors({});

      toast.success("Registration added successfully");
    } catch {
      setError("Failed to add registration");
    } finally {
      setIsLoading(false);
    }
  };

  /* UPDATE REGISTRATION */
  const handleUpdate = async (e: any) => {
    e.preventDefault();
    if (!editingReg) return;

    // ✅ VALIDATION
    const validationErrors = validateForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsLoading(true);

    try {
      const preparedData = await prepareFormDataForAPI(formData);

      await apiClient.put(
        `${API_ENDPOINTS.updateRegistration}/${editingReg.registrationID}`,
        preparedData
      );

      await fetchData(currentPage, searchTerm);

      setEditingReg(null);
      setFormData(initialForm);
      setErrors({});

      toast.success("Student registration details updated successfully");
    } catch {
      setError("Failed to update registration");
    } finally {
      setIsLoading(false);
    }
  };



  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setIsDeleting(true);

      const res = await apiClient.delete(
        `${API_ENDPOINTS.deleteRegistration}/${deleteId}`
      );

      if (res) {
        toast.success("Registration deleted successfully");

        // Refresh data from server
        await fetchData(currentPage, searchTerm);
      } else {
        toast.error("Failed to delete registration.");
      }
    } catch (error) {
      console.error("Delete registration error:", error);
      toast.error("Something went wrong while deleting.");
    } finally {
      setIsDeleting(false);
      setDeleteId(null); // close confirmation modal
    }
  }; 


  /* EDIT REGISTRATION */
  const editRegistration = async (reg: any) => {

    setErrors({});
    setTimeout(() => {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
    const id = reg.registrationID ?? reg.registrationId ?? reg.id;
    if (!id) return;

    try {
      // Fetch fresh data from API
      const response = await apiClient.get(`${API_ENDPOINTS.getAllRegistration}/${id}`);
      const freshData = response.data;

      setEditingReg(freshData);
      setIsAdding(false);
      console.log("Editing registration:", freshData);
      setFormData({
        studentID: freshData.studentID || "",
        scheduledExamID: freshData.scheduledExam.scheduledExamID || "",
        studentRegNumber: freshData.studentRegNumber || "",
        registrationStatus: freshData.registrationStatus || "",
        examType: freshData.examType || "",
        hasAgreedToTerms: freshData.hasAgreedToTerms || false,
        StudentName: freshData?.student?.firstName + " " + freshData?.student?.surname || "",
        // Files: populate with existing URLs for preview
        photo: freshData.photoUrl || null,
        idProof: freshData.idProofUrl || null,
        signature: freshData.signatureUrl || null,
        partialExamProof: freshData.partialExamProofUrl || null,
        consentForm: freshData.consentFormUrl || null,
        paymentReceipt: freshData.paymentReceiptUrl || null,
        admitCard: freshData.admitCardUrl || null,
        result: freshData.resultUrl || null,

        // Address: populate from nested address object
        address: freshData.address?.address || "",
        motherTongue: freshData.address?.motherTongue || "",
        city: freshData.address?.city || "",
        state: freshData.address?.state || "",
        country: freshData.address?.country || "",
        pincode: freshData.address?.pincode || "",
        levelName: freshData.scheduledExam?.examLevel?.levelName || "",
      });
    } catch (err) {
      console.error("Failed to fetch registration data:", err);
      setError("Failed to load registration data for editing");
    }
  };

  /* ADD REGISTRATION */
  const addRegistration = () => {
    setIsAdding(true);
    setEditingReg(null);
    setFormData(initialForm);
  };

  /* PAYMENT LINK NAVIGATION */
  const openPaymentForm = (reg: any) => {
    const params = new URLSearchParams({
      studentId: reg.studentID ?? reg.studentId ?? reg.student?.studentId ?? "",
      studentName: `${reg.firstName} ${reg.lastName}`,
      emailId: reg.email,
    });
    navigate(`/admin/payment-link?${params.toString()}`);
  };

  const renderInput = (
    name: string,
    label: string,
    type = "text",
    disabled = false
  ) => (
    <InputField
      name={name}
      label={label}
      type={type}
      value={(formData as any)[name] ?? ""}
      onChange={handleChange}
      disabled={disabled} // passed here
      error={errors[name]}
    />
  );

  /* DOWNLOAD EXCEL */
  const handleDownloadExcel = async () => {
    try {
      setLoading(true);

      // Build params with applied filters
      const params = new URLSearchParams({
        pageSize: '1000',
      });

      // Add filters as separate query parameters
      if (filters.startDate) {
        params.append("startDate", filters.startDate);
      }
      if (filters.endDate) {
        params.append("endDate", filters.endDate);
      }
      if (filters.registrationStatus) {
        params.append("registrationStatus", filters.registrationStatus.toLowerCase());
      }
      if (filters.examType) {
        params.append("examType", filters.examType);
      }
      if (filters.examLevel) {
        params.append("levelName", filters.examLevel);
      }

      // Fetch all pages of registrations with filters applied
      let allRegistrations: any[] = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const response = await apiClient.get(`${API_ENDPOINTS.getAllRegistrationbypaged}?page=${currentPage}&${params}`);
        const data = response.data?.data || [];
        const responseTotalPages = response.data?.totalPages || 1;

        allRegistrations = allRegistrations.concat(data);

        if (currentPage === 1) {
          totalPages = responseTotalPages;
        }

        currentPage++;
      } while (currentPage <= totalPages);

      // Apply client-side filtering for exam level if selected (to match table behavior)
      if (filters.examLevel) {
        allRegistrations = allRegistrations.filter((reg: any) =>
          reg.scheduledExam?.examLevel?.levelName === filters.examLevel
        );
      }

      const excelData: any[] = [];

      allRegistrations.forEach((registration: any) => {
        const student = registration.student;
        const address = registration.address;

        let countryOfBirth = '';
        try {
          if (student?.contactNo) {
            const phoneNumber = parsePhoneNumber(student.contactNo);
            countryOfBirth = phoneNumber.country || '';
          }
        } catch (error) {
          console.error('Error parsing phone number:', error);
        }

        const dob = student?.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString('en-GB') : '';

        excelData.push({
          'Surname': student?.surname || '',
          'First Name': student?.firstName || '',
          'Email': student?.emailID || '',
          'Date of Birth': dob,
          'Place of Birth': student?.placeOfBirth || '',
          'First Language': 'others',
          'Gender': student?.gender || '',
          'Test Taker ID / Sheet Number': '',
          'Partial Exam': registration.examType || '',
          'Exam Level': registration.scheduledExam?.examLevel?.levelName || '',
          'Exam Date': registration.scheduledExam?.examDate ? new Date(registration.scheduledExam.examDate).toLocaleDateString('en-GB') : '',
          'Occurances': 'none',
          'Country of Birth': address?.country || '',
          'City of Residence': address?.city || '',
          'Country of Residence': address?.country || '',
          'BAMF Reference Number': '',
          'Photo URL': registration.photoUrl || '',
          'Signature URL': registration.signatureUrl || '',
          'ID Proof URL': registration.idProofUrl || '',
          'Partial Exam Proof URL': registration.partialExamProofUrl || '',
          'Consent Form URL': registration.consentFormUrl || '',
          'Payment Receipt URL': registration.paymentReceiptUrl || '',
          'Admit Card URL': registration.admitCardUrl || '',
          'Result URL': registration.resultUrl || '',
        });
      });

      const ws = XLSX.utils.json_to_sheet(excelData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Registrations');
      XLSX.writeFile(wb, 'registrations.xlsx');
    } catch (error) {
      console.error('Error downloading Excel:', error);
      toast.error('Failed to download Excel file');
    } finally {
      setLoading(false);
    }
  };



  return (
    <div ref={topRef} className="min-h-screen w-full bg-gradient-to-b from-[#FCEAEA] to-white p-8">
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-[#A81411] mb-3">
              Delete Exam Registration Record
            </h3>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this exam registration record ? 
              <br />
              {/* <span className="text-red-600 font-semibold">
                This action cannot be undone.
              </span> */}
            </p>

            <div className="flex gap-4">
              <button
                disabled={isDeleting}
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 transition"
              >
                Cancel
              </button>

              <button
                disabled={isDeleting}
                onClick={handleDelete}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>

            </div>
          </div>
        </div>
      )}
      <h1 className="text-4xl font-bold text-[#A81411] mb-8 text-center">
        EXAM REGISTRATION MANAGEMENT
      </h1>

      <div className="max-w-8xl mx-auto flex flex-col gap-10">

        {/* FORM */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">
            {isAdding ? "Add New Registration" : "Update Registration Details"} {formData?.StudentName ? `For ${formData.StudentName}` : ""}
          </h2>

          {!editingReg && !isAdding && <p className="text-gray-600">Click EDIT to update record.</p>}

          {(editingReg || isAdding) && (
            <form onSubmit={isAdding ? handleAdd : handleUpdate} className="grid grid-cols-2 gap-6">

              {renderInput("studentRegNumber", "Student Reg Number", "text", true)}
              {renderInput("registrationStatus", "Payment Status", "text", true)}
              {renderInput("examType", "Exam Type", "text", true)}
              {renderInput("levelName", "Exam Level", "text", true)}


              {/* ADDRESS */}
              {renderInput("address", "Address")}
              {renderInput("motherTongue", "Mother Tongue")}
              {renderInput("city", "City")}
              {renderInput("state", "State")}
              {renderInput("country", "Country")}
              {renderInput("pincode", "Pincode")}

              {/* FILES - Dropzones */}
              <div className="col-span-2 grid grid-cols-2 gap-6">
                <FileDropzone
                  name="photo"
                  label="Photo"
                  value={formData.photo}
                  onChange={handleChange}
                  accept="image/*"
                  error={errors.photo}
                />

                <FileDropzone
                  name="idProof"
                  label="ID Proof"
                  value={formData.idProof}
                  onChange={handleChange}
                  accept="image/*"
                  error={errors.idProof}
                />

                <FileDropzone
                  name="signature"
                  label="Signature"
                  value={formData.signature}
                  onChange={handleChange}
                  accept="image/*"
                  error={errors.signature}
                />

                <FileDropzone
                  name="consentForm"
                  label="Consent Form / Undertaking"
                  value={formData.consentForm}
                  onChange={handleChange}
                  accept="image/*,application/pdf"
                  error={errors.consentForm}
                />

                {
                  (formData.examType === "written" ||
                    formData.examType === "speaking") && (
                    <FileDropzone
                      name="partialExamProof"
                      label="Partial Exam Proof"
                      value={formData.partialExamProof}
                      onChange={handleChange}
                      accept="image/*,application/pdf"
                      error={errors.partialExamProof}
                    />
                  )
                }
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`col-span-2 w-full py-3 rounded-xl shadow-lg text-white
                           ${isLoading ? "bg-gray-400 cursor-not-allowed" : "bg-[#A81411]"}`}
              >

                {isLoading
                  ? "Submitting..."
                  : isAdding
                    ? "Add Registration"
                    : "Update Registration"}
              </button>

              <button
                type="button"
                className="col-span-2 w-full bg-gray-500 text-white py-3 rounded-xl"
                onClick={() => {
                  setEditingReg(null);
                  setIsAdding(false);
                  setFormData(initialForm);
                }}
              >
                Cancel
              </button>

            </form>
          )}
        </div>

        {/* REGISTRATION TABLE */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#7E0F0D]">All Registrations</h2>
          </div>

          {/* FILTERS */}
          <div className="flex flex-row flex-wrap items-end gap-4 mb-4 justify-end">
            <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search registrations..."
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              />
            </div>
             <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">Exam Level</label>
              <select
                name="examLevel"
                value={filters.examLevel}
                onChange={handleFilterChange}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              >
                <option value="">All</option>
                {examLevels.map((level) => (
                  <option key={level.id} value={level.levelName}>
                    {level.levelName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">Exam Date</label>
              <input
                type="date"
                name="examDate"
                value={filters.examDate}
                onChange={handleFilterChange}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              />
            </div>
            <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">Period</label>
              <select
                name="period"
                value={filters.period}
                onChange={handleFilterChange}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              >
                <option value="">All</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>
            <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleFilterChange}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              />
            </div>
            <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleFilterChange}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              />
            </div>
            <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">Registration Status</label>
              <select
                name="registrationStatus"
                value={filters.registrationStatus}
                onChange={handleFilterChange}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              >
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Completed">Completed</option>
                {/* Add more options as needed */}
              </select>
            </div>
            <div className="flex flex-col w-auto">
              <label className="text-sm text-gray-700 mb-1">Exam Type</label>
              <select
                name="examType"
                value={filters.examType}
                onChange={handleFilterChange}
                className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
              >
                <option value="">All</option>
                <option value="written">Written</option>
                <option value="speaking">Speaking</option>
                <option value="complete">Complete</option>
                {/* Add more options as needed */}
              </select>
            </div>
           
            <div className="flex gap-2 w-auto">
              <button
                type="button"
                onClick={isFilterApplied ? clearFilters : applyFilters}
                className={`px-3 py-2 border rounded-lg text-white ${isFilterApplied ? 'bg-gray-500 hover:bg-gray-600' : 'bg-red-800 hover:bg-red-600'}`}
              >
                {isFilterApplied ? "Clear Filter" : "Apply Filter"}
              </button>
              <button
                type="button"
                onClick={handleDownloadExcel}
                disabled={loading}
                className="px-3 py-2 border rounded-lg text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-400"
              >
                {loading ? "Downloading..." : "Download Excel"}
              </button>
            </div>
          </div> 

            <DataTable
            data={registrations}
            keyField={(reg) => {
              const id = reg.registrationID ?? reg.registrationId ?? reg.id;
              return id ? String(id) : `reg-${Math.random()}`;
            }}
            columns={[

              {
                key: "studentRegNumber",
                header: "Student Reg Number",
                align: "center",
                render: (reg) => reg.studentRegNumber || "-",
              },

              {
                key: "studentName",
                header: "Student Name",
                align: "center",
                render: (reg) => reg.student ? `${reg.student.firstName} ${reg.student.surname}` : "-",
              },

              {
                key: "examType",
                header: "Exam Type",
                align: "center",
                render: (reg) => reg.examType || "-",
              },

              {
                key: "examLevel",
                header: "Exam Level",
                align: "center",
                render: (reg) => reg.scheduledExam?.examLevel?.levelName || "-",
              },

              {
                key: "examDate",
                header: "Exam Date",
                align: "center",
                render: (reg) => reg.scheduledExam?.examDate ? new Date(reg.scheduledExam.examDate).toLocaleDateString() : "-",
              },

              {
                key: "registrationStatus",
                header: "Payment Status",
                align: "center",
                render: (reg) => reg.registrationStatus || "-",
              },

            ]}
            actions={[
              {
                variant: "edit",
                onClick: editRegistration,
                label: "Edit",
              },
              {
                variant: "custom",
                onClick: openPaymentForm,
                label: "Send Payment Link",
              },
              {
                variant: "delete",
                onClick: (r) => setDeleteId(r.registrationID),
                label: "Delete",
              }
            ]}

            showPagination={true}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            emptyMessage="No registrations found"
          />
        </div>
      </div>
    </div> 
  );
}
