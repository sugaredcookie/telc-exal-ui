import { useState, useEffect } from "react";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import apiClient from "../../services/api/axios";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import DataTable from "../../components/DataTable";
import toast from "react-hot-toast";
import { useRef } from "react";


// -----------------------
// ZOD VALIDATION SCHEMA
// -----------------------



const ExamLevelSchema = z.object({
  levelName: z
    .string()
    .min(1, "Level name is required")
    .max(50, "Max 50 characters"),


  baseAmount: z
    .string()
    .min(1, "Base amount is required")
    .max(6, "Base amount can't exceed 6 digits")
    .refine((val) => Number(val) > 0, "Must be greater than 0"),

  gstPercent: z
    .string()
    .min(1, "GST percentage is required")
    .refine((val) => Number(val) >= 0 && Number(val) <= 28, "GST must be between 0-28"),

  totalAmount: z.any(),
  spliteAmount: z.any(),
  activeStatus: z.boolean().default(true),
});

export default function CreateExamLevel() {

  const [levels, setLevels] = useState<any[]>([]);
  const [editingLevel, setEditingLevel] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [filter, setFilter] = useState(""); // example: active/inactive/all
  const [startDate, setStartDate] = useState(""); // "YYYY-MM-DD"
  const [endDate, setEndDate] = useState("");   // "YYYY-MM-DD"
  const [isFilterApplied, setIsFilterApplied] = useState(false);


  const topRef = useRef<HTMLDivElement | null>(null);

  // --------------------
  // React Hook Form
  // --------------------

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ExamLevelSchema),
    defaultValues: {
      levelName: "",
      baseAmount: "",
      gstPercent: "",
      totalAmount: 0,
      spliteAmount: "",
      activeStatus: true,
    },
  });

  // Auto calculate GST values
  const baseAmount = watch("baseAmount");
  const gstPercent = watch("gstPercent");

  useEffect(() => {
    if (baseAmount && gstPercent) {
      const base = Number(baseAmount);
      const gst = Number(gstPercent);
      const gstAmount = (base * gst) / 100;
      const total = base + gstAmount;
      setValue("totalAmount", total);
      setValue("spliteAmount", `${base} + ${gst}% GST = ${total}`);
    }
  }, [baseAmount, gstPercent, setValue]);


  const fetchLevels = async () => {
    setIsLoading(true);
    try {
      const params = {
        pageNumber: currentPage,
        pageSize,
        search: searchTerm,
        filter: filter,
        startDate: startDate,
        endDate: endDate,
      };

      const res = await apiClient.get(`${API_ENDPOINTS.getExamLevels}/list`, { params });
      setLevels(res.data.data);
      console.log("lists : ", res.data.data);
      setTotalPages(res.data.pagination.totalPages);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, startDate, endDate]);

  useEffect(() => {
    fetchLevels();
  }, [currentPage, searchTerm]);

  // Fetch levels when date filters are applied
  useEffect(() => {
    if (isFilterApplied && (startDate || endDate)) {
      fetchLevels();
    }
  }, [isFilterApplied, startDate, endDate]);

  // Fetch levels when filters are cleared
  useEffect(() => {
    if (!isFilterApplied) {
      fetchLevels();
    }
  }, [isFilterApplied]);

  const applyFilters = () => {
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      toast.error("End date cannot be before start date");
      return;
    }
    setCurrentPage(1);
    setIsFilterApplied(true);
    fetchLevels();
  };

  const clearFilters = () => {
    setFilter("");
    setStartDate("");
    setEndDate("");
    setSearchTerm("");
    setCurrentPage(1);
    setIsFilterApplied(false);
    // fetchLevels(); // Removed to let useEffect handle it
  };

  const handleFilterChange = (e: any) => {
    const { value } = e.target;
    setFilter(value);
    if (value === "week") {
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
      const monday = new Date(now);
      monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
      monday.setHours(0, 0, 0, 0);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);
      setStartDate(monday.toISOString().split('T')[0]);
      setEndDate(sunday.toISOString().split('T')[0]);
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
    fetchLevels();
  };

  // Submit form
  const onSubmit = async (data: any) => {
    try {
      setIsLoading(true);
      if (editingLevel) {
        const res = await apiClient.put(
          `${API_ENDPOINTS.updateExamLevel}/${editingLevel.examLevelId}`,
          data
        );
        if (res) {
          toast.success("Exam level Updated successfully!");
        }
        // Update local state
        setLevels((prev) =>
          prev.map((level) =>
            level.examLevelId === editingLevel.examLevelId ? { ...level, ...data } : level
          )
        );
      } else {
        const response = await apiClient.post(API_ENDPOINTS.addExamLevel, data);
        console.log(" 👌 Create exam level : ", response);
        if (response.status === 201) {
          toast.success("Exam level created successfully!");
        }
        setCurrentPage(1);
        await fetchLevels();
      }
      // Reset form but preserve activeStatus

      reset({
        levelName: "",
        baseAmount: "",
        gstPercent: "",
        totalAmount: 0,
        spliteAmount: "",
        activeStatus: true,
      });
      setEditingLevel(null);
    } finally {
      setIsLoading(false);
    }
  };
  const deleteLevel = async () => {
    if (!deleteId) return;
    try {
      setIsDeleting(true);
      const res = await apiClient.delete(
        `${API_ENDPOINTS.deleteExamLevel}/${deleteId}`
      );
      if (res) {
        toast.success("Exam level deleted successfully!");
        await fetchLevels();
      } else {
        toast.error("Failed to delete exam level.");
      }
    } catch (error) {
      toast.error("Something went wrong while deleting.");
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };
  const editLevel = (level: any) => {
    setEditingLevel(level);
    setTimeout(() => {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
    console.log("level data:", level);
    let baseAmount = "";
    let gstPercent = "";
    if (level.spliteAmount) {
      // Example: "12121 + 10% GST = 13333.1"
      const match = level.spliteAmount.match(/([\d.]+)\s*\+\s*([\d.]+)%/);
      if (match) {
        baseAmount = match[1];
        gstPercent = match[2];
      }
    }
    reset({
      levelName: level.levelName,
      baseAmount: baseAmount,
      gstPercent: gstPercent,
      totalAmount: level.totalAmount,
      spliteAmount: level.spliteAmount,
      activeStatus: level.activeStatus,
    });
  };
  // Input renderer with validation message
  const renderInput = (name: any, label: string, type = "text") => {
    const isDisabled = name === "totalAmount" || name === "spliteAmount";
    return (
      <div className="w-full">
        <div className="relative">
          <input
            type={type}
            {...register(name)}
            disabled={isDisabled}
            className={`w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm
            focus:ring-2 focus:ring-[#A81411] text-black
            ${isDisabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"}`}
          />
          <label className="absolute left-4 top-1 text-xs text-[#7E0F0D] pointer-events-none">
            {label}
          </label>
        </div>
        {errors && (errors as Record<string, any>)[name] && (
          <p className="text-red-600 text-sm mt-1">
            {(errors as Record<string, any>)[name]?.message}
          </p>
        )}
      </div>
    );
  };
  return (
    <div ref={topRef} className="min-h-screen w-full bg-gradient-to-b from-[#FCEAEA] to-white  md:p-8">
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-[#A81411] mb-3">
              Delete Exam Level
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this exam level ?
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
                onClick={deleteLevel}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      <h1 className="text-4xl font-bold text-[#A81411] mb-8 text-center">
        {editingLevel ? "EDIT EXAM LEVEL" : "CREATE EXAM LEVEL"}
      </h1>
      <div className="max-w-8xl mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">
        {/* FORM */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">
            {editingLevel ? "Update Exam Level" : "Add New Exam Level"}
          </h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {renderInput("levelName", "Exam Level Name")}
            {renderInput("baseAmount", "Base Amount", "number")}
            {renderInput("gstPercent", "GST Percentage", "number")}
            {/* Auto calculated values */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput("totalAmount", "Total Amount", "number")}
              {renderInput("spliteAmount", "Split Amount", "text")}
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-[#A81411] text-white py-3 rounded-xl shadow-lg"
              >
                {editingLevel ? "Update Level" : "Create Exam Level"}
              </button>
              <button
                type="button"
                onClick={() => {
                  reset({
                    levelName: "",
                    baseAmount: "",
                    gstPercent: "",
                    totalAmount: 0,
                    spliteAmount: "",
                    activeStatus: true,
                  });
                  setEditingLevel(null);
                }}
                className="flex-1 bg-gray-500 text-white py-3 rounded-xl shadow-lg hover:bg-gray-600"
              >
                Clear
              </button>
            </div>
          </form>
        </div>
        {/* TABLE */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#7E0F0D]">Exam Levels</h2>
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
                  placeholder="Search exam levels..."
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
                  <option value="week">This Week</option>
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
              {/* Clear Filters Button */}
              {/* <div className="flex w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setFilter("");
                    setStartDate("");
                    setEndDate("");
                    setCurrentPage(1);
                  }}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition text-sm"
                >
                  Clear Filters
                </button>
              </div> */}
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
            data={levels || []}
            keyField="examLevelId"
            columns={[
              { key: "levelName", header: "Level", align: "center" },
              {
                key: "createdDate", header: "Date", align: "center", render: (row) =>
                  new Date(row.createdDate).toLocaleDateString("en-GB"),
              },
              { key: "totalAmount", header: "Amount", align: "center" },
              { key: "spliteAmount", header: "Split", align: "center" },
            ]}
            actions={[
              {
                variant: "edit",
                onClick: editLevel,
                label: "Edit",
              },
              {
                variant: "delete",
                // onClick: (lvl) => deleteLevel(lvl.examLevelId),
                onClick: (lvl) => setDeleteId(lvl.examLevelId),
                label: "Delete",
              },
            ]}
            showPagination={true}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            emptyMessage="No exam levels found"
          />
        </div>
      </div>
    </div> 
  );
}