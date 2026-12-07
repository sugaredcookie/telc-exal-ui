import { useEffect, useState, useRef } from "react";
import "../styles/Payment.css";
import UniversityLogo from "../assets/Mumbai_University.png";
import { useApiUpdate } from "../services/api/useApiUpdate";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface ExamLevel {
  examLevelId: string;
  levelName: string;
  totalAmount: number | string;
  spliteAmount: string;
}

interface ScheduledExam {
  scheduledExamId: string;
  examDate: string;
  reportingTimeWritten: string;
  examTimeWritten: string;
  reportingTimeSpeaking: string;
  examTimeSpeaking: string;
  location: string;
  scheduleExamDay: string;
  seatsFilledComplete: number;
  seatsFilledSpeaking: number;
  examLevel: ExamLevel;
}

interface Registration {
  registrationId: string;
  studentId: string;
  studentRegNumber: string;
  registrationStatus: string;
  examType: string;
  hasAgreedToTerms: boolean;
  createdDate: string;
  partialExamProofPath: string | null;
  photoPath: string;
  signaturePath: string;
  idProofPath: string;
  paymentReceiptPath: string | null;
  admitCardPath: string | null;
  resultPath: string | null;
  scheduledExam: ScheduledExam;
}

interface ExamRegister {
  examRegisterID: string;
  studentID: string;
  address: string;
  motherTongue: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  createdDate: string;
  updatedDate: string;
  isDeleted: boolean;
  deletedDate: string | null;
  deletedBy: string | null;
}

interface StudentData {
  studentID: string;
  surname: string;
  firstName: string;
  emailId: string;
  dateOfBirth: string;
  placeOfBirth: string;
  gender: string;
  countryCode: string;
  contactNo: string;
  admPermission: boolean;
  createdDate: string;
  updatedDate: string;
  isDeleted: boolean;
  deletedDate: string | null;
  deletedBy: string | null;
  examRegister: ExamRegister;
  registrations: Registration[];
}

interface PaymentReceiptProps {
  registrationId?: string;
}

