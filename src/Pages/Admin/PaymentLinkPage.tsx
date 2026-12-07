import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import apiClient from "../../services/api/axios";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
 
/* ------------------------------------------------
   TYPES
------------------------------------------------ */
interface PaymentLinkForm {
  studentId: string;
  studentName: string;
  emailId: string;
  paymentAmount: string;
  paymentLink: string;
  description: string;
}
 
/* ------------------------------------------------
   COMPONENT
------------------------------------------------ */
export default function PaymentLinkPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentFormData, setPaymentFormData] = useState<PaymentLinkForm>({
    studentId: searchParams.get("studentId") || "",
    studentName: searchParams.get("studentName") || "",
    emailId: searchParams.get("emailId") || "",
    paymentAmount: "",
    paymentLink: "",
    description: "",
  });
 
  /* ------------------------------------------------
     FETCH STUDENT DETAILS
  ------------------------------------------------ */
  useEffect(() => {
    const studentId = searchParams.get("studentId");
    if (studentId) {
      const fetchStudentDetails = async () => {
        try {
          setLoading(true);
          setError(null);
          const response = await apiClient.get(`${API_ENDPOINTS.getStudentById}/${studentId}`);
          const studentData = response.data.data;
          setPaymentFormData((prev) => ({
            ...prev,
            studentName: studentData.firstName && studentData.surname
              ? `${studentData.firstName} ${studentData.surname}`
              : prev.studentName,
            emailId: studentData.emailId || prev.emailId,
          }));
        } catch (err: any) {
          console.error("Failed to fetch student details:", err);
          setError("Failed to load student details");
        } finally {
          setLoading(false);
        }
      };
      fetchStudentDetails();
    }
  }, [searchParams]);
 
  /* ------------------------------------------------
     FORM HANDLING
  ------------------------------------------------ */
  const handlePaymentFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPaymentFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
 
  const handlePaymentFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      const paymentData = {
        registrationId: paymentFormData.studentId, // Assuming studentId is RegistrationId
        studentName: paymentFormData.studentName,
        emailId: paymentFormData.emailId,
        paymentAmount: parseFloat(paymentFormData.paymentAmount),
        paymentLinkURL: paymentFormData.paymentLink,
        description: paymentFormData.description,
      };

      await apiClient.post(API_ENDPOINTS.sendPaymentLink, paymentData);

      alert("Payment link sent successfully!");
      navigate("/admin/exam-registered-students"); // Navigate back to exam registered students
    } catch (err: any) {
      console.error("Send payment link error:", err);
      setError(err.response?.data?.message || "Failed to send payment link");
    } finally {
      setLoading(false);
    }
  };
 
  const handleCancel = () => {
    navigate("/admin/exam-registered-students");
  };
 
  /* ------------------------------------------------
     UI
  ------------------------------------------------ */
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FCEAEA] to-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white p-8 rounded-2xl shadow-xl border">
          <h1 className="text-4xl font-bold text-center text-[#A81411] mb-8">
            SEND PAYMENT LINK
          </h1>
 
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}
 
          <form onSubmit={handlePaymentFormSubmit} className="grid grid-cols-2 gap-6">
            {/* <div className="relative w-full">
              <input
                type="text"
                name="studentId"
                value={paymentFormData.studentId}
                readOnly
                className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-gray-100 shadow-sm"
              />
              <label className="absolute left-4 top-1 text-xs text-[#7E0F0D]">
                Student ID
              </label>
            </div> */}
 
            <div className="relative w-full">
              <input
                type="text"
                name="studentName"
                value={paymentFormData.studentName}
                readOnly
                className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-gray-100 shadow-sm"
              />
              <label className="absolute left-4 top-1 text-xs text-[#7E0F0D]">
                Student Name
              </label>
            </div>
 
            <div className="relative w-full">
              <input
                type="email"
                name="emailId"
                value={paymentFormData.emailId}
                readOnly
                className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-gray-100 shadow-sm"
              />
              <label className="absolute left-4 top-1 text-xs text-[#7E0F0D]">
                Email ID
              </label>
            </div>
 
            <div className="relative w-full">
              <input
                type="number"
                name="paymentAmount"
                value={paymentFormData.paymentAmount}
                onChange={handlePaymentFormChange}
                placeholder=" "
                required
                className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-white shadow-sm
                focus:ring-2 focus:ring-[#A81411]"
              />
              <label className="absolute left-4 top-1 text-xs text-[#7E0F0D]">
                Payment Amount *
              </label>
            </div>
 
            <div className="relative w-full">
              <input
                type="url"
                name="paymentLink"
                value={paymentFormData.paymentLink}
                onChange={handlePaymentFormChange}
                placeholder=" "
                required
                className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-white shadow-sm
                focus:ring-2 focus:ring-[#A81411]"
              />
              <label className="absolute left-4 top-1 text-xs text-[#7E0F0D]">
                Payment Link URL *
              </label>
            </div>
 
            <div className="relative w-full col-span-2">
              <textarea
                name="description"
                value={paymentFormData.description}
                onChange={handlePaymentFormChange}
                placeholder=" "
                rows={4}
                className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-white shadow-sm
                focus:ring-2 focus:ring-[#A81411]"
              />
              <label className="absolute left-4 top-1 text-xs text-[#7E0F0D]">
                Description
              </label>
            </div>
 
            <div className="col-span-2 flex gap-4">
              <button
                type="submit"
                className="flex-1 bg-[#A81411] text-white py-3 rounded-xl hover:bg-[#8B0F0D] transition-colors"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Payment Link"}
              </button>
 
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-500 text-white py-3 rounded-xl hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}