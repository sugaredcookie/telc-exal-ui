import React, { useState, useEffect } from 'react';
import apiClient from '../services/api/axios';
import { API_ENDPOINTS } from '../store/apiEndpoints';
import toast from 'react-hot-toast';

interface DocumentInfo {
  name: string;
  status: string;
  url?: string;
  uploadedDate?: string;
}

interface RegisteredExam {
  registrationID: string;
  studentID: string;
  studentRegNumber: string;
  examType: string;
  registrationStatus: string;
  scheduledExam: {
    examDate: string;
    examLevel: {
      levelName: string;
    };
  };
  photoUrl?: string;
  idProofUrl?: string;
  signatureUrl?: string;
  partialExamProofUrl?: string;
  paymentReceiptUrl?: string;
  admitCardUrl?: string;
  resultUrl?: string;
  consentFormUrl?: string;
}

interface Student {
  studentID: string;
  firstName: string;
  surname: string;
  email: string;
}

const DocumentsTab: React.FC = () => {
  const user = localStorage.getItem('user');
  const [registeredExams, setRegisteredExams] = useState<RegisteredExam[]>([]);
  const [studentDetails, setStudentDetails] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchStudentDetails();
      fetchRegisteredExams();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchStudentDetails = async () => {
    if (!user) return;

    try {
      const response = await apiClient.get(`${API_ENDPOINTS.getRegistrationByStudentId}/${user}`);
      setStudentDetails(response.data);
    } catch (error) {
      console.error('Failed to fetch student details:', error);
    }
  };

  const fetchRegisteredExams = async () => {
    if (!user) {
      toast.error('Please log in to view your documents');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await apiClient.get(`${API_ENDPOINTS.getRegistrationByStudentId}/${user}`);
      console.log(response.data);
      const exams = Array.isArray(response.data?.data)
        ? response.data.data
        : Array.isArray(response.data)
          ? response.data
          : [];
      setRegisteredExams(exams);
    } catch (error) {
      console.error('Failed to fetch registered exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDocumentStatus = (url?: string) => {
    if (!url) return { status: "Not Uploaded", color: "text-gray-600 bg-gray-100" };
    if (url.includes('http')) return { status: "Uploaded", color: "text-green-600 bg-green-100" };
    return { status: "Processing", color: "text-yellow-600 bg-yellow-100" };
  };

  const getDocumentsForExam = (exam: RegisteredExam): DocumentInfo[] => {
    return [
      { name: "Photo", status: getDocumentStatus(exam.photoUrl).status, url: exam.photoUrl },
      { name: "ID Proof", status: getDocumentStatus(exam.idProofUrl).status, url: exam.idProofUrl },
      { name: "Signature", status: getDocumentStatus(exam.signatureUrl).status, url: exam.signatureUrl },
      {name: "Partial Exam Proof", status: getDocumentStatus(exam.partialExamProofUrl).status, url: exam.partialExamProofUrl},
      {name: "Consent Form / Undertaking", status: getDocumentStatus(exam.consentFormUrl).status, url: exam.consentFormUrl},
    ];
  };

  const getStatusColor = (status: string) => {
    if (status === "Uploaded") return "text-green-600 bg-green-100";
    if (status === "Processing") return "text-yellow-600 bg-yellow-100";
    if (status === "Not Uploaded") return "text-gray-600 bg-gray-100";
    return "text-red-600 bg-red-100";
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="space-y-3">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <h2 className="text-3xl font-bold text-[#0A3D62] border-b pb-3">
        Uploaded Documents
      </h2>
      <p className="text-black">
        Review the status of your submitted documents for each registered exam.
        {studentDetails && (
          <span className="block mt-2 font-medium">
             {studentDetails.firstName} {studentDetails.surname}
          </span>
        )}
      </p>

      <div className="space-y-6">
        {registeredExams.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-black">No registered exams found.</p>
          </div>
        ) : (
          registeredExams.map((exam, examIndex) => (
            <div key={exam.registrationID} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <div className="mb-4 pb-3 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-[#0A3D62]">
                  {exam.scheduledExam.examLevel.levelName} - {exam.examType}
                </h3>
                <p className="text-sm text-gray-600">
                  Registration No: {exam.studentRegNumber} | Exam Date: {new Date(exam.scheduledExam.examDate).toLocaleDateString()}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {getDocumentsForExam(exam).filter((doc) =>
                  exam.examType === "complete"
                    // || exam.examType === "written"
                    ? doc.name !== "Partial Exam Proof"
                    : true
                ).map((doc, docIndex) => (
                  <div key={docIndex} className="flex justify-between items-center p-3 bg-gray-50 rounded border">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{doc.name}</p>
                      {doc.url && (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className=" text-sm text-blue-600 hover:text-blue-800 "
                        >
                          View Document
                        </a>
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(doc.status)}`}
                    >
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DocumentsTab;