export default function PaymentReceipt({ registrationId }: PaymentReceiptProps) {
  const studentId = localStorage.getItem("user");
  const { update } = useApiUpdate();
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const receiptRef = useRef<HTMLDivElement | null>(null);

  const downloadReceipt = async () => {
    const element = receiptRef.current;
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const safeName = (data?.name || 'receipt').replace(/\s+/g, '_');
      const safeReceipt = (data?.receiptNo || '').replace(/[\/\\]/g, '_');
      pdf.save(`PaymentReceipt_${safeName}_${safeReceipt}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
  };

  const numberToRupeesWords = (amount: number): string => {
  if (amount === 0) return "Rupees Zero Only";

  const ones = [
    "", "One", "Two", "Three", "Four", "Five",
    "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen",
    "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];

  const tens = [
    "", "", "Twenty", "Thirty", "Forty",
    "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
  ];

  const convertBelowThousand = (num: number): string => {
    let str = "";

    if (num >= 100) {
      str += ones[Math.floor(num / 100)] + " Hundred ";
      num %= 100;
    }

    if (num >= 20) {
      str += tens[Math.floor(num / 10)] + " ";
      num %= 10;
    }

    if (num > 0) {
      str += ones[num] + " ";
    }

    return str.trim();
  };

  let result = "";
  let n = amount;

  if (n >= 1000) {
    result += convertBelowThousand(Math.floor(n / 1000)) + " Thousand ";
    n %= 1000;
  }

  result += convertBelowThousand(n);

  return `Rupees ${result.trim()} Only`;
}

// Example
console.log(numberToRupeesWords(1110));

  useEffect(() => {
    const fetchData = () => {
      update({
        endpoint: `api/Students/${studentId}/details`,
        method: 'get'
      }).then((response) => {
        const res = response as { data: StudentData };
        console.log("Payment Receipt Data:", response);
        if (res && res.data) {
          setStudentData(res.data);
        }
      }).catch((error) => {
        console.error("Error fetching Payment Receipt data:", error);
      });
    };
    if (studentId) {
      fetchData();
    }
  }, [studentId, update]);

  if (!studentData) {
    return <div className="receipt-container align-center justify-center">Loading Payment Receipt...</div>;
  }

  const registrations = studentData.registrations || [];

  if (registrations.length === 0) {
    return <div className="receipt-container align-center justify-center">No registrations found.</div>;
  }

  // Filter for specific registration if registrationId is provided
  const filteredRegistrations = registrationId
    ? registrations.filter(reg => reg.registrationId === registrationId)
    : registrations;

  if (filteredRegistrations.length === 0) {
    return <div className="receipt-container align-center justify-center">Payment receipt not found for this registration.</div>;
  }

  // Use the first (or only) registration for the receipt
  const registration = filteredRegistrations[0];
  const exam = registration.scheduledExam;
  const examLevel = exam?.examLevel;

  // Calculate GST (18% of base price)
  const totalAmount = Number(examLevel?.totalAmount || 11800);
  const basePrice = totalAmount * 100 / 118; // Assuming 18% GST
  const gstAmount = totalAmount - basePrice;

  const data = {
    name: `${studentData.firstName || ""} ${studentData.surname || ""}`.trim(),
    address: studentData.examRegister?.address || "N/A",
    state: studentData.examRegister?.state || "Maharashtra",
    receiptNo: `telc/${new Date().getFullYear()}/${registration.studentRegNumber?.split('/').pop() || "001"}`,
    date: formatDate(registration.createdDate),
    items: [
      {
        no: 1,
        description: `${examLevel?.levelName || "N/A"} Exam Fees - ${formatDate(exam?.examDate)}`,
        hsnSac: 999295,
        quantity: 1,
        priceUnit: Number(Math.round(basePrice)),
        gst: Number(Math.round(gstAmount)),
        amount: Number(examLevel?.totalAmount || 11800),
      },
    ],
    totalGST: Number(Math.round(gstAmount)),
    totalAmount: Number(examLevel?.totalAmount || 11800),
    paidAmount: Number(examLevel?.totalAmount || 11800),
    balance: 0,
    amountInWords: numberToRupeesWords(Number(examLevel?.totalAmount )),
  };


  return (
    <>
      {/* TITLE OUTSIDE BOX (IMPORTANT) */}
     

      <div className="receipt-container" ref={receiptRef}>
         <div className="flex justify-end mb-4">
           <button
             onClick={downloadReceipt}
             className="bg-[#A81411] text-white py-2 px-4 rounded-lg hover:bg-[#8F110F] transition-colors"
           >
             Download Receipt
           </button>
         </div>
         <h4 className="page-title">Payment Receipt</h4>
        {/* HEADER */}
        <div className="receipt-header">
          <img src={UniversityLogo} alt="University Logo" className="logo" />
          <div className="header-text">
            <h3>tele Exam Center, University of Mumbai</h3>
            <p>
              Room No. 8, Ground Floor, Ranade Bhavan,<br />
              University Of Mumbai, Santacruz (East), Mumbai 400 098<br />
              Contact : +91 9826097977 | Email : telc@mu.ac.in<br />
              GSTIN : 27AAATU0701AZZ
            </p>
          </div>
        </div>

        {/* TOP DETAILS */}
        <div className="top-row">
          <div className="left">
            <p><strong>NAME :</strong> {data.name}</p>
            <p><strong>ADDRESS :</strong> {data.address}</p>
          </div>
          <div className="right">
            <p className="rd-title">Receipt Details</p>
            <div className="rd-title-below"><p>Receipt No : {data.receiptNo}</p>
            <p>Date : {data.date}</p></div>
          </div>
        </div>

        <p className="state"><strong>State :</strong> {data.state}</p>

        {/* TABLE */}
        <table className="receipt-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Description Name</th>
              <th>HSN/SAC</th>
              <th>Quantity</th>
              <th>Price/unit</th>
              <th>GST (18%)</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            {data.items.map((item) => (
              <tr key={item.no}>
                <td>{item.no}</td>
                <td>{item.description}</td>
                <td>{item.hsnSac}</td>
                <td>{item.quantity}</td>
                <td>₹ {item.priceUnit.toLocaleString("en-IN")}</td>
                <td>₹ {item.gst.toLocaleString("en-IN")}</td>
                <td>₹ {item.amount.toLocaleString("en-IN")}</td>
              </tr>
            ))}

             <tr className="empty-tr" >
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
              </tr>
             <tr className="empty-tr" >
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
              </tr>
             <tr className="empty-tr">
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
              </tr>
          </tbody>

          <tfoot>
            <tr>
              <td></td>
                <td>Total</td>
                <td></td>
                <td></td>
                <td></td>
                <td>₹ {data.totalGST}</td>
                <td>₹ {data.totalAmount}</td>
            </tr>

            <tr>
              <td colSpan="4" className="words">
                <div className="mb-2 "><strong>Invoice Amount In Words</strong></div><br />
                {data.amountInWords}
              </td>
              <td colSpan="3" className="summary">
                <p><strong>Total :</strong> ₹ {data.totalAmount}.00</p>
                <p><strong>Balance :</strong> ₹ {data.balance}.00</p>
                <p><strong>Paid Amount :</strong> ₹ {data.paidAmount}.00</p>
              </td>
            </tr>
          </tfoot>
        </table>
        <div className="signature-section">   
            <p className="auth">For tele Exam Centre, University of Mumbai</p>
            <p className="sign">Authorized Signatory</p>
        </div> 
       <p className="note">
          This is a computer generated receipt and does not require signature
        </p>
      </div>
      
    </>
  );
}
