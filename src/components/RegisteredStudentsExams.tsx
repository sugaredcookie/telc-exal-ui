import React, { useState, useEffect, useRef } from "react";
import { useApi } from "../services/api/useApi";
import toast from "react-hot-toast";

import { ToastContainer } from "../services/toastService";
import API_ENDPOINTS from "../store/apiEndpoints";
import { useApiUpdate } from "../services/api/useApiUpdate";
import { ToastBar } from "react-hot-toast";

interface ExamLevel {
  examLevelId: string;
  levelName: string;
  ActiveStatus: boolean;
  TotalAmount: number;
  SpliteAmount: number;
}

interface ScheduledExam {
  scheduledExamId: string;
  examLevelId: string;
  levelName: string;
  examDate: string;
  ReportingTimeWritten: string;
  ExamTimeWritten: string;
  ReportingTimeSpeaking: string;
  ExamTimeSpeaking: string;
  Location: string;
  scheduleExamDay: string;
  IntakeCompleteWritten: number;
  IntakeSpeaking: number;
  SeatsFilledComplete: number;
  SeatsFilledSpeaking: number;
}

interface StudentRegistration {
  registrationID: string;
  studentID: string;
  studentRegNumber: string;
  registrationStatus: string;
  examType: string;
  HasAgreedToTerms: boolean;
  CreatedDate: string;
  PhotoUrl: string;
  SignatureUrl: string;
  IDProofUrl: string;
  PartialExamProofUrl: string;
  PaymentReceiptUrl: string;
  AdmitCardUrl: string;
  resultUrl: string;
  student: {
    studentID: string;
    firstName: string;
    surname: string;
    emailID: string;
    ContactNo: string;
    DateOfBirth: string;
    Gender: string;
  };
  ScheduledExam: {
    ScheduledExamID: string;
    ExamDate: string;
    ExamTimeWritten: string;
    ExamLevel: {
      ExamLevelID: string;
      LevelName: string;
      TotalAmount: number;
      SpliteAmount: number;
    };
  };
}

