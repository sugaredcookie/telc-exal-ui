import { useState, useEffect } from "react";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import apiClient from "../../services/api/axios";
import { useForm } from "react-hook-form";
import { maxLength, z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import DataTable from "../../components/DataTable";
import { useRef } from "react";
import toast from "react-hot-toast";


// -----------------------
// ZOD VALIDATION SCHEMA
// -----------------------
const FeedbackSchema = z.object({
  studentName: z.string().min(1, "Student name is required"),
  emailID: z.string().email("Invalid email"),
  mobileNo: z.string().min(10, "Mobile number must be at least 10 digits"),
  description: z.string().min(1, "Description is required"),
  Response: z.string().max(255, "Reply cannot exceed 255 characters").optional(),
});

export default function FeedbackPage() {
  const [queries, setQueries] = useState<any[]>([]);
  const [editingQuery, setEditingQuery] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const topRef = useRef<HTMLDivElement | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FeedbackSchema),
    defaultValues: {
      studentName: "",
      emailID: "",
      mobileNo: "",
      description: "",
      Response: "",
    },
  });



  const fetchQueries = async () => {
    setIsLoading(true);
    try {
      const params = {
        pageNumber: currentPage,
        pageSize,
        search: searchTerm,
      };
      const res = await apiClient.get(API_ENDPOINTS.getAllQueries, { params });
      console.log("queries :", res.data);
      setQueries(res.data.data || res.data);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    fetchQueries();
  }, [currentPage, searchTerm]);

  // Submit form (only for replying)
  const onSubmit = async (data: any) => {
    if (!editingQuery) return;
    try {
      setIsLoading(true);
      let res = await apiClient.put(`${API_ENDPOINTS.updateQueryStatus}/${editingQuery.queryID}`, {
        Response: data.Response,
      });
      console.log("responsne : ", res.data);

      setQueries((prev) =>
        prev.map((q) =>
          q.queryID === editingQuery.queryID ? { ...q, Response: data.Response } : q
        )
      );
      await fetchQueries();
      reset();
      setEditingQuery(null);
      toast.success("Query updated successfully")
    } finally {
      setIsLoading(false);
    }
  };


  const editQuery = (query: any) => {
    setEditingQuery(query);

    setTimeout(() => {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
    console.log("edit : ", query);
    reset({
      studentName: query.studentName,
      emailID: query.emailID,
      mobileNo: query.mobileNo,
      description: query.description,
      Response: query.response || "",
    });
  };

  // Input renderer with validation message
  const renderInput = (name: any, label: string, type = "text", disabled = false,) => {
    const value = (editingQuery ? editingQuery[name] : "") || "";
    return (
      <div className="w-full">
        <div className="relative">
          <input
            type={type}
            {...register(name)}
            disabled={disabled}
            title={value}
            className={`w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm
            focus:ring-2 focus:ring-[#A81411] text-black
            ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"}`}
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
    <div ref={topRef} className="min-h-screen w-full bg-gradient-to-b from-[#FCEAEA] to-white p-8">
      <h1 className="text-4xl font-bold text-[#A81411] mb-8 text-center">
        {editingQuery ? "REPLY TO QUERY" : "QUERIES"}
      </h1>

      <div className="max-w-8xl mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">
        {/* FORM */}
        {/* {editingQuery && (
          <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
            <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">Reply to Query</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {renderInput("studentName", "Student Name", "text", true)}
              {renderInput("emailID", "Email ID", "email", true)}
              {renderInput("mobileNo", "Mobile Number", "text", true)}
              {renderInput("description", "Description", "textarea", true)}
              {renderInput("Response", "Reply to Query", "textarea")}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#A81411] text-white py-3 rounded-xl shadow-lg"
              >
                Submit Reply
              </button>
            </form>
          </div>
        )} */}
        {editingQuery && (
          <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
            <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">Reply to Query</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {renderInput("studentName", "Student Name", "text", true)}
              {renderInput("emailID", "Email ID", "email", true)}
              {renderInput("mobileNo", "Mobile Number", "text", true)}
              {renderInput("description", "Description", "textarea", true)}
              {renderInput("Response", "Reply to Query", "textarea")}

              <div className="flex gap-4 mt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-[#A81411] text-white py-3 rounded-xl shadow-lg"
                >
                  Submit Reply
                </button>

                <button
                  type="button"
                  onClick={() => setEditingQuery(null)} // <-- clear editingQuery
                  className="flex-1 bg-gray-300 text-black py-3 rounded-xl shadow-lg hover:bg-gray-400 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}


        {/* TABLE */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#7E0F0D]">All Queries</h2>
          </div>

          <div
            className="
    w-full
    max-w-[1000px]
    2xl:max-w-full
    overflow-x-auto
  "
          >
            <DataTable

              data={queries || []}

              keyField="id"
              columns={[
                { key: "studentName", header: "Student Name", align: "center" },
                { key: "emailID", header: "Email", align: "center" },
                {
                  key: "createdDate", header: "Date", align: "center",
                  render: (row) => {
                    if (!row.createdDate) return "-";
                    const date = new Date(row.createdDate);
                    const day = String(date.getDate()).padStart(2, "0");
                    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
                    const year = date.getFullYear();
                    return `${day}/${month}/${year}`;
                  },
                },
                { key: "mobileNo", header: "Mobile", align: "center" },
                {
                  key: "description",
                  header: "Description",
                  align: "center",
                  render: (row) => (
                    <div
                      title={row.description}
                      className="max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap "
                    >
                      {row.description}
                    </div>
                  ),
                },
                {
                  key: "response",
                  header: "Reply",
                  align: "center",
                  render: (row) => (
                    <div
                      title={row.response}
                      className="max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap"
                    >
                      {row.response || "-"}
                    </div>
                  ),
                },
              ]}
              actions={[
                {
                  variant: "edit",
                  onClick: editQuery,
                  label: "Reply",
                },
              ]}
              searchable
              searchValue={searchTerm}
              onSearchChange={setSearchTerm}
              showPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              emptyMessage="No queries found"
            />
          </div>
        </div>
      </div>
    </div>
  );
}