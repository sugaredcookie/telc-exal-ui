import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApiUpdate } from "../services/api/useApiUpdate";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import toast from "react-hot-toast";
import { RegisterSchema } from "../validations/registerValidation";
import { useAuthStore } from "../store/authStore";

interface StudentData {
  data: any;
  surname?: string;
  firstName?: string;
  emailID?: string;
  dateOfBirth?: string;
  placeOfBirth?: string;
  gender?: string;
  contactNo?: string;
  CountryCode?: string;
}

export default function Register() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const studentId = user?.studentID || localStorage.getItem("user");
  const { update, isLoading, error } = useApiUpdate<StudentData>();

  const [formData, setFormData] = useState({
    surname: "",
    firstName: "",
    emailID: "",
    dateOfBirth: "",
    placeOfBirth: "",
    gender: "",
    contactNo: "",
    CountryCode: "",
  });

  useEffect(() => {
    if (!studentId) {
      navigate("/login");
    }

    const fetchData = async () => {
      try {
        const response = await update({
          endpoint: `${API_ENDPOINTS.getStudentById}/${studentId}`,
          method: "get",
        });

        if (response) {
          setFormData({
            surname: response?.data.surname || "",
            firstName: response?.data.firstName || "",
            emailID: response?.data.emailId || "",
            dateOfBirth: response?.data.dateOfBirth
              ? response.data.dateOfBirth.split("T")[0]
              : "",
            placeOfBirth: response?.data.placeOfBirth || "Pune",
            gender: response?.data.gender || "",
            contactNo: response?.data.contactNo || "",
            CountryCode: response?.data.countryCode || "",
          });
        }
      } catch (err) {
        toast.error("Failed to fetch student data.");
      }
    };

    fetchData();
  }, [studentId, navigate, update]);

  /* -------------------- DisplayField Component -------------------- */
  function DisplayField({
    label,
    value,
  }: {
    label: string;
    value: string | number | undefined;
  }) {
    return (
      <div className="mb-6">
        <p className="text-black text-sm font-normal">{label}</p>
        <p className="text-black font-semibold text-lg">{value || "-"}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-white p-4 sm:p-6 md:p-8">
      <div className="max-w-3xl mx-auto bg-white p-6 md:p-8 rounded-lg shadow-md">
        <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3 text-center">
          Student Profile Details
        </h2>
        <p className="text-black mt-2 mb-8 text-center text-base">
          Student can view their registration details here
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Name Fields */}
          <DisplayField label="Surname (as per passport)" value={formData.surname} />
          <DisplayField label="First Name (as per passport)" value={formData.firstName} />

          {/* Email */}
          <div className="col-span-1 md:col-span-2">
            <DisplayField label="Email ID" value={formData.emailID} />
          </div>

          {/* Date of Birth */}
          <DisplayField label="Date of Birth (as per passport)" value={formData.dateOfBirth} />

          {/* Place of Birth */}
          <DisplayField label="Place of Birth (as per passport)" value={formData.placeOfBirth} />

          {/* Gender */}
          <DisplayField label="Gender" value={formData.gender} />

          {/* Country Code */}
          <DisplayField label="Country Code" value={formData.CountryCode} />

          {/* Contact Number */}
          <DisplayField label="Contact Number" value={formData.contactNo} />
        </div>
      </div>
    </div>
  );
}
