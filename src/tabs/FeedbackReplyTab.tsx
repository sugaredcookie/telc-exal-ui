import React, { useState, useEffect } from "react";
import apiClient from "../services/api/axios";
import DataTable from "../components/DataTable";
import API_ENDPOINTS from "../store/apiEndpoints";

const FeedbackReplyTab: React.FC = () => {
  const [filters, setFilters] = useState({
    levelName: '',
    examDate: '',
  });
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [examLevels, setExamLevels] = useState<any[]>([]);
  const [isFilterApplied, setIsFilterApplied] = useState(false);

  useEffect(() => {
    const fetchExamLevels = async () => {
      try {
        const response = await apiClient.get(API_ENDPOINTS.getExamLevels);
        setExamLevels(response.data || []);
      } catch (err) {
        console.error("Failed to fetch exam levels:", err);
      }
    };
    fetchExamLevels();
  }, []);

  useEffect(() => {
    if (isFilterApplied) {
      fetchRegistrations(currentPage);
    }
  }, [currentPage, isFilterApplied]);

  const applyFilters = () => {
    setCurrentPage(1);
    setIsFilterApplied(true);
    fetchRegistrations();
  };

  const clearFilters = () => {
    setFilters({
      levelName: '',
      examDate: '',
    });
    setStudents([]);
    setCurrentPage(1);
    setIsFilterApplied(false);
  };

  const handleFilterChange = (e: any) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const fetchRegistrations = async (page = 1) => {
    if (!filters.levelName) return;

    try {
      setLoading(true);
      const params = new URLSearchParams({
        levelName: filters.levelName,
        page: page.toString(),
        pageSize: pageSize.toString(),
      });

      if (filters.examDate) {
        params.append("examDate", filters.examDate);
      }

      console.log(`/api/registrations/by-level-and-date?${params.toString()}`);

      const res = await apiClient.get(`${API_ENDPOINTS.getAllFeedback}`, { params });
      let data = res.data?.data || [];
      const totalPagesFromRes = res.data?.totalPages || 1;

      // Apply client-side filtering for exam date if selected
      if (filters.examDate) {
        data = data.filter((reg: any) =>
          reg.scheduledExam?.examDate?.startsWith(filters.examDate)
        );
        // Recalculate total pages based on filtered data
        const totalRecords = data.length;
        const newTotalPages = Math.ceil(totalRecords / pageSize);
        setTotalPages(newTotalPages);
      } else {
        setTotalPages(totalPagesFromRes);
      }

      setStudents(data);
      setCurrentPage(page);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen flex flex-col gap-6">
      <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-center text-gray-800">
        Exam Feedback Overview
      </h1>

      {/* Filters */}
      <div className="flex flex-row flex-wrap items-end gap-4 mb-4 justify-end">
        <select
          name="levelName"
          className="border rounded px-2 py-3 w-full sm:w-auto"
          value={filters.levelName}
          onChange={handleFilterChange}
        >
          <option value="">Select Exam</option>
          {examLevels.map((level) => (
            <option key={level.id} value={level.levelName}>
              {level.levelName}
            </option>
          ))}
        </select>

        <input
          type="date"
          name="examDate"
          className="border rounded px-2 py-2 w-full sm:w-auto"
          value={filters.examDate}
          onChange={handleFilterChange}
        />

        <div className="flex gap-2 w-auto">
          <button
            type="button"
            onClick={isFilterApplied ? clearFilters : applyFilters}
            className={`px-3 py-2 border rounded-lg text-white ${isFilterApplied ? 'bg-gray-500 hover:bg-gray-600' : 'bg-red-800 hover:bg-red-600'}`}
          >
            {isFilterApplied ? "Clear Filter" : "Apply Filter"}
          </button>
        </div>
      </div>

      {/* Responsive Data Table */}
      <div className="flex-1 overflow-x-auto border rounded bg-white shadow">
        <div className="min-w-[1200px]"> {/* ensures horizontal scroll if table too wide */}
          <DataTable
            data={students}
            keyField={(s) => s.registrationID || `student-${Math.random()}`}
            columns={[
              { key: "examLevel", header: "Exam Level", align: "center", render: (s) => s.scheduledExam?.examLevel?.levelName || "-" },
              { key: "fullName", header: "Full Name", align: "center", render: (s) => s.fullName || "-" },
              // { key: "firstName", header: "First Name", align: "center", render: (s) => s.firstName || "-" },
              // { key: "surname", header: "Surname", align: "center", render: (s) => s.surname || "-" },
              { key: "email", header: "Email", align: "center", render: (s) => s.emailID || "-" },
              { key: "contact", header: "Contact", align: "center", render: (s) => s.contactNo || "-" },
              { key: "gender", header: "Gender", align: "center", render: (s) => s.gender || "-" },
              { key: "dob", header: "DOB", align: "center", render: (s) => s.dateOfBirth ? new Date(s.dateOfBirth).toLocaleDateString() : "-" },
              { key: "studentRegNumber", header: "Reg Number", align: "center", render: (s) => s.studentRegNumber || "-" },
              { key: "registrationStatus", header: "Registration Status", align: "center", render: (s) => s.registrationStatus || "-" },
              { key: "examType", header: "Exam Type", align: "center", render: (s) => s.examType || "-" },
              { key: "examDateScheduled", header: "Scheduled Exam Date", align: "center", render: (s) => s.scheduledExam?.examDate ? new Date(s.scheduledExam.examDate).toLocaleDateString() : "-" },
            ]}
            showPagination={true}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            emptyMessage={loading ? "Loading..." : "No registrations found"} 
          />
        </div>
      </div>
    </div>
  );
};

export default FeedbackReplyTab;
