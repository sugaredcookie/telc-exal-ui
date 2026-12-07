import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import toast from "react-hot-toast";
import { isAuthenticatedByType } from "../services/auth/tokenService";

type ScheduledExamCard = {
  date: string;
  day: string;
  level: string;
  levelId: string;
  scheduledExamId: string;
  location?: string;
  writtenTime: string;
  writtenLabel: string;
  intake: string;
  intakeSpeaking: string;
  reportingWritten: string;
  speakingTime: string;
  speakingLabel: string;
  speakingReporting: string;
};

type ExamLevel = {
  examLevelId: string;
  levelName: string;
  totalAmount: number;
  spliteAmount?: string;
};

const ExamSchedule: React.FC = () => {
  const [examData, setExamData] = useState<ScheduledExamCard[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [levels, setLevels] = useState<ExamLevel[]>([]);

  const user = isAuthenticatedByType('student');

  useEffect(() => {
    const fetchSchedule = async () => {
      setLoading(true);
      try {
        // 1) Fetch all exam levels so we can map examLevelId -> levelName (A1, A2, ...) and fees
        const levelsRes = await apiClient.get(API_ENDPOINTS.getExamLevels);
        const levelsData = Array.isArray(levelsRes.data) ? levelsRes.data : [];
        
        // Store levels with fees data
        const levelsWithFees: ExamLevel[] = levelsData.map((lvl: any) => ({
          examLevelId: lvl.examLevelId,
          levelName: lvl.levelName,
          totalAmount: lvl.totalAmount || 0,
          spliteAmount: lvl.spliteAmount || undefined,
        }));
        setLevels(levelsWithFees);

        const levelMap = new Map<string, string>();
        levelsData.forEach((lvl: any) => {
          if (lvl?.examLevelId && lvl?.levelName) {
            levelMap.set(lvl.examLevelId, lvl.levelName);
          }
        });

        // 2) Fetch all scheduled exams from backend (scheduleExamController)
        const examsRes = await apiClient.get(API_ENDPOINTS.getScheduledExams);
        const rawExams = Array.isArray(examsRes.data)
          ? examsRes.data
          : examsRes.data?.data ?? [];

        const formatted: ScheduledExamCard[] = rawExams.map((exam: any) => {
          const dateObj = exam.examDate ? new Date(exam.examDate) : null;

          return {
            scheduledExamId: exam.scheduledExamId ?? "",
            location: exam.location ?? "",
            date: dateObj
              ? dateObj.toLocaleDateString("de-DE") // 10.11.2025 style
              : exam.examDate ?? "",
            day:
              exam.scheduleExamDay ||
              (dateObj
                ? dateObj.toLocaleDateString("en-US", { weekday: "long" })
                : ""),
            level: levelMap.get(exam.examLevelId) ?? "Unknown",
            levelId: exam.examLevelId ?? "",
            writtenTime:
              exam.examTimeWritten && exam.reportingTimeWritten
                ? `${exam.reportingTimeWritten} - ${exam.examTimeWritten}`
                : exam.examTimeWritten ?? "",
            writtenLabel: "Written / Complete Exam",
            intake:
              exam.intakeCompleteWritten !== undefined &&
              exam.intakeCompleteWritten !== null
                ? String(exam.intakeCompleteWritten)
                : "",
            intakeSpeaking:
              exam.intakeSpeaking !== undefined &&
              exam.intakeSpeaking !== null
                ? String(exam.intakeSpeaking)
                : "",
            reportingWritten:
              exam.reportingTimeWritten ?? "Reporting time not set",
            speakingTime:
              exam.examTimeSpeaking && exam.reportingTimeSpeaking
                ? `${exam.reportingTimeSpeaking} - ${exam.examTimeSpeaking}`
                : exam.examTimeSpeaking ?? "",
            speakingLabel: "Speaking Exam",
            speakingReporting:
              exam.reportingTimeSpeaking ?? "Reporting time not set",
          };
        }).filter((exam: ScheduledExamCard) => exam.level !== "Unknown");

        // Sort by level alphabetically
        formatted.sort((a, b) => a.level.localeCompare(b.level));

        setExamData(formatted);
      } catch (err: any) {
        console.error("Failed to load scheduled exams:", err);
        toast.error(
          err?.response?.data?.message ||
            "Unable to load exam schedule from server"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  return (
    <div className="w-full flex justify-center py-4 sm:py-6 md:py-10 px-2 sm:px-4">
      <div className="max-w-5xl w-full">

        <div className="bg-white p-4 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl shadow-lg border border-gray-200">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-gray-800 mb-3 sm:mb-4">
            telc German Exam Schedule
          </h1>

          <p className="text-center text-gray-600 text-xs sm:text-sm md:text-[15px] mb-6 sm:mb-8 leading-relaxed px-2">
            <span className="font-semibold">Exam Venue:</span> RUSA Computer Lab,  
            Second Floor, Ambedkar Bhavan, University of Mumbai,  
            Kalina Campus, Mumbai 400098
          </p>

          {/* ALL FEES BOX */}
          {/* <div className="bg-white border rounded-xl p-5 mb-10 shadow">
            <h3 className="font-semibold text-lg mb-3 text-[#0A3D62]">
              Level-wise Exam Fees
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-[14px]">
              {Object.entries(levelFees).map(([level, fee]) => (
                <p
                  key={level}
                  className="bg-gray-50 p-2 rounded border text-gray-700"
                >
                  <b>{level}:</b> {fee}
                </p>
              ))}
            </div>
          </div> */}

          {/* ALL EXAMS */}
          {loading ? (
            <p className="text-center text-gray-600 text-base sm:text-lg mt-6">
              Loading latest exam schedule...
            </p>
          ) : examData.length === 0 ? (
            <p className="text-center text-red-700 text-base sm:text-lg mt-6">
              No scheduled exams found.
            </p>
          ) : (
            <div className="space-y-4 sm:space-y-6 md:space-y-8">
              {examData.map((exam, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-5 shadow-sm bg-gray-50 hover:shadow-md transition-all"
                >
                  {/* HEADER */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-0 mb-3">
                    <h2 className="text-base sm:text-lg md:text-xl font-semibold text-[#0A3D62] break-words">
                      {exam.level} – {exam.date} ({exam.day})
                    </h2>

                    {/* AUTO FEES */}
                    <p
                      className="text-[11px] sm:text-xs md:text-[14px] text-gray-700 bg-white px-2 sm:px-3 py-1 rounded-lg shadow border border-gray-200 
                    hover:shadow-lg whitespace-nowrap"
                    >
                      <span className="font-semibold">Fees:</span>{" "}
                      <span className="text-[10px] sm:text-xs">
                        {(() => {
                          const levelData = levels.find(
                            (l) => l.examLevelId === exam.levelId
                          );
                          if (levelData?.spliteAmount) {
                            return levelData.spliteAmount;
                          }
                          if (levelData?.totalAmount) {
                            return `Rs. ${levelData.totalAmount.toLocaleString("en-IN", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}/-`;
                          }
                          return "Please contact for fees";
                        })()}
                      </span>
                    </p>
                  </div>

                  {/* GRID */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2fr_2fr_1fr] gap-3 sm:gap-4 text-xs sm:text-sm md:text-[14px] text-gray-700">
                    {/* WRITTEN */}
                    <div
                      className="p-3 sm:p-4 bg-white rounded-lg shadow border border-gray-200 
                    hover:shadow-lg "
                    >
                      <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-[15px]">
                        {exam.writtenLabel}
                      </h3>

                      <div className="space-y-1">
                        <p className="break-words">
                          <b>Timing:</b> {exam.writtenTime || "Not announced"}
                        </p>
                        {exam.intake && (
                          <p>
                            <b>Intake:</b> {exam.intake}
                          </p>
                        )}
                        <p className="break-words">
                          <b>Reporting:</b> {exam.reportingWritten}
                        </p>
                        <p>
                          <b>Place:</b> {exam.location}
                        </p>
                      </div>
                    </div>

                    {/* SPEAKING */}
                    <div
                      className="p-3 sm:p-4 bg-white rounded-lg shadow border border-gray-200 
                    hover:shadow-lg "
                    >
                      <h3 className="font-semibold text-gray-800 mb-2 text-sm sm:text-[15px]">
                        {exam.speakingLabel}
                      </h3>

                      <div className="space-y-1">
                        <p className="break-words">
                          <b>Timing:</b> {exam.speakingTime || "Not announced"}
                        </p>
                        <p>
                          <b>Intake:</b> {exam.intakeSpeaking || "Not specified"}
                        </p>
                        <p className="break-words">
                          <b>Reporting:</b> {exam.speakingReporting}
                        </p>
                        <p>
                          <b>Place:</b> {exam.location}
                        </p>
                      </div>
                    </div>

                    {/* BUTTON */}
                    <div className="flex justify-center items-center md:col-span-2 lg:col-span-1">
                      <Link
                        to={
                          user
                            // Logged-in student: go directly to internal exam calendar (level-wise)
                            ? "/exam-calender"
                            // Not logged in: go to login, then redirect directly to internal exam calendar
                            : `/login?redirect=${encodeURIComponent("/exam-calender")}`
                        }
                        className="w-full md:w-auto"
                      >
                        <button className="w-full md:w-auto px-4 sm:px-6 py-2 bg-[#a81411] text-white rounded-lg text-xs sm:text-sm font-semibold shadow-md hover:bg-[#8f110f] transition">
                          Apply Now
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default ExamSchedule;
