import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, FileCheck, Clock, CalendarDays, PlusCircle, UserPlus, ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";
import { useApi } from "../../services/api/useApi";
import { API_ENDPOINTS } from "../../store/apiEndpoints";

interface DashboardData {
  totalStudents: number;
  todaysExams: number;
  pendingRegistrations: number;
  upcomingExams: Array<{
    levelName: string;
    examDate: string;
    examDay: string;
    reportingTimeWritten: string;
    examTimeWritten: string;
    reportingTimeSpeaking: string;
    examTimeSpeaking: string;
    completeCount: number;
    writtenCount: number;
    speakingCount: number;
  }>;
  recentRegistrations: Array<{
    studentName: string;
    levelName: string;
    date: string;
  }>;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { data, isLoading, error, fetchData } = useApi<DashboardData>(API_ENDPOINTS.adminDashboard);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (data) {
      setDashboardData(data);
      setCarouselIndex(0);
    }
  }, [data]);

  const handlePrevExam = () => {
    if (dashboardData) {
      setCarouselIndex((prev) =>
        prev === 0 ? Math.max(0, dashboardData.upcomingExams.length - 3) : Math.max(0, prev - 3)
      );
    }
  };

  const handleNextExam = () => {
    if (dashboardData) {
      setCarouselIndex((prev) =>
        prev + 3 >= dashboardData.upcomingExams.length ? 0 : prev + 3
      );
    }
  };

  const getVisibleExams = () => {
    if (!dashboardData) return [];
    return dashboardData.upcomingExams.slice(carouselIndex, carouselIndex + 3);
  };

  const getTotalPages = () => {
    if (!dashboardData || dashboardData.upcomingExams.length === 0) return 0;
    return Math.ceil(dashboardData.upcomingExams.length / 3);
  };

  const getCurrentPage = () => {
    return Math.floor(carouselIndex / 3);
  };

  if (isLoading) {
    return (
      <div className="w-full py-4 sm:py-6 md:py-10 bg-gradient-to-b from-[#FCEAEA] to-white">
        <div className="max-w-8xl mx-auto px-2 sm:px-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#A81411] mb-6 sm:mb-8 md:mb-10 tracking-wide text-center drop-shadow-sm">
            ADMIN DASHBOARD
          </h1>
          <div className="text-center">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="w-full py-4 sm:py-6 md:py-10 bg-gradient-to-b from-[#FCEAEA] to-white">
        <div className="max-w-8xl mx-auto px-2 sm:px-4">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#A81411] mb-6 sm:mb-8 md:mb-10 tracking-wide text-center drop-shadow-sm">
            ADMIN DASHBOARD
          </h1>
          <div className="text-center text-red-500">Failed to load dashboard data. Please try again later.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-4 sm:py-6 md:py-10 bg-gradient-to-b from-[#FCEAEA] to-white">
      <div className="max-w-8xl mx-auto px-2 sm:px-4">

        {/* PAGE TITLE */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#A81411] mb-6 sm:mb-8 md:mb-10 tracking-wide text-center drop-shadow-sm">
          ADMIN DASHBOARD
        </h1>

        {/* TOP METRIC CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">

          {/* CARD */}
          <div className="bg-white p-4 sm:p-5 md:p-6 rounded-xl sm:rounded-2xl border border-[#A81411]/30
                          shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg md:text-xl font-semibold text-[#A81411]">Total Students</h3>
              <Users className="text-[#7E0F0D] flex-shrink-0" size={28} />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#7E0F0D] mt-3 sm:mt-4">{dashboardData.totalStudents.toLocaleString()}</p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">+8% this month</p>
          </div>

          {/* CARD */}
          <div className="bg-white p-6 rounded-2xl border border-[#A81411]/30
                          shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-[#A81411]">Today's Exams</h3>
              <FileCheck className="text-[#7E0F0D]" size={36} />
            </div>
            <p className="text-4xl font-extrabold text-[#7E0F0D] mt-4">{dashboardData.todaysExams}</p>
            <p className="text-sm text-gray-500 mt-1">+3 scheduled</p>
          </div>

          {/* CARD */}
          <div className="bg-white p-6 rounded-2xl border border-[#A81411]/30
                          shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-[#A81411]">Pending Approvals</h3>
              <Clock className="text-[#7E0F0D]" size={36} />
            </div>
            <p className="text-4xl font-extrabold text-[#7E0F0D] mt-4">{dashboardData.pendingRegistrations}</p>
            <p className="text-sm text-gray-500 mt-1">Needs review</p>
          </div>

        </div>

        {/* SEPARATOR */}
        <hr className="my-12 border-[#A81411]/20" />

        {/* UPCOMING EXAMS */}
        <div className="">
          <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6 tracking-wide">
            Upcoming Exams
          </h2>

          {/* CAROUSEL CONTAINER */}
          <div className="relative flex items-center justify-center">
            {/* Previous Button */}
            <button
              onClick={handlePrevExam}
              disabled={dashboardData?.upcomingExams.length === 0}
              className="absolute left-0 z-10 p-2 rounded-full hover:bg-[#A81411]/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="text-[#A81411]" size={32} />
            </button>

            {/* Carousel Content */}
            <div className="w-full px-16">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
                {getVisibleExams().map((exam, i) => (
                  <div
                    key={carouselIndex + i}
                    className="w-full max-w-md bg-white p-6 rounded-[2rem] border border-red-50 shadow-md transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <CalendarDays className="text-[#A81411]" size={36} strokeWidth={1.5} />
                      <div>
                        <h3 className="text-xl font-bold text-[#7E0F0D]">
                          TELC {exam.levelName}
                        </h3>
                        <p className="text-gray-500 font-medium">
                          {exam.examDay} ·{" "}
                          {new Date(exam.examDate).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <p className="text-lg font-bold text-[#A81411] mb-2">Written Exam</p>
                      <p className="text-sm text-gray-600">Reporting: {exam.reportingTimeWritten} | Exam: {exam.examTimeWritten}</p>
                      <p className="text-lg font-bold text-[#A81411] mt-4 mb-2">Speaking Exam</p>
                      <p className="text-sm text-gray-600">Reporting: {exam.reportingTimeSpeaking} | Exam: {exam.examTimeSpeaking}</p>
                    </div>

                    {/* Stats Row inside the card */}
                    <div className="grid grid-cols-3 gap-2 mt-6">
                      <div className="bg-[#F4F6F8] py-3 rounded-xl text-center">
                        <p className="text-[10px] text-gray-500 font-semibold mb-1 uppercase tracking-tighter">
                          Complete
                        </p>
                        <p className="text-xl font-bold text-[#A81411]">
                          {exam.completeCount}
                        </p>
                      </div>
                      <div className="bg-[#F4F6F8] py-3 rounded-xl text-center">
                        <p className="text-[10px] text-gray-500 font-semibold mb-1 uppercase tracking-tighter">
                          Written
                        </p>
                        <p className="text-xl font-bold text-[#A81411]">
                          {exam.writtenCount}
                        </p>
                      </div>
                      <div className="bg-[#F4F6F8] py-3 rounded-xl text-center">
                        <p className="text-[10px] text-gray-500 font-semibold mb-1 uppercase tracking-tighter">
                          Speaking
                        </p>
                        <p className="text-xl font-bold text-[#A81411]">
                          {exam.speakingCount}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Button */}
            <button
              onClick={handleNextExam}
              disabled={dashboardData?.upcomingExams.length === 0}
              className="absolute right-0 z-10 p-2 rounded-full hover:bg-[#A81411]/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="text-[#A81411]" size={32} />
            </button>
          </div>

          {/* Carousel Indicators */}
          {dashboardData?.upcomingExams && dashboardData.upcomingExams.length > 0 && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: getTotalPages() }).map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCarouselIndex(index * 3)}
                  className={`h-2 rounded-full transition-all ${
                    index === getCurrentPage() ? "bg-[#A81411] w-8" : "bg-[#A81411]/30 w-2"
                  }`}
                  aria-label={`Go to page ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>



        {/* SEPARATOR */}
        <hr className="my-12 border-[#A81411]/20" />

        {/* RECENT REGISTRATIONS */}
        <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6 tracking-wide">
          Recent Registrations
        </h2>

        <div className="bg-white shadow-xl border border-[#A81411]/30 rounded-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gradient-to-r from-[#A81411] to-[#7E0F0D] text-white">
              <tr>

                <th className="py-3 px-4">Student Name</th>

                <th className="py-3 px-4">Level</th>

                <th className="py-3 px-4">Date</th>

              </tr>
            </thead>
            <tbody>
              {dashboardData.recentRegistrations.map((row, i) => (
                <tr key={i} className="border-b hover:bg-[#FFF5F5] transition">
                  <td className="py-3 px-4">{row.studentName}</td>
                  <td className="py-3 px-4 font-semibold text-[#A81411]">{row.levelName}</td>
                  <td className="py-3 px-4">{new Date(row.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div> 

        {/* SEPARATOR */}
        <hr className="my-12 border-[#A81411]/20" />

        {/* QUICK ACTIONS */}
        <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6 tracking-wide">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">

          {/* Button */}
          <button onClick={() => navigate('/admin/exam-level')} className="bg-white border border-[#A81411]/30 p-6 rounded-2xl
                             shadow-lg hover:bg-[#A81411] hover:text-white
                             transition-all flex items-center gap-4 justify-center">
            <PlusCircle size={28} />
            Create Exam Level
          </button>

          {/* Button */}
          <button onClick={() => navigate('/admin/scheduled-exams')} className="bg-white border border-[#A81411]/30 p-6 rounded-2xl
                             shadow-lg hover:bg-[#A81411] hover:text-white
                             transition-all flex items-center gap-4 justify-center">
            <PlusCircle size={28} />
            Schedule a Exam
          </button>

          {/* Button */}
          <button onClick={() => navigate('/admin/exam-registered-students')} className="bg-white border border-[#A81411]/30 p-6 rounded-2xl
                             shadow-lg hover:bg-[#A81411] hover:text-white
                             transition-all flex items-center gap-4 justify-center">
            <Clock size={28} />
            Confirmed Candidates
          </button>

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;