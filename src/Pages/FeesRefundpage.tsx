import React, { useEffect, useMemo, useState } from "react";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";

type ExamLevel = {
  examLevelId: string;
  levelName: string;
  totalAmount: number;
  spliteAmount?: string | null;
  activeStatus?: boolean;
};

type FeeSection = {
  title: string;
  items: { label: string; fee: string }[];
};

const FeesRefund: React.FC = () => {
  const [levels, setLevels] = useState<ExamLevel[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLevels = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const extractArray = (payload: any) =>
          Array.isArray(payload) ? payload : payload?.data ?? payload?.Data ?? [];

        const primaryRes = await apiClient.get(API_ENDPOINTS.getExamLevels);
        let levelArray: any[] = extractArray(primaryRes.data);

        if (!Array.isArray(levelArray) || levelArray.length === 0) {
          const fallbackRes = await apiClient.get(`${API_ENDPOINTS.getExamLevels}/list`, {
            params: { pageNumber: 1, pageSize: 50 },
          });
          levelArray = extractArray(fallbackRes.data);
        }

        if (!Array.isArray(levelArray)) {
          setError("Unexpected response while loading exam levels.");
          return;
        }

        const sorted = [...levelArray].sort((a, b) => {
          const matchA = (a.levelName || "").match(/([A-Z])(\d+)/i);
          const matchB = (b.levelName || "").match(/([A-Z])(\d+)/i);

          const letterA = matchA?.[1]?.toUpperCase() ?? "";
          const letterB = matchB?.[1]?.toUpperCase() ?? "";
          if (letterA !== letterB) return letterA.localeCompare(letterB);

          const numA = matchA?.[2] ? parseInt(matchA[2], 10) : Number.MAX_SAFE_INTEGER;
          const numB = matchB?.[2] ? parseInt(matchB[2], 10) : Number.MAX_SAFE_INTEGER;
          return numA - numB;
        });

        setLevels(
          sorted.map((lvl: any, idx: number) => ({
            examLevelId: lvl.examLevelId ?? lvl.examLevelID ?? `${lvl.levelName ?? "level"}-${idx}`,
            levelName: lvl.levelName ?? lvl.LevelName ?? "",
            totalAmount: Number(lvl.totalAmount ?? lvl.TotalAmount ?? 0),
            spliteAmount: lvl.spliteAmount ?? lvl.SpliteAmount ?? null,
            activeStatus: lvl.activeStatus ?? lvl.ActiveStatus ?? true,
          }))
        );
      } catch (err: any) {
        const msg = err?.response?.data?.message ?? "Failed to load exam levels.";
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLevels();
  }, []);

  const feeSections = useMemo<FeeSection[]>(() => {
    if (!levels.length) return [];

    const groups = levels.reduce<Record<string, FeeSection>>((acc, lvl) => {
      const rawName = (lvl.levelName ?? "").trim();
      const lower = rawName.toLowerCase();

      let groupKey = "";
      let title = "";

      // Special handling for Digital exams:
      // - Still grouped separately (D-A, D-B, D-C keys)
      // - But the visible title should be A/B/C Level Exam
      if (lower.startsWith("digital")) {
        const match = rawName.match(/([A-Z])\d/i); // capture A/B/C from "Digital A1", "Digital B2", etc.
        const baseLetter = match?.[1]?.toUpperCase() ?? "D";
        groupKey = `D-${baseLetter}`;
        title = `${baseLetter} Level Exam`;
      } else {
        const letter = rawName[0]?.toUpperCase() || "Other";
        groupKey = letter;
        title = `${letter} Level Exam`;
      }

      const feeString =
        lvl.spliteAmount && String(lvl.spliteAmount).trim().length > 0
          ? String(lvl.spliteAmount)
          : `Rs. ${lvl.totalAmount?.toLocaleString("en-IN") ?? "0"} /-`;

      if (!acc[groupKey]) {
        acc[groupKey] = { title, items: [] };
      }

      acc[groupKey].items.push({
        label: rawName || "Level",
        fee: feeString,
      });

      return acc;
    }, {});

    // Ensure predictable ordering: A, B, C, then D-* groups
    return Object.entries(groups)
      .sort(([aKey], [bKey]) => aKey.localeCompare(bKey))
      .map(([, section]) => section);
  }, [levels]);

  return (
    <div className="w-full flex justify-center py-4 sm:py-6 md:py-12 px-2 sm:px-4">
      <div className="max-w-5xl w-full">

        <div className="bg-white p-4 sm:p-6 md:p-10 rounded-xl sm:rounded-2xl shadow-xl border border-gray-200 
                        mx-auto transition-all duration-300 hover:shadow-2xl">

          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-center text-gray-800 mb-3 sm:mb-4">
            telc Exam Fees & Refund Policy
          </h1>

          {/* 2-COLUMN LAYOUT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 md:gap-10">
            {isLoading && (
              <p className="text-center text-gray-600 col-span-full">Loading exam fees...</p>
            )}

            {error && !isLoading && (
              <p className="text-center text-red-600 col-span-full">{error}</p>
            )}

            {!isLoading && !error && feeSections.length === 0 && (
              <p className="text-center text-gray-600 col-span-full">No exam levels available right now.</p>
            )}

            {!isLoading &&
              !error &&
              feeSections.map((section, index) => (
                <div 
                  key={index}
                  className="border border-gray-200 rounded-lg sm:rounded-xl p-4 sm:p-5 md:p-6 shadow-md bg-white hover:shadow-lg transition-all"
                >
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0A3D62] mb-3 sm:mb-4">
                    {section.title}
                  </h2>

                  {/* <p className="text-sm sm:text-base text-[#7E0F0D] font-semibold mb-2">
                    Exam Level Title
                  </p> */}

                  <div className="space-y-2 text-base sm:text-lg text-gray-700">
                    {section.items.map((item, i) => (
                      <p key={i} className="break-words">
                        <span className="font-semibold">{item.label}:</span>{" "}
                        <span>{item.fee}</span>
                      </p>
                    ))}
                  </div>
                </div>
              ))}
          </div>

          {/* Refund Policy */}
          <div className="mt-6 sm:mt-8 md:mt-10 text-center p-4 sm:p-5 md:p-6 border border-gray-200 rounded-lg sm:rounded-xl shadow-md">
            <h2 className="text-xl sm:text-2xl font-semibold text-red-600 mb-2 sm:mb-3">
              Refund Policy
            </h2>
            <p className="text-gray-700 text-base sm:text-lg">
              No refund or postponement is possible.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default FeesRefund;
