import { useEffect, useState, useRef } from "react";
import "../styles/AdmitCard.css";
import UniversityLogo from "../assets/Mumbai_University.png";
import TelcLogo from "../assets/telclogo.png"; // replace with your telc icon
import { useApiUpdate } from "../services/api/useApiUpdate";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface ExamLevel {
  examLevelId: string;
  levelName: string;
  totalAmount: number;
  spliteAmount: string;
  createdDate: string;
  updatedDate: string;
  isDeleted: boolean;
  deletedDate: string | null;
  deletedBy: string | null;
}

interface ScheduledExam {
  scheduledExamId: string;
  examDate: string;
  reportingTimeWritten: string;
  examTimeWritten: string;
  reportingTimeSpeaking: string;
  examTimeSpeaking: string;
  location: string;
  scheduleExamDay: string;
  seatsFilledComplete: number;
  seatsFilledSpeaking: number;
  createdDate: string;
  updatedDate: string;
  isDeleted: boolean;
  deletedDate: string | null;
  deletedBy: string | null;
  examLevel: ExamLevel;
}

interface Registration {
  registrationId: string;
  studentId: string;
  studentRegNumber: string;
  scheduledExamId: string;
  registrationStatus: string;
  examType: string;
  partialExamProofPath: string | null;
  photoPath: string;
  signaturePath: string;
  idProofPath: string;
  paymentReceiptPath: string | null;
  admitCardPath: string | null;
  resultPath: string | null;
  hasAgreedToTerms: boolean;
  studentStatus: boolean;
  createdDate: string;
  updatedDate: string;
  isDeleted: boolean;
  deletedDate: string | null;
  deletedBy: string | null;
  feedback: string | null;
  scheduledExam: ScheduledExam;
}

interface ExamRegister {
  examRegisterId: string;
  studentId: string;
  address: string;
  motherTongue: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  createdDate: string;
  updatedDate: string;
  isDeleted: boolean;
  deletedDate: string | null;
  deletedBy: string | null;
}

interface StudentData {
  studentId: string;
  surname: string;
  firstName: string;
  emailId: string;
  dateOfBirth: string;
  placeOfBirth: string;
  gender: string;
  countryCode: string;
  contactNo: string;
  admPermission: boolean;
  createdDate: string;
  updatedDate: string;
  isDeleted: boolean;
  deletedDate: string | null;
  deletedBy: string | null;
  examRegister: ExamRegister;
  registrations: Registration[];
}

interface AdmitCardProps {
  registrationId?: string;
}

