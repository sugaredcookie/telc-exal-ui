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
const NewsSchema = z.object({
    newsTitle: z
        .string()
        .min(1, "Notice title is required")
        .max(100, "Max 100 characters"),

    newsDescription: z
        .string()
        .min(1, "Notice description is required")
        .max(255, "Max 255 characters"),

    newsLink: z
        .string()
        .max(500, "Max 500 characters")
        .optional(),
});

export default function CreateNews() {

    const [news, setNews] = useState<any[]>([]);
    const [editingNews, setEditingNews] = useState<any | null>(null);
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
        resolver: zodResolver(NewsSchema),
        defaultValues: {
            newsTitle: "",
            newsDescription: "",
            newsLink: "",
        },
    });

    // const fetchNews = async () => {
    //     setIsLoading(true);
    //     try {
    //         const params = {
    //             pageNumber: currentPage,
    //             pageSize,
    //             search: searchTerm,
    //         };
    //         const res = await apiClient.get(API_ENDPOINTS.newsPaginate, { params });
    //         setNews(res.data.data);
    //         console.log("news : ", res.data.data);
    //         setTotalPages(res.data.pagination.totalPages);
    //     } finally {
    //         setIsLoading(false);
    //     }
    // };

    // fetchNews optionally accepts a page so callers can request a specific page
    const fetchNews = async (page?: number) => {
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

            const res = await apiClient.get(API_ENDPOINTS.newsPaginate, { params });

            // ✅ DATA (support both res.data.data and res.data as array)
            const serverData = res.data?.data ?? (Array.isArray(res.data) ? res.data : undefined);
            setNews(serverData ?? []);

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
            toast.error("Failed to load notice");
        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        fetchNews();
    }, [currentPage, searchTerm]);

    // Submit form
    const onSubmit = async (data: any) => {
        try {
            setIsLoading(true);

            if (editingNews) {
                const res = await apiClient.put(
                    `${API_ENDPOINTS.updateNews}/${editingNews.newsId}`,
                    data
                );
                if (res) {
                    toast.success("Notice Updated successfully!");

                }

                // Update local state
                setNews((prev) =>
                    prev.map((item) =>
                        item.newsId === editingNews.newsId ? { ...item, ...data } : item
                    )
                );
                // ✅ reset after update
                reset();
                reset({
                    newsTitle: "",
                    newsDescription: "",
                    newsLink: "",
                });
                setEditingNews(null);

            } else {
                const response = await apiClient.post(API_ENDPOINTS.createNews, data);
                console.log("data :", data);
                console.log(" 👌 Create news : ", response);
                if (response.status === 201) {
                    toast.success("Notice created successfully!");
                }
                // 👇 ALWAYS GO TO FIRST PAGE — fetch page 1 explicitly to avoid stale state
                setCurrentPage(1);

                // 👇 REFRESH DATA FROM SERVER (request page 1)
                await fetchNews(1);
                // ✅ Reset form
                // reset();
                reset({
                    newsTitle: "",
                    newsDescription: "",
                    newsLink: "",
                });
            }

            // // Reset form but preserve activeStatus
            // reset({
            //     newsTitle: "",
            //     newsDescription: "",
            // });
            // setEditingNews(null);
        } finally {
            setIsLoading(false);
        }
    };

    const deleteNews = async () => {
        if (!deleteId) return;

        try {
            setIsDeleting(true);

            const res = await apiClient.delete(
                `${API_ENDPOINTS.deleteNews}/${deleteId}`
            );

            if (res) {
                toast.success("Notice deleted successfully!");
                // refresh current page explicitly
                await fetchNews(currentPage);
            } else {
                toast.error("Failed to delete notice.");
            }
        } catch (error) {
            toast.error("Something went wrong while deleting.");
        } finally {
            setIsDeleting(false);
            setDeleteId(null); // close popup
        }
    };

    const editNews = (item: any) => {
        setEditingNews(item);

        setTimeout(() => {
            topRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }, 0);
        console.log("news data:", item);

        reset({
            newsTitle: item.newsTitle,
            newsDescription: item.newsDescription,
            newsLink: item.newsLink ?? "",
        });
    };

    // Page change handler wired to DataTable
    const handlePageChange = (page: number) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    // Input renderer with validation message
    const renderInput = (name: any, label: string, type = "text") => {
        return (
            <div className="w-full">
                <div className="relative">
                    <input
                        type={type}
                        {...register(name)}
                        className={`w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm
            focus:ring-2 focus:ring-[#A81411] text-black bg-white`}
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
                            Delete Notice
                        </h3>

                        <p className="text-gray-600 mb-6">
                            Are you sure you want to delete this notice ?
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
                                onClick={deleteNews}
                                className="flex-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                            >
                                {isDeleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            <h1 className="text-4xl font-bold text-[#A81411] mb-8 text-center">
                {editingNews ? "EDIT NOTICE" : "CREATE NOTICE"}
            </h1>

            <div className="max-w-8xl mx-auto flex flex-col gap-6 sm:gap-8 md:gap-10">

                {/* FORM */}
                <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
                    <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">
                        {editingNews ? "Update Notice" : "Add New Notice"}
                    </h2>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

                        {renderInput("newsTitle", "Notice Title")}
                        <div className="w-full">
                            <div className="relative">
                                <textarea
                                    {...register("newsDescription")}
                                    className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl shadow-sm focus:ring-2 focus:ring-[#A81411] text-black bg-white"
                                    rows={4}
                                />
                                <label className="absolute left-4 top-1 text-xs text-[#7E0F0D] pointer-events-none">
                                    Notice Description
                                </label>
                            </div>
                            {errors && (errors as Record<string, any>)["newsDescription"] && (
                                <p className="text-red-600 text-sm mt-1">
                                    {(errors as Record<string, any>)["newsDescription"]?.message}
                                </p>
                            )}
                        </div>

                        {renderInput("newsLink", "News Link")}

                        <div className="flex gap-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex-1 bg-[#A81411] text-white py-3 rounded-xl shadow-lg"
                            >
                                {editingNews ? "Update Notice" : "Create Notice"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    reset({
                                        newsTitle: "",
                                        newsDescription: "",
                                        newsLink: "",
                                    });
                                    setEditingNews(null);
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
                        <h2 className="text-2xl font-bold text-[#7E0F0D]">Notice</h2>
                    </div>

                    <DataTable
                        data={news || []}
                        keyField="newsId"
                        columns={[
                            { key: "newsTitle", header: "Title", align: "center" },
                            { key: "newsDescription", header: "Description", align: "center" },
                            {
                                key: "newsLink",
                                header: "File / Link",
                                className: "w-68",
                                align: "center",
                                render: (item) =>
                                    item.newsLink ? (
                                        <a
                                            href={item.newsLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            // download
                                            className="text-blue-600 hover:text-blue-800"
                                        >
                                            View File
                                        </a>
                                    ) : (
                                        "-"
                                    ),
                            },

                        ]}
                        actions={[
                            {
                                variant: "edit",
                                onClick: editNews,
                                label: "Edit",
                            },
                            {
                                variant: "delete",
                                onClick: (item) => setDeleteId(item.newsId),
                                label: "Delete",
                            },
                        ]}
                        searchable={true}
                        searchValue={searchTerm}
                        onSearchChange={setSearchTerm}
                        searchPlaceholder="Search notice..."
                        showPagination={true}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={handlePageChange}
                        emptyMessage="No notice found"
                    />
                </div>

            </div>
        </div>
    );
}
