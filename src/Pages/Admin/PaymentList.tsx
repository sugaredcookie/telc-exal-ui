import { useState, useEffect } from "react";
import apiClient from "../../services/api/axios";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";

export default function PaymentList() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [examLevels, setExamLevels] = useState<any[]>([]);
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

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

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedLevel) {
        params.append("examLevel", selectedLevel);
      }
      if (selectedDate) {
        params.append("examDate", selectedDate);
      }
      const response = await apiClient.get(`/api/AdminPayment/transactions?${params.toString()}`);
      setTransactions(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch payments:", err);
      setError("Failed to load payment records.");
      toast.error("Could not load real-time payment data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [selectedLevel, selectedDate]);

  const handleDownloadExcel = () => {
    try {
      if (transactions.length === 0) {
        toast.error("No transactions to download");
        return;
      }

      const excelData = transactions.map((txn) => ({
        "Transaction Date": new Date(txn.transactionDate).toLocaleDateString(),
        "Student ID": txn.studentId || "-",
        "Student Name": txn.studentName || "-",
        "Student Email": txn.studentEmail || "-",
        "Student Phone": txn.studentPhone || "-",
        "Exam Level": txn.examLevel || "-",
        "Exam Date": txn.examDate ? new Date(txn.examDate).toLocaleDateString() : "-",
        "Internal Transaction ID": txn.transactionId,
        "Gateway Txn ID": txn.surePayTxnId || "-",
        "Status": txn.status,
        "Amount (INR)": txn.amount,
      }));

      const ws = XLSX.utils.json_to_sheet(excelData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Payments");
      XLSX.writeFile(wb, "payments.xlsx");
      toast.success("Excel downloaded successfully");
    } catch (error) {
      console.error("Error downloading Excel:", error);
      toast.error("Failed to download Excel file");
    }
  };

  const totalAmount = transactions.reduce((sum, txn) => sum + (txn.amount || 0), 0);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FCEAEA] to-white p-6 md:p-8">
      
      {/* PAGE TITLE */}
      <h1 className="text-4xl font-bold text-[#A81411] mb-8 text-center">
        Payment List
      </h1>

      <div className="max-w-8xl mx-auto flex flex-col gap-8">

        {/* FILTER SECTION */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border border-[#A81411]/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#7E0F0D]">
              Filter Payments
            </h2>
            {(selectedLevel || selectedDate) && (
              <button
                onClick={() => {
                  setSelectedLevel("");
                  setSelectedDate("");
                }}
                className="text-sm text-red-600 hover:text-red-800 hover:underline font-semibold"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Exam Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exam Level
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-[#A81411] text-black bg-white"
              >
                <option value="">Select Exam Level</option>
                {examLevels.map((lvl) => (
                  <option key={lvl.examLevelId || lvl.examLevelID} value={lvl.levelName}>
                    {lvl.levelName}
                  </option>
                ))}
              </select>
            </div>

            {/* Exam Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exam Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-2 focus:ring-[#A81411] text-black"
              />
            </div>

            {/* Download Excel */}
            <div className="flex items-end">
              <button
                onClick={handleDownloadExcel}
                className="w-full bg-[#A81411] text-white py-3 rounded-xl shadow-lg hover:opacity-90 transition font-semibold"
              >
                Download Excel
              </button>
            </div>
          </div>
        </div>

        {/* PAYMENT TABLE */}
        <div className="bg-white rounded-2xl p-6 shadow-xl border border-[#A81411]/30">
          <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">
            Students Payment List
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#A81411] text-white">
                  <th className="p-3 text-left">Transaction Date</th>
                  <th className="p-3 text-left">Student ID</th>
                  <th className="p-3 text-left">Student Name</th>
                  <th className="p-3 text-left">Student Email</th>
                  <th className="p-3 text-left">Student Phone</th>
                  <th className="p-3 text-left">Exam Level</th>
                  <th className="p-3 text-left">Internal Transaction ID</th>
                  <th className="p-3 text-center">Gateway Txn ID</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-right">Amount (₹)</th>
                </tr>
              </thead>

              <tbody className="divide-y text-black">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="p-10 text-center text-gray-500">
                      Loading live transaction data...
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-10 text-center text-gray-500">
                      No transactions found.
                    </td>
                  </tr>
                ) : (
                  transactions.map((txn) => (
                    <tr key={txn.transactionId}>
                      <td className="p-3 text-sm">
                        {new Date(txn.transactionDate).toLocaleDateString()}
                      </td>
                      <td className="p-3 text-sm font-mono text-xs text-gray-600">
                        {txn.studentId || "-"}
                      </td>
                      <td className="p-3 text-sm font-semibold">
                        {txn.studentName || "-"}
                      </td>
                      <td className="p-3 text-sm text-gray-600">
                        {txn.studentEmail || "-"}
                      </td>
                      <td className="p-3 text-sm text-gray-600">
                        {txn.studentPhone || "-"}
                      </td>
                      <td className="p-3 text-sm">
                        <div className="font-semibold">{txn.examLevel || "-"}</div>
                        <div className="text-xs text-gray-500">
                          {txn.examDate ? new Date(txn.examDate).toLocaleDateString() : "-"}
                        </div>
                      </td>
                      <td className="p-3 font-mono text-xs">{txn.transactionId}</td>
                      <td className="p-3 text-center text-sm">{txn.surePayTxnId || "-"}</td>
                      <td className="p-3 text-center">
                         <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                           txn.status === "Success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                         }`}>
                           {txn.status}
                         </span>
                      </td>
                      <td className="p-3 text-right font-semibold text-sm">₹{txn.amount}</td>
                    </tr>
                  ))
                )}
              </tbody>

              {/* TOTAL */}
              {!loading && transactions.length > 0 && (
                <tfoot>
                  <tr className="bg-gray-100">
                    <td colSpan={9} className="p-3 text-right font-bold">
                      Total Amount
                    </td>
                    <td className="p-3 text-right font-bold text-[#A81411]">
                      ₹{totalAmount}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
