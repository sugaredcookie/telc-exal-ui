import "../styles/InvoicePrint.css";
import UniversityLogo from "../assets/Mumbai_University.png";
import { useEffect, useState, useRef } from "react";
import { useApi } from "../services/api/useApi";
import API_ENDPOINTS from "../store/apiEndpoints";
import html2pdf from "html2pdf.js";
import imag2 from "../assets/qrcode.png";

interface InvoiceData {
  registrationId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  address: string;
  state: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  examLevel: string;
  createdDate :Date;
  examDate: string;
  examFees: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
}

export default function InvoicePrint({
  registrationId,
}: {
  registrationId: string;
}) {
  const [invoiceData, setInvoiceData] = useState<InvoiceData | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const { fetchById, error, isLoading } = useApi<InvoiceData>(
    API_ENDPOINTS.invoice,
  );
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadInvoiceData = async () => {
      if (!registrationId) {
        setDataLoading(false);
        return;
      }

      try {
        const data = await fetchById(registrationId);
        const mapped = mapResponseToInvoiceData(data, registrationId);
        setInvoiceData(mapped);
      } catch (err) {
        console.error("Failed to load invoice data:", err);
      } finally {
        setDataLoading(false);
      }
    };

    loadInvoiceData();
  }, [registrationId, fetchById]);

  useEffect(() => {
    // wait until layout & images load
    if (!dataLoading && !isLoading && invoiceRef.current && invoiceData) {
      const timer = setTimeout(() => {
        const opt = {
          margin: 0,
          filename: `invoice_${invoiceData.invoiceNumber}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, logging: false },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["avoid-all", "css", "legacy"] },
        };
        html2pdf().set(opt).from(invoiceRef.current).save();
      }, 700);

      return () => clearTimeout(timer);
    }
  }, [dataLoading, isLoading, invoiceData]);

  if (dataLoading || isLoading) {
    return (
      <div className="invoice-page">
        <div className="invoice-container">
          <p>Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="invoice-page">
        <div className="invoice-container">
          <p className="text-red-600">Error loading invoice: {error}</p>
        </div>
      </div>
    );
  }

  if (!invoiceData) {
    return (
      <div className="invoice-page">
        <div className="invoice-container">
          <p>No invoice data available.</p>
        </div>
      </div>
    );
  }

  const gstPercentage = invoiceData.gstRate || 18;
  const amountInWords = convertNumberToWords(invoiceData.totalAmount);

  return (
    <div className="invoice-page">
      <div className="invoice-container" ref={invoiceRef}>
        <div style={{ paddingTop: "5px", textAlign: "center" }}>
          <h3 style={{ margin: 10, fontSize: "13px" }}>Tax Invoice</h3>
        </div>
        {/* ================= HEADER ================= */}
        <div className="invoice-header">
          <img src={UniversityLogo} className="logo" alt="University Logo" />
          <div className="header-text">
            <p
              style={{ margin: "1px 0", fontWeight: "bold", fontSize: "11px" }}
            >
              telc Exam Center, University of Mumbai
            </p>
            <p style={{ margin: "1px 0", fontSize: "9px" }}>
              Room No. 8, Ground Floor, Ranade Bhavan, University Of Mumbai,
              Santacruz (East), Mumbai 400 098
            </p>
            <p style={{ margin: "1px 0", fontSize: "9px" }}>
              Contact : +91 9828065977 | Email : telc@mum.univ.in
            </p>
            <p style={{ margin: "1px 0", fontSize: "9px", fontWeight: "bold" }}>
              GSTIN : 27AAATU1070A1ZZ
            </p>
          </div>
        </div>

        {/* ================= BILL DETAILS ================= */}
        <div className="bill-section">
          <div className="bill-left">
            <strong>Bill To</strong>
            <br />
            <strong>NAME :</strong> {invoiceData.studentName}
            <br />
            <strong>ADDRESS :</strong> {invoiceData.address}
            <br />
            <strong>STATE :</strong> {invoiceData.state}
          </div>
          <div className="bill-right">
            <strong>Invoice Details</strong>
            <br />
            <strong>Invoice No. :</strong> {invoiceData.invoiceNumber}
            <br />
            <strong>Date :</strong> {invoiceData.invoiceDate}
            <br />
            <strong>Due Date :</strong> {invoiceData.dueDate}
          </div>
        </div>

        {/* ================= MAIN TABLE ================= */}
        <table className="main-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Description Name</th>
              <th>HSN/SAC</th>
              <th>Quantity</th>
              <th>Price/unit</th>
              <th>GST ({gstPercentage}%)</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>1</td>
              <td>
                telc {invoiceData.examLevel} Exam Fees – {invoiceData.examDate}
              </td>
              <td>999295</td>
              <td>1</td>
              <td>₹ {invoiceData.examFees.toLocaleString("en-IN")}</td>
              <td>₹ {invoiceData.gstAmount.toLocaleString("en-IN")}</td>
              <td>₹ {invoiceData.totalAmount.toLocaleString("en-IN")}</td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td></td>
              <td>Total</td>
              <td></td>
              <td></td>
              <td>₹ {invoiceData.examFees.toLocaleString("en-IN")}</td>
              <td>₹ {invoiceData.gstAmount.toLocaleString("en-IN")}</td>
              <td>₹ {invoiceData.totalAmount.toLocaleString("en-IN")}</td>
            </tr>
          </tfoot>
        </table>

        {/* ================= WORDS + TOTAL ================= */}
        <div className="summary-row">
          <div className="words">
            <div className="words-title">
              <strong>Invoice Amount In Words</strong>
            </div>
            <div className="amt-words">{amountInWords}</div>
          </div>
          <div className="totals">
            <div>
              <span>Basic Amount :</span>
              <span>₹ {invoiceData.examFees.toLocaleString("en-IN")}</span>
            </div>
            <div>
              <span>GST :</span>
              <span>₹ {invoiceData.gstAmount.toLocaleString("en-IN")}</span>
            </div>
            <div>
              <span>Gross Total :</span>
              <span>₹ {invoiceData.totalAmount.toLocaleString("en-IN")}</span>
            </div>
            <div>
              <span>Received :</span>
              <span>₹ 0.00</span>
            </div>
            <div>
              <span>Balance :</span>
              <span>₹ {invoiceData.totalAmount.toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        {/* ================= TAX TABLE ================= */}
        <div style={{ borderTop: "1px solid #000" }}>
          <table className="tax-table">
            <thead>
              <tr>
                <th>Tax type</th>
                <th>Taxable amount</th>
                <th>Rate</th>
                <th>Tax amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>SGST</td>
                <td>₹ {invoiceData.examFees.toLocaleString("en-IN")}</td>
                <td>{gstPercentage / 2}%</td>
                <td>₹ {(invoiceData.gstAmount / 2).toLocaleString("en-IN")}</td>
              </tr>
              <tr>
                <td>CGST</td>
                <td>₹ {invoiceData.examFees.toLocaleString("en-IN")}</td>
                <td>{gstPercentage / 2}%</td>
                <td>₹ {(invoiceData.gstAmount / 2).toLocaleString("en-IN")}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* ================= BANK + SIGN ================= */}
        <div className="bank-sign">
          <div className="bank">
            <div className="d-flex">
              <img src={imag2} alt="QR Code" className="invoice-qr" />

              <div className="bank-details">
                <strong style={{ fontSize: "9px" }}>Bank Details</strong>
                <br />
                Name: {invoiceData.bankName}
                <br />
                Acct: {invoiceData.accountNumber}
                <br />
                IFSC: {invoiceData.ifscCode}
                <br />
                UPI: {invoiceData.upiId}
              </div>
            </div>
          </div>
          <div className="sign">
            <div>For : telc Exam Center, University of Mumbai</div>
            <div style={{ marginTop: "4px" }}>
              <strong>Authorized Signatory</strong>
            </div>
          </div>
        </div>

        <div className="note">
          This is a computer generated invoice and does not require signature.
        </div>
      </div>
    </div>
  );
}

// Helper function to convert numbers to words
function convertNumberToWords(num: number): string {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
  ];
  const teens = [
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];
  const scales = ["", "Thousand", "Lakh", "Crore"];

  if (num === 0) return "Zero";

  let words = "";
  let scaleIndex = 0;

  while (num > 0) {
    let part = num % (scaleIndex === 1 ? 1000 : 100);

    if (part !== 0) {
      words =
        convertPartToWords(part, ones, teens, tens) +
        (scales[scaleIndex] ? " " + scales[scaleIndex] : "") +
        (words ? " " + words : "");
    }

    num = Math.floor(num / (scaleIndex === 1 ? 1000 : 100));
    scaleIndex++;
  }

  return words.trim() + " Only";
}

function convertPartToWords(
  num: number,
  ones: string[],
  teens: string[],
  tens: string[],
): string {
  let words = "";

  const hundreds = Math.floor(num / 100);
  if (hundreds > 0) {
    words += ones[hundreds] + " Hundred";
  }

  const remainder = num % 100;
  if (remainder >= 20) {
    if (words) words += " ";
    words += tens[Math.floor(remainder / 10)];
    if (remainder % 10 > 0) {
      words += " " + ones[remainder % 10];
    }
  } else if (remainder >= 10) {
    if (words) words += " ";
    words += teens[remainder - 10];
  } else if (remainder > 0) {
    if (words) words += " ";
    words += ones[remainder];
  }

  return words.trim();
}

// Map various backend registration/invoice responses into our InvoiceData shape
function mapResponseToInvoiceData(
  raw: any,
  fallbackRegistrationId?: string,
): InvoiceData {
  const r = raw || {};
  const registrationId =
    r.registrationID || r.registrationId || fallbackRegistrationId || "";
  const studentName = r.studentName || r.name || r.fullName || "";
  const address = r.address || "";
  const state = r.state || "";
  const invoiceNumber =
    r.invoiceNumber ||
    r.invoiceNo ||
    `telc/${new Date().getFullYear()}/${registrationId.slice(0, 6)}`;
  const invoiceDate =
    r.invoiceDate ||
    (r.createdDate ? new Date(r.createdDate).toLocaleDateString() : "") ||
    (r.createdAt
      ? new Date(r.createdAt).toLocaleDateString()
      : new Date().toLocaleDateString());
  const dueDate = r.dueDate || "";
  const examLevel = r.levelName || r.examLevel || r.examType || "";

  // parse totals and fees
  const totalAmount = Number(r.totalAmount ?? r.total ?? r.Total ?? 0);
  const gstRate = Number(r.gstRate ?? r.gst ?? 18);

  let examFees = Number(r.examFees ?? r.fees ?? r.baseAmount ?? 0);
  if (!examFees && totalAmount) {
    examFees = Math.round((totalAmount * 100) / (100 + gstRate));
  }
  let gstAmount = Number(r.gstAmount ?? r.taxAmount);
  if (!gstAmount && totalAmount) gstAmount = totalAmount - examFees;
  if (!gstAmount) gstAmount = Math.round((examFees * gstRate) / 100);

  const examDate = r.examDate
    ? new Date(r.examDate).toLocaleDateString()
    : r.scheduledExam?.examDate
      ? new Date(r.scheduledExam.examDate).toLocaleDateString()
      : "";

  const bankName = r.bankName || r.bank || "State Bank of India";
  const accountNumber =
    r.accountNumber || r.accountNo || r.account || "43080581702";
  const ifscCode = r.ifscCode || r.ifsc || "SBIN0000300";
  const upiId = r.upiId || r.upi || "telcexam@sbi";

  const studentEmail = r.emailID || r.email || r.studentEmail || "";
  const studentPhone = r.contactNo || r.contactNumber || r.studentPhone || "";

  return {
    registrationId,
    studentName,
    studentEmail,
    studentPhone,
    address,
    state,
    invoiceNumber,
    invoiceDate,
    dueDate,
    examLevel,
    examDate,
    examFees,
    gstRate,
    gstAmount,
    totalAmount: totalAmount || examFees + gstAmount,
    bankName,
    accountNumber,
    ifscCode,
    upiId,
  };
}