export default function AdmitCard({ registrationId }: AdmitCardProps) {
  const studentId = localStorage.getItem("user");
  const { update } = useApiUpdate();
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const admitCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return "";
    return timeStr.replace(":", ".") + " hrs";
  };

  const downloadAdmitCard = async (index: number) => {
    const element = admitCardRefs.current[index];
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`AdmitCard_${studentData?.firstName}_${studentData?.surname}_${index + 1}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  useEffect(() => {
    const fetchData = () => {
      update({
        endpoint: `api/Students/${studentId}/details`,
        method: 'get'
      }).then((response) => {
        const res = response as { data: StudentData };
        console.log("Admit Card Data:", response);
        if (res && res.data) {
          setStudentData(res.data);
        }
      }).catch((error) => {
        console.error("Error fetching Admit Card data:", error);
      });
    };
    if (studentId) {
      fetchData();
    }
  }, [studentId, update]);

  if (!studentData) {
    return <div className="admit-card-wrapper align-center justify-center">Loading Admit Cards...</div>;
  }

  const registrations = studentData.registrations || [];

  if (registrations.length === 0) {
    return <div className="admit-card-wrapper align-center justify-center">No registrations found.</div>;
  }

    console.log("Registration Id:", registrationId);

  // Filter for specific registration if registrationId is provided
  const filteredRegistrations = registrationId
  ? registrations.filter(reg => reg.registrationId === registrationId)
  : registrations;
  
  console.log("Filtered Registrations:", registrations);

  if (filteredRegistrations.length === 0) {
    return <div className="admit-card-wrapper align-center justify-center">Admit card not found for this registration.</div>;
  }

  return (
    <div>
      {filteredRegistrations.map((reg, index) => {
        const exam = reg.scheduledExam;
        const examLevel = exam?.examLevel;

        const examDetails = [];
        if (reg.examType === "complete" || reg.examType === "written") {
          examDetails.push({
            no: examDetails.length + 1,
            subject: "Written Exam",
            date: formatDate(exam?.examDate),
            time: exam?.examTimeWritten 
              ? `${formatTime(exam.examTimeWritten)} - ${formatTime(exam.examTimeWritten.replace(/^\d{2}/, (h) => (parseInt(h) + 3).toString().padStart(2, '0')))}`
              : "N/A",
            reporting: formatTime(exam?.reportingTimeWritten),
          });
        }
        if (reg.examType === "complete" || reg.examType === "speaking") {
          examDetails.push({
            no: examDetails.length + 1,
            subject: "Speaking Exam",
            date: formatDate(exam?.examDate),
            time: exam?.examTimeSpeaking ? `${formatTime(exam.examTimeSpeaking)} onwards` : "N/A",
            reporting: formatTime(exam?.reportingTimeSpeaking),
          });
        }

        const data = {
          admitCardNo: reg.studentRegNumber || "N/A",
          examName: examLevel?.levelName || "N/A",
          examDate: formatDate(exam?.examDate),
          candidate: {
            name: `${studentData.firstName || ""} ${studentData.surname || ""}`.trim(),
            reportingTime: formatTime(
              reg.examType === "speaking" ? exam?.reportingTimeSpeaking : exam?.reportingTimeWritten
            ),
            dob: formatDate(studentData.dateOfBirth),
            gender: studentData.gender || "N/A",
          },
          center: exam?.location || "N/A",
          examDetails,
        };

        return (
          <div key={reg.registrationId} className="mb-8">
            <div className="flex justify-end mb-4">
              <button
                onClick={() => downloadAdmitCard(index)}
                className="bg-[#A81411] text-white py-2 px-4 rounded-lg hover:bg-[#8F110F] transition-colors"
              >
                Download Admit Card
              </button>
            </div>
            <div
              ref={(el) => (admitCardRefs.current[index] = el)}
              className="admit-card-wrapper align-center justify-center "
            >

            {/* HEADER */}
            <div className="header">
              <img src={UniversityLogo} className="uni-logo" alt="University Logo" />
              <div className="header-center">
                <h2>Department of German, University of Mumbai</h2>
                <h3>ADMIT CARD FOR Telc German Examination</h3>
              </div>
              <img src={TelcLogo} className="telc-logo" alt="Telc Logo" />
            </div>

            {/* INFO + PHOTO/SIGN */}
            <div className="info-block">
              <div className="info-left">
                <table>
                  <tbody>
                    <tr>
                      <td>Admit Card No.</td>
                      <td>: {data.admitCardNo}</td>
                    </tr>
                    <tr>
                      <td>Examination</td>
                      <td>: {data.examName}</td>
                    </tr>
                    <tr>
                      <td>Date of the exam</td>
                      <td>: {data.examDate}</td>
                    </tr>
                    <tr>
                      <td>Name of the candidate</td>
                      <td>: {data.candidate.name}</td>
                    </tr>
                    <tr>
                      <td>Reporting time</td>
                      <td>: {data.candidate.reportingTime}</td>
                    </tr>
                    <tr>
                      <td>Date of Birth</td>
                      <td>: {data.candidate.dob}</td>
                    </tr>
                    <tr>
                      <td>Gender</td>
                      <td>: {data.candidate.gender}</td>
                    </tr>
                    <tr>
                      <td>Examination Center</td>
                      <td>: {data.center}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="info-right">
                <div className="photo-box">
                  {reg.photoPath && <img src={reg.photoPath} alt="Photograph" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
                <div className="sign-box">
                  {reg.signaturePath && <img src={reg.signaturePath} alt="Signature" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                </div>
                <div className="photo-sign-labels">Signature of Candidate</div>
              </div>
            </div>

            {/* EXAM DETAILS */}
            <h4 className="exam-details-title mb-3">Exam details:</h4>
            <table className="exam-table">
              <thead>
                <tr>
                  <th>Sr. No.</th>
                  <th>Subject</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Reporting Time</th>
                </tr>
              </thead>
              <tbody>
                {data.examDetails.map((row) => (
                  <tr key={row.no}>
                    <td>{row.no}</td>
                    <td>{row.subject}</td>
                    <td>{row.date}</td>
                    <td>{row.time}</td>
                    <td>{row.reporting}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* INSTRUCTIONS */}
            <div className="instructions">
              <h4>INSTRUCTIONS</h4>
              <ul>
                <li>Candidate will not be allowed once the instructions of the exam start.</li>
                <li>
                  In addition to the Admit Card, candidate must carry valid official identity
                  proof in original with a recent photograph before the examination commences.
                  Photocopy will not be accepted.
                </li>
                <li>
                  Candidate should read carefully the undertaking signed by them at the time of registration.
                </li>
                <li>
                  Candidate should occupy the correct seat as arranged and intimated by the examination centre.
                </li>
                <li>
                  Mobile phones, smart watches or any kind of electronic device are not allowed
                  into the examination hall other than those permitted by the examination rules.
                </li>
              </ul>
            </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
