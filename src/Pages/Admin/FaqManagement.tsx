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
const FaqSchema = z.object({
  questionName: z
    .string()
    .min(1, "Question name is required")
    .max(200, "Max 200 characters"),

  questionAns: z
    .string()
    .min(1, "Answer is required")
    .max(500, "Max 500 characters"),

    questionLink: z
    .string()
    .min(1, "Question link is required")
    .max(500, "Max 500 characters"),

//   activeStatus: z.boolean().default(true),
});

export default function FaqManagement() {
  const [faqs, setFaqs] = useState<any[]>([]);
  const [editingFaq, setEditingFaq] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const topRef = useRef<HTMLDivElement | null>(null);

  // --------------------
  // React Hook Form
  // --------------------
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FaqSchema),
    defaultValues: {
      questionName: "",
      questionAns: "",
      questionLink: "",
    },
  });

  // fetchFaqs optionally accepts a page so callers can request a specific page
  const fetchFaqs = async (page?: number) => {
    const pageNumberToUse = page ?? currentPage;
    setIsLoading(true);
    try {
      // send multiple page param names to support different backend expectations
      const params: any = {
        pageNumber: pageNumberToUse,
        page: pageNumberToUse,
        pageNo: pageNumberToUse,
        pageSize,
        search: searchTerm,
      };

      const res = await apiClient.get(API_ENDPOINTS.faqPaginate, { params });

      // ✅ DATA (support both res.data.data and res.data as array)
      const serverData = res.data?.data ?? (Array.isArray(res.data) ? res.data : undefined);
      setFaqs(serverData ?? []);

      // ✅ SAFE PAGINATION HANDLING: support multiple API shapes
      const serverTotalPages =
        res.data?.pagination?.totalPages ?? res.data?.totalPages ?? 1;
      setTotalPages(serverTotalPages);

      // If server returns current page, keep local state in sync when caller didn't specify page
      const serverPage =
        res.data?.pagination?.page ?? res.data?.page ?? res.data?.pageNumber ?? pageNumberToUse;
      if (page === undefined && serverPage && serverPage !== currentPage) {
        setCurrentPage(serverPage);
      }

    } catch (error) {
      toast.error("Failed to load FAQs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, [currentPage, searchTerm]);

  // Submit form
  const onSubmit = async (data: any) => {
    try {
      setIsLoading(true);

      if (editingFaq) {
        const id = (editingFaq as any).id || (editingFaq as any).faqId;
        const res = await apiClient.put(
          `${API_ENDPOINTS.updateFaq}/${id}`,
          data
        );
        if (res) {
          toast.success("FAQ Updated successfully!");
        }

        // Update local state (use `id` if available, fallback to `faqId`)
        setFaqs((prev) =>
          prev.map((faq) =>
            ((faq as any).id || (faq as any).faqId) === id ? { ...faq, ...data } : faq
          )
        );
      } else {
        const response = await apiClient.post(API_ENDPOINTS.createFaq, data);
       
          toast.success("FAQ created successfully!");
        reset({
          questionName: "",
          questionAns: "",
          // activeStatus: true,
        });
        // Move to page 1
        setCurrentPage(1);
        // Refresh data from server
        await fetchFaqs();
      }

      // Reset form
      reset({
        questionName: "",
        questionAns: "",
        questionLink: "",
      });
      setEditingFaq(null);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteFaq = async () => {
    if (!deleteId) return;

    try {
      setIsDeleting(true);

      const res = await apiClient.delete(
        `${API_ENDPOINTS.deleteFaq}/${deleteId}`
      );

      if (res) {
        toast.success("FAQ deleted successfully!");
        await fetchFaqs();
      } else {
        toast.error("Failed to delete FAQ.");
      }
    } catch (error) {
      toast.error("Something went wrong while deleting.");
    } finally {
      setIsDeleting(false);
      setDeleteId(null); // close popup
    }
  };

  const editFaq = (faq: any) => {
    setEditingFaq(faq);

    setTimeout(() => {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);

    reset({
      questionName: faq.questionName,
      questionAns: faq.questionAns,
      questionLink: faq.questionLink,
    });
  };

  // Page change handler wired to DataTable
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Input renderer with validation message
  const renderInput = (name: any, label: string, type = "text", isTextarea = false) => {
    return (
      <div className="w-full">
        <div className="relative">
          {isTextarea ? (
            <textarea
              {...register(name)}
              className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm
              focus:ring-2 focus:ring-[#A81411] text-black bg-white"
              rows={4}
            />
          ) : (
            <input
              type={type}
              {...register(name)}
              className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm
              focus:ring-2 focus:ring-[#A81411] text-black bg-white"
            />
          )}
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
    <div ref={topRef} className="min-h-screen w-full bg-gradient-to-b from-[#FCEAEA] to-white md:p-8">
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-[#A81411] mb-3">
              Delete FAQ
            </h3>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this FAQ?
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
                onClick={deleteFaq}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      <h1 className="text-4xl font-bold text-[#A81411] mb-8 text-center">
        {editingFaq ? "EDIT FAQ" : "CREATE FAQ"}
      </h1>

      <div className="max-w-8xl mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">

        {/* FORM */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">
            {editingFaq ? "Update FAQ" : "Add New FAQ"}
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {renderInput("questionName", "Question Name")}
            {renderInput("questionAns", "Answer", "text", true)}
            {renderInput("questionLink", "Question Link")}

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-[#A81411] text-white py-3 rounded-xl shadow-lg"
              >
                {editingFaq ? "Update FAQ" : "Create FAQ"}
              </button>
              <button
                type="button"
                onClick={() => {
                  reset({
                    questionName: "",
                    questionAns: "",
                    questionLink: "",
                  });
                  setEditingFaq(null);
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
            <h2 className="text-2xl font-bold text-[#7E0F0D]">FAQs</h2>
          </div>

          <DataTable
            data={faqs || []}
            keyField="id"
            columns={[
              { key: "questionName", header: "Question", align: "left" },
              { key: "questionAns", header: "Answer", align: "left" },
              { key: "questionLink", header: "Question Link", align: "left" },
            ]}
            actions={[
              {
                variant: "edit",
                onClick: editFaq,
                label: "Edit",
              },
              {
                variant: "delete",
                onClick: (faq) => setDeleteId(faq.id || faq.faqId),
                label: "Delete",
              },
            ]}
            searchable={true}
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search FAQs..."
            showPagination={true}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            emptyMessage="No FAQs found"
          />
        </div>

      </div>
    </div>
  );
}
