import React, { useState, useEffect } from 'react';
import apiClient from '../services/api/axios';
import { API_ENDPOINTS } from '../store/apiEndpoints';
import toast from 'react-hot-toast';
import AdmitCard from '../components/AdmitCard';
import PaymentReceipt from '../components/PaymentRecipt';

interface RegisteredExam {
  registrationId: string;
  studentRegNumber: string;
  examType: string;
  registrationStatus: string;
  scheduledExam: {
    examDate: string;
    examLevel: {
      levelName: string;
      totalAmount: number;
    };
  };
  student: {
    firstName: string;
    surname: string;
  };
  invoices?: any[];
  admitCardUrl?: string;
  paymentReceiptUrl?: string;
  resultUrl?: string;
}

const DownloadCenterTab: React.FC = () => {
  const user = localStorage.getItem('user');
  const [registeredExams, setRegisteredExams] = useState<RegisteredExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedExam, setSelectedExam] = useState<RegisteredExam | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showAdmitCardModal, setShowAdmitCardModal] = useState(false);
  const [showPaymentReceiptModal, setShowPaymentReceiptModal] = useState(false);
  const [selectedRegistrationId, setSelectedRegistrationId] = useState<string | null>(null);
  const [selectedPaymentRegistrationId, setSelectedPaymentRegistrationId] = useState<string | null>(null);

  useEffect(() => {
    console.log('User ID:', user);
    if (user) {
      fetchStudentDetails();
      fetchRegisteredExams();

    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchStudentDetails = async () => {
    const response = await apiClient.get(`/api/Students/${user}/details`);
    console.log("details response : ", response.data.data);
  }
  const fetchRegisteredExams = async () => {
    if (!user) {
      toast.error('Please log in to view your registered exams');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await apiClient.get(`${API_ENDPOINTS.getRegistrationByStudentId}/${user}`);
      // console.log("result : ", response.data);
      const exams = Array.isArray(response.data?.data)
        ? response.data.data
        : Array.isArray(response.data)
          ? response.data
          : [];
      setRegisteredExams(exams);
      // console.log(" ⏱️ exams : ",exams);
    } catch (error) {
      console.error('Failed to fetch registered exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      // If it's a URL, open in new tab
      if (url.startsWith('http')) {
        window.open(url, '_blank');
      } else {
        toast.error('Download link not available');
      }
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('Failed to download file');
    }
  };

  const handleViewInvoice = (exam: RegisteredExam) => {
    setSelectedExam(exam);
    setShowInvoiceModal(true);
  };

  const handleViewAdmitCard = (exam: RegisteredExam) => {
    console.log("Admit Card for registration ID:", exam?.registrationID);
    setSelectedRegistrationId(exam?.registrationID);
    setShowAdmitCardModal(true);
  };

  const handleViewPaymentReceipt = (exam: RegisteredExam) => {
    console.log("Payment Receipt for registration ID:", exam?.registrationID);
    setSelectedPaymentRegistrationId(exam?.registrationID);
    setShowPaymentReceiptModal(true);
  };

  const getAvailableDownloads = (exam: RegisteredExam) => {
    const downloads = [];

    // Invoice - always available for completed registrations
    if (exam.registrationStatus === 'Completed' || exam.registrationStatus === 'Paid') {
      downloads.push({
        name: `Invoice - ${exam.scheduledExam.examLevel.levelName} (${exam.examType})`,
        type: "Invoice",
        format: "PDF",
        action: () => handleViewInvoice(exam)
      });
    }

    // Admit Card - always show for registered exams
    downloads.push({
      name: `Admit Card - ${exam.studentRegNumber}`,
      type: "Admit Card",
      format: "PDF",
      action: () => handleViewAdmitCard(exam)
    });

    // Payment Receipt - always show for registered exams
    downloads.push({
      name: `Payment Receipt - ${exam.studentRegNumber}`,
      type: "Receipt",
      format: "PDF",
      action: () => handleViewPaymentReceipt(exam)
    });

    // Payment Receipt (download if URL available)
    if (exam.paymentReceiptUrl) {
      downloads.push({
        name: `Payment Receipt Download - ${exam.studentRegNumber}`,
        type: "Receipt Download",
        format: "PDF",
        action: () => handleDownload(exam.paymentReceiptUrl!, `PaymentReceipt_${exam.studentRegNumber}.pdf`)
      });
    }

    // Result
    if (exam.resultUrl) {
      downloads.push({
        name: `Result - ${exam.studentRegNumber}`,
        type: "Result",
        format: "PDF",
        action: () => handleDownload(exam.resultUrl!, `Result_${exam.studentRegNumber}.pdf`)
      });
    }

    return downloads;
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
          Download Center
        </h2>
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#A81411]"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
        Download Center
      </h2>
      <p className="text-black">Download your important documents and receipts for registered exams.</p>

      {registeredExams.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-black">No registered exams found.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {registeredExams.map((exam) => {
            const availableDownloads = getAvailableDownloads(exam);

            return (
              <div key={exam.registrationId} className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    {/* <h3 className="text-lg font-semibold text-gray-800">
                      {exam.student?.firstName} {exam.student.surname}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Registration: {exam.studentRegNumber} | {exam.examType} Exam
                    </p> */}
                    <p className="text-sm text-gray-600">
                      {exam.scheduledExam.examLevel.levelName} - {new Date(exam.scheduledExam.examDate).toLocaleDateString()}
                    </p>
                    {/* <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                      exam.registrationStatus === 'Completed' || exam.registrationStatus === 'Paid'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {exam.registrationStatus}
                    </span> */}
                  </div>
                </div>

                {availableDownloads.length === 0 ? (
                  <p className="text-gray-500 text-sm">No documents available for download yet.</p>
                ) : (
                  <div className="space-y-3">
                    <h4 className="font-medium text-gray-700">Available Downloads:</h4>
                    {availableDownloads.map((download, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-800">{download.name}</p>
                          <p className="text-sm text-gray-500">{download.type} ({download.format})</p>
                        </div>
                        <button
                          onClick={download.action}
                          className="bg-[#A81411] text-white py-2 px-4 rounded-lg text-sm hover:bg-[#8F110F] transition-colors"
                        >
                          {download.type === 'Invoice' ? 'View' : 'Download'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Invoice Modal */}
      {showInvoiceModal && selectedExam && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Invoice</h3>
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <div className="text-center text-gray-500 py-8">
                <p>Invoice generation coming soon...</p>
                <p className="text-sm mt-2">Registration: {selectedExam.studentRegNumber}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admit Card Modal */}
      {showAdmitCardModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Admit Card</h3>
                <button
                  onClick={() => setShowAdmitCardModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <div className="overflow-y-auto max-h-[70vh]">
                <AdmitCard registrationId={selectedRegistrationId || undefined} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Payment Receipt Modal */}
      {showPaymentReceiptModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Payment Receipt</h3>
                <button
                  onClick={() => setShowPaymentReceiptModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <div className="overflow-y-auto max-h-[70vh]">
                <PaymentReceipt registrationId={selectedPaymentRegistrationId || undefined} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DownloadCenterTab;