const RegisteredStudentsExams: React.FC = () => {
  const [selectedExamLevel, setSelectedExamLevel] = useState("");
  const [selectedSchedule, setSelectedSchedule] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingStudent, setUploadingStudent] = useState("");
  const [schedules, setSchedules] = useState<ScheduledExam[]>([]);
  const [students, setStudents] = useState<StudentRegistration[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { update, isLoading } = useApiUpdate();
  const { data: examLevels, fetchData: fetchExamLevels } = useApi<ExamLevel[]>(
    API_ENDPOINTS.getExamLevels
  );

  /* =========================
     LOAD EXAM LEVELS
  ========================== */
  useEffect(() => {
    fetchExamLevels();
  }, [fetchExamLevels]);

  /* =========================
     LOAD SCHEDULES
  ========================== */
  useEffect(() => {
    if (!selectedExamLevel) return;

    const fetchSchedules = async () => {
      const data = (await update({
        endpoint: `/api/ScheduledExams/byexamlevel/${selectedExamLevel}`,
        method: "get",
      })) as any;
      setSchedules(data);
      setSelectedSchedule("");
      setStudents([]);
    };

    fetchSchedules();
  }, [selectedExamLevel, update]);

  /* =========================
     LOAD STUDENTS
  ========================== */
  useEffect(() => {
    if (!selectedSchedule) return;

    const fetchStudents = async () => {
      const data = (await update({
        endpoint: `/api/Registrations/byscheduledexam/${selectedSchedule}`,
        method: "get",
      })) as any;

      setStudents(data);
    };

    fetchStudents();
  }, [selectedSchedule, update]);

  /* =========================
     FILE HANDLING
  ========================== */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const maxSize = 1024 * 1024; // 1 MB
      if (file.size > maxSize) {
        toast.error("File size must be less than 1 MB");
        setSelectedFile(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        return;
      }
    }
    setSelectedFile(file);
  };

  const fileToBase64 = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result!.toString().split(",")[1]);
      reader.onerror = reject;
    });

  /* =========================
     UPLOAD RESULT
  ========================== */
  const uploadResult = async (registrationId: string) => {
    if (!selectedFile) {
      toast.error("Please select a file before uploading");
      return;
    }

    setUploadingStudent(registrationId);
    // toast.info('Uploading result...');

    try {
      const base64 = await fileToBase64(selectedFile);

      const response = await update({
        endpoint: `/api/Registrations/${registrationId}/uploadresult`,
        method: "put",
        data: {
          Base64File: base64,
          FileName: selectedFile.name,
        },
      });
      console.log("update : ", response);
      toast.success("Result uploaded successfully");
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Refresh students list to show updated result URL
      if (selectedSchedule) {
        const data = (await update({
          endpoint: `/api/Registrations/byscheduledexam/${selectedSchedule}`,
          method: "get",
        })) as any;
        setStudents(data);
      }
    } catch (error) {
      toast.error("Upload failed");
      console.error(error);
    } finally {
      setUploadingStudent("");
    }
  };

  /* =========================
     FILTERED STUDENTS
  ========================== */
  const filteredStudents = students.filter((s) => {
    if (!searchTerm) return true;

    const searchLower = searchTerm.toLowerCase();
    const registrationStatusMatch = s.registrationStatus
      .toLowerCase()
      .includes(searchLower);
    const examDateMatch = new Date(s.ScheduledExam.ExamDate)
      .toLocaleDateString()
      .toLowerCase()
      .includes(searchLower);

    return registrationStatusMatch || examDateMatch;
  });

  /* =========================
     UI
  ========================== */
  return (
    <>
      <ToastContainer />
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-6">Exam Result Management</h2>

        {/* Exam Level */}
        <select
          className="w-full p-2 border rounded mb-4"
          value={selectedExamLevel}
          onChange={(e) => setSelectedExamLevel(e.target.value)}
        >
          <option value="">Select Exam Level</option>
          {examLevels?.map((l) => (
            <option key={l.examLevelId} value={l.examLevelId}>
              {l.levelName}
            </option>
          ))}
        </select>

        {/* Schedule */}
        {selectedExamLevel && (
          <select
            className="w-full p-2 border rounded mb-4"
            value={selectedSchedule}
            onChange={(e) => setSelectedSchedule(e.target.value)}
          >
            <option value="">Select Schedule</option>
            {schedules.map((s) => (
              <option key={s.scheduledExamId} value={s.scheduledExamId}>
                {new Date(s.examDate).toLocaleDateString()} ({s.scheduleExamDay}
                )
              </option>
            ))}
          </select>
        )}

        {/* File */}
        {selectedSchedule && (
          <div className="mb-4">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="w-full p-2 border rounded"
            />
          </div>
        )}

        {/* Students */}
        {students.map((s) => (
          <div
            key={s.registrationID}
            className="flex justify-between items-center bg-white shadow p-4 mb-3 rounded"
          >
            <div>
              <h4 className="font-semibold">
                {s.student.firstName} {s.student.surname}
              </h4>
              <p className="text-sm text-gray-600">{s.studentRegNumber}</p>
              <p className="text-sm text-gray-600">{s.student.emailID}</p>
              {s.resultUrl && (
                <a
                  href={s.resultUrl}
                  target="_blank"
                  className="text-green-600 underline"
                >
                  View Result
                </a>
              )}
            </div>

            <button
              disabled={!selectedFile || uploadingStudent === s.registrationID}
              onClick={() => uploadResult(s.registrationID)}
              className="px-4 py-2 bg-blue-600 text-white rounded
                       disabled:bg-gray-400"
            >
              {uploadingStudent === s.registrationID
                ? "Uploading..."
                : "Upload"}
            </button>
          </div>
        ))}
      </div>
    </>
  );
};
export default RegisteredStudentsExams;
