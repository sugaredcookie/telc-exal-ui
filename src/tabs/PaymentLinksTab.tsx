import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import { useAuthStore } from "../store/authStore";
import InvoicePrint from "../components/Invoice";

interface Registration {
  registrationID: string;
  studentID: string;
  studentRegNumber: string;
  registrationStatus: string;
  examType: string;
  hasAgreedToTerms: boolean;
  createdDate: string;
  examRegister?: {
    address: string;
    city: string;
    state: string;
    country: string;
  };
  scheduledExam: {
    scheduledExamID: string;
    examDate: string;
    examTimeWritten: string;
    intakeCompleteWritten: number;
    intakeSpeaking: number;
    seatsFilledComplete: number;
    seatsFilledSpeaking: number;
    examLevel: {
      examLevelID: string;
      levelName: string;
      totalAmount: number;
      spliteAmount: string;
    };
  };
  // Add other fields as needed
}

const PaymentLinksTab: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = localStorage.getItem("user");
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [specificRegistrationId, setSpecificRegistrationId] = useState<
    string | null
  >(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoiceRegistrationId, setInvoiceRegistrationId] = useState<string | null>(null);

  // useEffect(() => {
  //   // Check if we have a specific registration ID from navigation state
  //   const state = location.state as { registrationId?: string };
  //   if (state?.registrationId) {
  //     setSpecificRegistrationId(state.registrationId);
  //   }
  // }, [location.state]);


  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        if (!user) {
          setError("User not authenticated");
          setLoading(false);
          return;
        }
        console.log("User :", user);
        console.log("User :", user);
        console.log("User :", user);

        // Fetch all registrations for the student
        const response = await apiClient.get(
          `${API_ENDPOINTS.getRegistrationByStudentId}/${user}`
        );
        console.log("Fetched registrations:", response.data);
        if (response.data) {
          let pendingRegistrations = response.data.filter(
            (reg: Registration) => reg.registrationStatus === "Pending"
          );

          // Check if we have a specific scheduledExamID from navigation state to filter
          const state = location.state as {
            registrationId?: string;
            scheduledExamID?: string;
          };
          const scheduledExamID = state?.scheduledExamID;

          if (scheduledExamID) {
            // Filter registrations by the specific scheduledExamID
            pendingRegistrations = pendingRegistrations.filter(
              (reg: Registration) => reg.scheduledExam.scheduledExamID === scheduledExamID
            );
          }

          setRegistrations(pendingRegistrations);
        } else {
          setError("Failed to load registrations");
        }
      } catch (err: any) {
        console.error("Error fetching registrations:", err);
        setError(err.response?.data?.message || "Error loading registrations");
      } finally {
        setLoading(false);
      }
    };

    // Small delay to ensure registration is saved before fetching
    const delay = specificRegistrationId ? 1000 : 0;
    const timer = setTimeout(fetchRegistrations, delay);

    return () => clearTimeout(timer);
  }, [user, specificRegistrationId, location.state]);

  const handlePayNow = (registrationId: string, amount: number) => {
    navigate(`/checkout/${registrationId}`, { state: { amount } });
  };

  const handleDownloadInvoice = (registrationId: string) => {
    setInvoiceRegistrationId(registrationId);
    setShowInvoice(true);
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <h2 className="text-3xl font-bold text-black border-b pb-3">
          Payment Links
        </h2>
        <p className="text-black">Loading payment options...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 space-y-6">
        <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
          Payment Links
        </h2>
        <p className="text-black-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
        Payment Links
      </h2>
      <p className="text-gray-600">
        Please click "Pay Now" to complete your outstanding fees.
      </p>

      <div className="space-y-4">
        {registrations.length === 0 ? (
          <p className="text-gray-600">No pending payments found.</p>
        ) : (
          registrations.map((registration) => {
            const { examType, scheduledExam } = registration;
            const addressInfo = registration.examRegister;

            let isPayDisabled = false;

            if (examType === "written" || examType === "complete") {
              isPayDisabled =
                scheduledExam.intakeCompleteWritten <
                scheduledExam.seatsFilledComplete;
            }

            if (examType === "speaking") {
              isPayDisabled =
                scheduledExam.intakeSpeaking <
                scheduledExam.seatsFilledSpeaking;
            }

            return (
              <div
                key={registration.registrationID}
                className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {scheduledExam.examLevel.levelName} -{" "} {examType.toUpperCase()}
                  </p>

                  <p className="text-sm text-gray-600">
                    Exam Date:{" "}
                    {new Date(scheduledExam.examDate).toLocaleDateString()} at{" "}
                    {scheduledExam.examTimeWritten}
                  </p>


                  {addressInfo && (
                    <p className="text-sm text-gray-600">
                      Address: {addressInfo.address}, {addressInfo.city}, {addressInfo.state}, {addressInfo.country}
                    </p>
                  )}
                  <p className="text-sm text-[#A81411] font-bold">
                    Amount: ₹{" "}
                    {scheduledExam.examLevel.totalAmount.toLocaleString()}
                  </p>

                  <p className="text-xs text-gray-500">
                    {scheduledExam.examLevel.spliteAmount}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handlePayNow(registration.registrationID, scheduledExam.examLevel.totalAmount)}
                    disabled={isPayDisabled}
                    className={`py-2 px-4 rounded-lg text-sm transition-colors
                    ${isPayDisabled
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-[#0A3D62] text-white hover:bg-blue-800"
                      }`}
                    >
                    Pay Now
                  </button>
                  {/* HIDDEN: Download Invoice is now correctly withheld until actual payment succeeds */}
                </div>

              </div>
            );
          })
        )}
      </div>

      {showInvoice && invoiceRegistrationId && (
        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', visibility: 'hidden' }}>
          <InvoicePrint registrationId={invoiceRegistrationId} />
        </div>
      )}

    </div>
  );
};

export default PaymentLinksTab;
