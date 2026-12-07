import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";

const ExamCalendar: React.FC = () => {
  const [levels, setLevels] = useState<any[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("");
  const [examDates, setExamDates] = useState<any[]>([]);
  const [loadingLevels, setLoadingLevels] = useState(false);
  const [loadingDates, setLoadingDates] = useState(false);

  const navigate = useNavigate();

  const isPastExam = (examDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // remove time

    const exam = new Date(examDate);
    exam.setHours(0, 0, 0, 0);

    return exam < today;
  };

  const isTodayExam = (examDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // remove time

    const exam = new Date(examDate);
    exam.setHours(0, 0, 0, 0);

    return exam.getTime() === today.getTime();
  };

  /* =========================
       FETCH EXAM LEVELS
    ========================== */

  useEffect(() => {
    const fetchLevels = async () => {
      setLoadingLevels(true);
      try {
        const token = localStorage.getItem("student_token");

        const res = await apiClient.get(API_ENDPOINTS.getExamLevels, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (Array.isArray(res.data)) {
          setLevels(res.data);
          if (res.data.length > 0) {
            const sortedLevels = [...res.data].sort((a, b) => a.levelName.localeCompare(b.levelName));
            setSelectedLevel(sortedLevels[0].levelName);
            fetchExamDates(sortedLevels[0].examLevelId);
          }
        } else {
          toast.error("No Schedule exam level data found");
        }
      } catch (err: any) {
        toast.error(
          err.response?.data?.message || "Failed to load exam levels"
        );
      } finally {
        setLoadingLevels(false);
      }
    };

    fetchLevels();
  }, []);

  /* =========================
       FETCH SCHEDULED EXAMS
    ========================== */
  const fetchExamDates = async (levelId: string) => {
    setLoadingDates(true);
    try {
      const token = localStorage.getItem("student_token");

      const res = await apiClient.get(
        `${API_ENDPOINTS.getScheduledExams}?levelId=${levelId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (Array.isArray(res.data.data)) {
        const filtered = res.data.data.filter(
          (x: any) => x.examLevelId === levelId
        );
        setExamDates(filtered);
      } else {
        toast.error("Invalid exam schedule format");
      }
    } catch (err: any) {
      toast.error(
        err.response?.data?.message || "Failed to load exam schedule"
      );
    } finally {
      setLoadingDates(false);
    }
  };

  /* =========================
       LEVEL CLICK
    ========================== */
  const handleLevelSelect = (levelName: string, levelId: string) => {
    setSelectedLevel(levelName);
    fetchExamDates(levelId);
  };

  /* =========================
       REGISTER NAVIGATION
    ========================== */
  const handleRegister = (level: string, item: any) => {
    const params = new URLSearchParams({
      level,
      scheduledExamId: item.scheduledExamId,
      date: item.examDate,
      time: item.examTimeWritten ?? "",
    });
    console.log("all params : ",params);

    navigate(`/sidebar?${params.toString()}`);
  };

  return (
    <div className="w-full flex justify-center py-10 px-3">
      <div className="max-w-8xl w-full">
        {/* ================= HEADER ================= */}
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-10 text-[#73777C]">
          EXAM CALENDAR
        </h1>

        {/* ================= LEVEL BUTTONS ================= */}
        {loadingLevels ? (
          <p className="text-center text-lg">Loading levels...</p>
        ) : (
          <div className="flex flex-wrap justify-center gap-4 mb-10">
            {[...levels]
              .sort((a, b) => a.levelName.localeCompare(b.levelName))
              .map((level) => {
                const selected = selectedLevel === level.levelName;

                return (
                  <button
                    key={level.examLevelId}
                    onClick={() =>
                      handleLevelSelect(level.levelName, level.examLevelId)
                    }
                    className={`px-6 py-3 text-lg font-bold rounded-md border transition-all
            ${
              selected
                ? "bg-[#73777C] text-white scale-105 shadow-lg"
                : "bg-white text-[#73777C] hover:bg-[#73777C] hover:text-white"
            }`}
                  >
                    {level.levelName}
                  </button>
                );
              })}
          </div>
        )}

        {/* ================= SELECTED LEVEL TITLE ================= */}
        {selectedLevel && (
          <h2 className="text-2xl font-semibold text-center mb-8 text-[#55575A]">
            telc Level {selectedLevel}
          </h2>
        )}

        {/* ================= EXAM CARDS ================= */}
        {selectedLevel && (
          <div className="flex flex-wrap justify-center gap-8">
            {loadingDates ? (
              <p className="text-lg">Loading exam schedule...</p>
            ) : examDates.length === 0 ? (
              <div className="bg-white border p-6 rounded-xl shadow-md text-center">
                <h3 className="text-xl font-bold mb-2">No Exam Scheduled</h3>
                <p className="text-red-600">
                  There are no exams for this level
                </p>
              </div>
            ) : (
              examDates.map((item: any, i: number) => {
                const remainingWritten =
                  item.intakeCompleteWritten - item.seatsFilledComplete;

                const remainingSpeaking =
                  item.intakeSpeaking - item.seatsFilledSpeaking;

                return (
                  <div
                    key={i}
                    className="w-full sm:w-72 bg-white border p-6 rounded-2xl text-center shadow-lg hover:shadow-2xl transition"
                  >
                    {/* Day */}
                    <p className="text-lg text-gray-700">
                      {item.scheduleExamDay}
                    </p>

                    {/* Date */}
                    <h2 className="text-3xl font-bold mt-1">
                      {new Date(item.examDate).toLocaleDateString('en-GB')}
                    </h2>

                    {/* Time */}
                    <p className="text-gray-600 mt-6">
                      Complete / Written Exam Time
                    </p>
                    <p className="text-lg font-semibold mt-2">
                      {item.examTimeWritten}
                    </p>
                    <p className="text-gray-600 mt-2">Speaking Exam Time</p>
                    <p className="text-lg font-semibold mt-2">
                      {item.examTimeSpeaking}
                    </p>

                    <hr className="my-4" />

                    {/* SEAT INFO */}
                    <div className="text-left space-y-2 text-sm">
                      <p className="font-semibold whitespace-nowrap">
                        Complete/Written Seats:
                        {remainingWritten > 0 ? (
                          <>
                            <span className="ml-1 text-green-700">
                              {item.seatsFilledComplete}/{item.intakeCompleteWritten} available
                            </span>
                          </>
                        ) : (
                          <span className="ml-1 text-red-600">Seat Full</span>
                        )}
                      </p>

                      <p className="font-semibold whitespace-nowrap">
                        Speaking Seats:
                        {remainingSpeaking > 0 ? (
                          <>
                            <span className="ml-1 text-green-700">
                              {item.seatsFilledSpeaking}/{item.intakeSpeaking} available
                            </span>
                          </>
                        ) : (
                          <span className="ml-1 text-red-600">Seat Full</span>
                        )}
                      </p>
                    </div>

                    <hr className="my-4" />

                    {/* REGISTER OR SEAT FULL MESSAGE */}
                    {/* {item.intakeSpeaking === 0 ? (
                      <div className="w-full py-2 rounded-lg font-semibold text-center bg-red-100 text-red-600 border border-red-300">
                        Seat Full
                      </div>
                    ) : (
                      <button
                        onClick={() => handleRegister(selectedLevel, item)}
                        disabled={true}
                        className="w-full py-2 rounded-lg font-semibold transition border border-[#73777C] text-[#73777C] hover:bg-[#73777C] hover:text-white"
                      >
                        Register
                      </button>
                    )} */}

                    {remainingWritten <= 0 && remainingSpeaking <= 0 ? (
                      <div className="w-full py-2 rounded-lg font-semibold text-center bg-red-100 text-red-600 border border-red-300">
                        Seat Full
                      </div>
                    ) : isPastExam(item.examDate) || isTodayExam(item.examDate) ? (
                      <button
                        disabled
                        className="w-full py-2 rounded-lg font-semibold border bg-gray-200 text-gray-500 cursor-not-allowed"
                      >
                        Registration Closed
                      </button>
                    ) : (
                      <button
                        onClick={() => handleRegister(selectedLevel, item)}
                        className="w-full py-2 rounded-lg font-semibold transition border border-[#73777C] text-[#73777C] hover:bg-[#73777C] hover:text-white"
                      >
                        Register
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div> 
        )}
      </div>
    </div>
  );
};

export default ExamCalendar;   
