import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import apiClient from "../services/api/axios";

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const fetchFaqs = async (page?: number) => {
    const pageNumberToUse = page ?? currentPage;
    setIsLoading(true);
    try {
      const params: any = {
        pageNumber: pageNumberToUse,
        page: pageNumberToUse,
        pageNo: pageNumberToUse,
        pageSize,
      };

      const res = await apiClient.get(API_ENDPOINTS.faqPaginate, { params });

      const serverData =
        res.data?.data ?? (Array.isArray(res.data) ? res.data : undefined);
      setFaqs(serverData ?? []);

      const serverTotalPages =
        res.data?.pagination?.totalPages ?? res.data?.totalPages ?? 1;
      setTotalPages(serverTotalPages);

      const serverPage =
        res.data?.pagination?.page ??
        res.data?.page ??
        res.data?.pageNumber ??
        pageNumberToUse;
      if (page === undefined && serverPage && serverPage !== currentPage) {
        setCurrentPage(serverPage);
      }
    } catch (error) {
      setError("Failed to load FAQs. Please try again later.");
      console.error("Error fetching FAQs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, [currentPage]);

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0A3D62] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading FAQs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full flex justify-center py-12">
        <div className="text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center py-4 sm:py-6 md:py-12 px-2 sm:px-4">
      <div className="max-w-5xl w-full">
        <div className="bg-white p-4 sm:p-6 md:p-10 rounded-xl sm:rounded-2xl shadow-xl border border-gray-200 mx-auto ">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-gray-800 mb-3 sm:mb-4">
            Frequently Asked Questions (FAQs)
          </h1>

          <h2 className="text-xl sm:text-2xl font-semibold text-[#0A3D62] mb-4 sm:mb-6 text-center">
            TELC Exam – Common Questions
          </h2>

          <div className="divide-y divide-gray-200">
            {faqs.map((item, index) => {
              const isOpen = openIndex === index;

              return (
                <div key={item.faqId || index} className="py-4">
                  {/* Question */}
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex justify-between items-center text-left gap-2 sm:gap-4"
                  >
                    <p className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 pr-2">
                      {(currentPage - 1) * pageSize + index + 1}.{" "}
                      {item.questionName}
                    </p>
                    <ChevronDown
                      className={`flex-shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180 text-[#0A3D62]" : "text-gray-600"
                      }`}
                      size={20}
                    />
                  </button>

                  {/* Answer */}
                  <div
                    className={`mt-2 text-gray-700 text-sm sm:text-base leading-6 sm:leading-7 transition-all duration-300 overflow-hidden ${
                      isOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="pt-2">{item.questionAns}</div>
                  </div>

                  <div
                    className={`mt-2 text-gray-700 text-sm sm:text-base leading-6 sm:leading-7 transition-all duration-300 overflow-hidden ${
                      isOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div
                      className={`mt-2 text-gray-700 text-sm sm:text-base leading-6 sm:leading-7 transition-all duration-300 overflow-hidden ${
                        isOpen
                          ? "max-h-[600px] opacity-100"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="pt-2">
                        {item.questionLink && (
                          <a
                            href={item.questionLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                            onClick={(e) => e.stopPropagation()} // prevents toggling FAQ
                          >
                            Click Here
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center mt-8 space-x-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={16} className="mr-1" />
                Previous
              </button>

              <div className="flex space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg ${
                        page === currentPage
                          ? "text-white bg-[#0A3D62] border-[#0A3D62]"
                          : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
