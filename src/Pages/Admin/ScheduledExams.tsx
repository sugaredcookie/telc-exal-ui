import { useState, useEffect } from "react";
import apiClient from "../../services/api/axios";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApiUpdate } from "../../services/api/useApiUpdate";
import DataTable from "../../components/DataTable";
import toast from "react-hot-toast";
import { useRef } from "react";


const formatDateDDMMYYYY = (dateString?: string) => {
  if (!dateString) return "-";

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "-";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

const ScheduledExamSchema = z
  .object({
    examLevelId: z.string().min(1, "Exam level is required"),

    examDate: z
      .string()
      .min(1, "Exam date is required")
      .refine((value) => {
        const today = new Date();
        const exam = new Date(value);
        today.setHours(0, 0, 0, 0);
        return exam >= today;
      }, "Exam date cannot be in the past"),

    reportingTimeWritten: z
      .string()
      .min(1, "Reporting written time is required"),
    examTimeWritten: z.string().min(1, "Written exam time is required"),

    reportingTimeSpeaking: z
      .string()
      .min(1, "Reporting speaking time is required"),
    examTimeSpeaking: z.string().min(1, "Speaking exam time is required"),

    location: z
      .string()
      .min(1, "Exam location is required")
      .min(3, "Location must be at least 3 characters")
      .max(50, "Location can't exceed 50 characters"),

    intakeCompleteWritten: z
      .string()
      .trim()
      .min(1, "Intake for complete written is required")
      .regex(/^\d+$/, "Intake must be a positive number")
      .max(10, "Intake for complete written cannot exceed 10 digits"),

    intakeSpeaking: z
      .string()
      .trim()
      .min(1, "Intake for speaking is required")
      .regex(/^\d+$/, "Intake must be a positive number")
      .max(10, "Intake for speaking cannot exceed 10 digits"),

    scheduleExamDay: z.string().min(1, "Exam day is required"),
  })

  /* ------------------------------------------
     VALIDATE WRITTEN TIME
  ------------------------------------------ */
  .refine(
    (data) => {
      if (!data.reportingTimeWritten || !data.examTimeWritten) return true;

      return (
        new Date(`1970-01-01T${data.examTimeWritten}:00`) >
        new Date(`1970-01-01T${data.reportingTimeWritten}:00`)
      );
    },
    {
      message: "Written exam time must be later than reporting time",
      path: ["examTimeWritten"],
    }
  )

  /* ------------------------------------------
     VALIDATE SPEAKING TIME
  ------------------------------------------ */
  .refine(
    (data) => {
      if (!data.reportingTimeSpeaking || !data.examTimeSpeaking) return true;

      return (
        new Date(`1970-01-01T${data.examTimeSpeaking}:00`) >
        new Date(`1970-01-01T${data.reportingTimeSpeaking}:00`)
      );
    },
    {
      message: "Speaking exam time must be later than reporting time",
      path: ["examTimeSpeaking"],
    }
  );

export default function ScheduledExamPage() {
  const [scheduledExams, setScheduledExams] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [editingExam, setEditingExam] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [dateFilter, setDateFilter] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [filter, setFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isFilterApplied, setIsFilterApplied] = useState(false);



  const topRef = useRef<HTMLDivElement | null>(null);

  const filterExams = (exams: any[], query: string) => {
    if (!query) return exams;

    const lowerQuery = query.toLowerCase();

    return exams.filter((exam) => {
      const formattedDate = exam.examDate
        ? formatDateDDMMYYYY(exam.examDate)
        : "";

      return (
        exam.location?.toLowerCase().includes(lowerQuery) ||
        exam.scheduleExamDay?.toLowerCase().includes(lowerQuery) ||
        exam.levelName?.toLowerCase().includes(lowerQuery) ||
        formattedDate.includes(lowerQuery) ||
        exam.intakeCompleteWritten?.toString().includes(lowerQuery) ||
        exam.intakeSpeaking?.toString().includes(lowerQuery) ||
        exam.seatsFilledComplete?.toString().includes(lowerQuery) ||
        exam.seatsFilledSpeaking?.toString().includes(lowerQuery) ||
        exam.reportingTimeWritten?.toLowerCase().includes(lowerQuery) ||
        exam.examTimeWritten?.toLowerCase().includes(lowerQuery) ||
        exam.reportingTimeSpeaking?.toLowerCase().includes(lowerQuery) ||
        exam.examTimeSpeaking?.toLowerCase().includes(lowerQuery)
      );
    });
  };

  const { update, isLoading } = useApiUpdate();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ScheduledExamSchema),
  });

  const examDateValue = watch("examDate");

  // Auto-generate DAY from DATE
  useEffect(() => {
    if (examDateValue) {
      const day = new Date(examDateValue).toLocaleDateString("en-US", {
        weekday: "long",
      });
      setValue("scheduleExamDay", day);
    }
  }, [examDateValue]);

  const fetchExams = async () => {
    try {
      const params: any = {
        pageNumber: currentPage,
        pageSize,
        search: searchTerm,
        filter: filter,
        timestamp: Date.now(), // Force fresh API call
      };

      // Only include date parameters if they have values
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await apiClient.get(API_ENDPOINTS.paginateScheduledExam, {
        params,
      });

      setScheduledExams(res.data.data);
      console.log("respose : ", res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.log(err);
    }
  };

  // Fetch levels + exams
  useEffect(() => {
    const fetchDatalist = async () => {
      try {
        const levelRes = await apiClient.get(API_ENDPOINTS.getExams);
        setLevels(levelRes.data);

        await fetchExams();
      } catch (err) {
        console.log(err);
      }
    };

    fetchDatalist();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, startDate, endDate]);

  // Fetch exams when filters or page change
  useEffect(() => {
    fetchExams();
  }, [currentPage, searchTerm]);

  // Fetch exams when date filters are applied
  useEffect(() => {
    if (isFilterApplied && (startDate || endDate)) {
      fetchExams();
    }
  }, [isFilterApplied, startDate, endDate]);

  // Fetch exams when filters are cleared
  useEffect(() => {
    if (!isFilterApplied) {
      fetchExams();
    }
  }, [isFilterApplied]);

  // useEffect(() => {
  //   fetchExams();
  // }, [currentPage, searchTerm]);

  const applyFilters = () => {
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      toast.error("End date cannot be before start date");
      return;
    }
    setCurrentPage(1);
    setIsFilterApplied(true);
    fetchExams();
  };

  const clearFilters = () => {
    setFilter("");
    setStartDate("");
    setEndDate("");
    setSearchTerm("");
    setCurrentPage(1);
    setIsFilterApplied(false);
    // fetchExams(); // Removed to let useEffect handle it
  };

  const handleFilterChange = (e: any) => {
    const { value } = e.target;
    setFilter(value);
    if (value === "day") {
      const today = new Date();
      const start = new Date(today);
      start.setHours(0, 0, 0, 0);
      const end = new Date(today);
      end.setHours(23, 59, 59, 999);
      setStartDate(start.toISOString().split('T')[0]);
      setEndDate(end.toISOString().split('T')[0]);
    } else if (value === "month") {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(firstDay.toISOString().split('T')[0]);
      setEndDate(lastDay.toISOString().split('T')[0]);
    } else if (value === "year") {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), 0, 1);
      const lastDay = new Date(now.getFullYear(), 11, 31);
      setStartDate(firstDay.toISOString().split('T')[0]);
      setEndDate(lastDay.toISOString().split('T')[0]);
    } else {
      setStartDate("");
      setEndDate("");
    }
    fetchExams();
  };



  // -------------------------
  // SUBMIT FORM
  // -------------------------

  const onSubmit = async (data: any) => {

    const selectedLevel = levels.find(
      (lvl: any) => lvl.examLevelId === data.examLevelId
    );
    const levelName = selectedLevel ? selectedLevel.levelName : "";

    const payload: any = {
      ExamLevelId: data.examLevelId,
      LevelName: levelName,
      ExamDate: new Date(data.examDate).toISOString(),
      ReportingTimeWritten: data.reportingTimeWritten,
      ExamTimeWritten: data.examTimeWritten,
      ReportingTimeSpeaking: data.reportingTimeSpeaking,
      ExamTimeSpeaking: data.examTimeSpeaking,
      Location: data.location,
      IntakeCompleteWritten: Number(data.intakeCompleteWritten),
      IntakeSpeaking: Number(data.intakeSpeaking),
      ScheduleExamDay: data.scheduleExamDay,
    };

    if (editingExam) {
      payload.ScheduledExamId = editingExam.scheduledExamId;
    }

    try {
      if (editingExam) {
        const res = await update({
          endpoint: `${API_ENDPOINTS.updateScheduledExam}/${editingExam.scheduledExamId}`,
          data: payload,
          method: "put",
        });
        if (res) {
          toast.success("Exam scheduled Updated successfully!");
        }
      } else {
        const res = await update({
          endpoint: API_ENDPOINTS.addScheduledExam,
          data: payload,
          method: "post",
        });
        console.log(" 👌 Create schedule : ", res);
        if (res) {
          toast.success("Scheduled exam created successfully!");
        }
      }

      // Refresh data from API
      await fetchExams();

      reset();
      setEditingExam(null);
    } catch (err: any) {
      console.log("error", err);

      const errorMessage =
        err?.response?.data?.message ||
        err?.response?.data ||
        err?.message ||
        "Something went wrong. Please try again.";
      if (errorMessage === "already that exam create that date") {
        toast.error("This exam has already exists!");
      }
    }
  };

  const editExam = (exam: any) => {
    setEditingExam(exam);

    setTimeout(() => {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);

    const formData: any = {
      examLevelId: exam.examLevelId || exam.ExamLevelId || "",
      examDate: exam.examDate
        ? exam.examDate.split("T")[0]
        : exam.ExamDate
          ? exam.ExamDate.split("T")[0]
          : "",
      reportingTimeWritten:
        exam.reportingTimeWritten || exam.ReportingTimeWritten || "",
      examTimeWritten: exam.examTimeWritten || exam.ExamTimeWritten || "",
      reportingTimeSpeaking:
        exam.reportingTimeSpeaking || exam.ReportingTimeSpeaking || "",
      examTimeSpeaking: exam.examTimeSpeaking || exam.ExamTimeSpeaking || "",
      location: exam.location || exam.Location || "",
      intakeCompleteWritten:
        exam.intakeCompleteWritten?.toString() ||
        exam.IntakeCompleteWritten?.toString() ||
        "",
      intakeSpeaking:
        exam.intakeSpeaking?.toString() ||
        exam.IntakeSpeaking?.toString() ||
        "",
      scheduleExamDay: exam.scheduleExamDay || exam.ScheduleExamDay || "",
    };

    // Set form values with proper typing
    if (formData.examLevelId) setValue("examLevelId", formData.examLevelId);
    if (formData.examDate) setValue("examDate", formData.examDate);
    if (formData.reportingTimeWritten)
      setValue("reportingTimeWritten", formData.reportingTimeWritten);
    if (formData.examTimeWritten)
      setValue("examTimeWritten", formData.examTimeWritten);
    if (formData.reportingTimeSpeaking)
      setValue("reportingTimeSpeaking", formData.reportingTimeSpeaking);
    if (formData.examTimeSpeaking)
      setValue("examTimeSpeaking", formData.examTimeSpeaking);
    if (formData.location) setValue("location", formData.location);
    if (formData.intakeCompleteWritten)
      setValue("intakeCompleteWritten", formData.intakeCompleteWritten);
    if (formData.intakeSpeaking)
      setValue("intakeSpeaking", formData.intakeSpeaking);
    if (formData.scheduleExamDay)
      setValue("scheduleExamDay", formData.scheduleExamDay);
  };

  const deleteExam = async () => {
    if (!deleteId) return;

    try {
      setIsDeleting(true);

      const res = await apiClient.delete(
        `${API_ENDPOINTS.deleteScheduledExam}/${deleteId}`
      );

      if (res) {
        toast.success("Scheduled exam deleted successfully!");
        await fetchExams();
      } else {
        toast.error("Failed to delete scheduled exam.");
      }
    } catch (error) {
      toast.error("Something went wrong while deleting.");
    } finally {
      setIsDeleting(false);
      setDeleteId(null); // close popup
    }
  };

  // INPUT UI
  type FormFieldName =
    | "examLevelId"
    | "examDate"
    | "reportingTimeWritten"
    | "examTimeWritten"
    | "reportingTimeSpeaking"
    | "examTimeSpeaking"
    | "location"
    | "intakeCompleteWritten"
    | "intakeSpeaking"
    | "scheduleExamDay";

  const renderInput = (
    name: FormFieldName,
    label: string,
    type = "text",
    disabled = false
  ) => (
    <div className="w-full">
      <div className="relative">
        <input
          type={type}
          {...register(name)}
          disabled={disabled}
          className={`w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm
            focus:ring-2 focus:ring-[#A81411] transition text-black ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"
            }`}
        />
        <label className="absolute left-4 top-1 text-xs text-[#7E0F0D] pointer-events-none">
          {label}
        </label>
      </div>

      {errors[name] && (
        <p className="text-red-600 text-sm mt-1">{errors[name]?.message}</p>
      )}
    </div>
  );

  return (
    <div
      ref={topRef}
      className="min-h-screen bg-gradient-to-b from-[#FCEAEA] to-white p-4 sm:p-6 md:p-8"
    >
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-[#A81411] mb-3">
              Delete Scheduled Exam
            </h3>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this scheduled exam?
              <br />
            </p>

            <div className="flex gap-4">
              <button
                disabled={isDeleting}
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2 rounded-lg bg-gray-300 hover:bg-gray-400 transition"
              >
                Cancel
              </button>

              <button
                disabled={isDeleting}
                onClick={deleteExam}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#A81411] mb-6 sm:mb-8 md:mb-10 text-center px-2">
        {editingExam ? "EDIT SCHEDULED EXAM" : "CREATE SCHEDULED EXAM"}
      </h1>

      <div className="max-w-8xl mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">
        {/* FORM */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 shadow-xl border border-[#A81411]/30">
          <h2 className="text-xl sm:text-2xl font-bold text-[#7E0F0D] mb-4 sm:mb-5 md:mb-6">
            {editingExam ? "Update Exam" : "Add New Scheduled Exam"}
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 sm:space-y-5 md:space-y-6"
          >
            {/* Exam Level */}
            <div>
              <select
                {...register("examLevelId")}
                className="w-full px-4 py-3 border rounded-xl bg-white shadow-sm 
                focus:ring-2 focus:ring-[#A81411] text-black"
              >
                <option value="">Select Exam Level</option>
                {levels.map((lvl) => (
                  <option key={lvl.examLevelId} value={lvl.examLevelId}>
                    {lvl.levelName}
                  </option>
                ))}
              </select>
              {errors.examLevelId && (
                <p className="text-red-600 text-sm mt-1">
                  {errors.examLevelId.message}
                </p>
              )}
            </div>

            {renderInput("examDate", "Exam Date", "date")}


            {renderInput("scheduleExamDay", "Exam Day", "text", true)}


            {/* Times */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
              {renderInput(
                "reportingTimeWritten",
                "Reporting Time Written / Complete",
                "time"
              )}
              {renderInput(
                "examTimeWritten",
                "Written Exam Time / Complete",
                "time"
              )}
              {renderInput(
                "reportingTimeSpeaking",
                "Reporting Time Speaking",
                "time"
              )}
              {renderInput("examTimeSpeaking", "Speaking Exam Time", "time")}
            </div>

            {/* Location */}
            {renderInput("location", "Exam Location")}

            {/* Seats & Intake */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
              {renderInput(
                "intakeCompleteWritten",
                "Intake Complete Exam",
                "number"
              )}
              {renderInput("intakeSpeaking", "Intake Speaking Exam", "number")}
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-[#A81411] text-white py-3 rounded-xl shadow-lg"
              >
                {editingExam ? "Update Exam" : "Create Scheduled Exam"}
              </button>

              <button
                type="button"
                // onClick={() => reset()}
                onClick={() => {
                  reset({
                    examLevelId: "",
                    examDate: "",
                    reportingTimeWritten: "",
                    examTimeWritten: "",
                    reportingTimeSpeaking: "",
                    examTimeSpeaking: "",
                    location: "",
                    intakeCompleteWritten: "",
                    intakeSpeaking: "",
                    scheduleExamDay: "",
                  });
                  setEditingExam(null);
                }}
                className="flex-1 bg-gray-500 text-white py-3 rounded-xl shadow-lg hover:bg-gray-600 transition"
              >
                Clear
              </button>
            </div>
          </form>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 shadow-xl border border-[#A81411]/30">
          
           <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#7E0F0D]">Scheduled Exams</h2>
          </div>

            <div className="flex flex-row flex-wrap items-end gap-4 mb-4 justify-end">
              {/* Search */}
              <div className="flex flex-col w-auto">
                <label className="text-sm text-gray-700 mb-1">Search</label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
                  placeholder="Search scheduled exams..."
                />
              </div>

              {/* Period Select */}
              {/* <div className="flex flex-col w-auto">
                <label className="text-sm text-gray-700 mb-1">Period</label>
                <select
                  value={filter}
                  onChange={handleFilterChange}
                  className="border rounded-lg px-3 py-2 text-sm w-full sm:w-auto"
                >
                  <option value="">All</option>
                  <option value="day">This Week</option>
                  <option value="month">This Month</option>
                  <option value="year">This Year</option>
                </select>
              </div> */}

              {/* From Date */}
              <div className="flex flex-col w-auto">
                <label className="text-sm text-gray-700 mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
                />
              </div>

              {/* To Date */}
              <div className="flex flex-col w-auto">
                <label className="text-sm text-gray-700 mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:outline-none text-sm w-full sm:w-auto"
                />
              </div>

              {/* Apply/Clear Filters Button */}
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
          

          <DataTable
            // data={scheduledExams}
            data={filterExams(scheduledExams,searchTerm)}
            keyField="scheduledExamId"
            columns={[
              { key: "levelName", header: "Level", align: "center", className: "whitespace-nowrap" },
              {
                key: "examDate",
                header: "Date",
                align: "center",
                render: (exam) => (
                  <span className="whitespace-nowrap">
                    {formatDateDDMMYYYY(exam.examDate)}
                  </span>
                ),
              },
              { key: "scheduleExamDay", header: "Day", align: "center" },
              {
                key: "reportingTimeWritten",
                header: "Reporting Time Written / Complete",
                align: "center",
                render: (exam) => exam.reportingTimeWritten || "-",
              },
              {
                key: "examTimeWritten",
                header: "Exam Time Written / Complete",
                align: "center",
                render: (exam) => exam.examTimeWritten || "-",
              },
              {
                key: "reportingTimeSpeaking",
                header: "Reporting Time Speaking",
                align: "center",
                render: (exam) => exam.reportingTimeSpeaking || "-",
              },
              {
                key: "examTimeSpeaking",
                header: "Exam Time Speaking",
                align: "center",
                render: (exam) => exam.examTimeSpeaking || "-",
              },
              { key: "location", header: "Location", align: "center" },
              {
                key: "availableWritten",
                header: "Written (Intake / Filled)",
                align: "center",
                render: (exam) => {
                  const intake = exam.intakeCompleteWritten ?? 0;
                  const filled = exam.seatsFilledComplete ?? 0;

                  return (
                    <span className="whitespace-nowrap">
                      {filled} / {intake}
                    </span>
                  );
                },
              },

              {
                key: "availableSpeaking",
                header: "Speaking (Intake / Filled)",
                align: "center",
                render: (exam) => {
                  const intake = exam.intakeSpeaking ?? 0;
                  const filled = exam.seatsFilledSpeaking ?? 0;

                  return (
                    <span className="whitespace-nowrap">
                      {filled} / {intake}
                    </span>
                  );
                },
              },
            ]}
            actions={[
              {
                variant: "edit",
                onClick: editExam,
                label: "Edit",
              },
              {
                variant: "delete",
                label: "Delete",
                onClick: (exam) => setDeleteId(exam.scheduledExamId),
              },
            ]}
            showPagination={true}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            emptyMessage="No scheduled exams found"
          />
        </div>
      </div>
    </div> 
  );
}