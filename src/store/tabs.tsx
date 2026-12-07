import type { ReactElement } from "react";
import FormOneTab from "../tabs/UpdateStudentRegistrationTab";
import FormTwoTab from "../tabs/ExamRegistrationTab";
import PaymentLinksTab from "../tabs/PaymentLinksTab";
import DocumentsTab from "../tabs/DocumentsTab";
import DownloadCenterTab from "../tabs/DownloadCenterTab";
import StudentRegistrationFetcher from "../components/StudentRegistrationFetcher";
import FeedbackReplyTab from "../tabs/FeedbackReplyTab";
import FeedbackReplyforstudents from "../tabs/FeedbackReplyforstudents";

export type TabItem = {
  id: string;
  label: string;
  content: ReactElement;
};

export const TABS: TabItem[] = [
  {
    id: "student_registration_details",
    label: "Student Registration Details",
    content: <FormOneTab />,
  },
  {
    id: "exam_registration_form",
    label: "Exam Registration Form ",
    content: <FormTwoTab />,
  },
  {
    id: "payments",
    label: "Payment Links",
    content: <PaymentLinksTab />,
  },
  // {
  //   id: "documents",
  //   label: "Uploaded Documents",
  //   content: <DocumentsTab />,
  // },
  // {
  //   id: "downloads",
  //   label: "Download Center",
  //   content: <DownloadCenterTab />,
  // },
];

export const TABSStudentProfile: TabItem[] = [
  {
    id: "student_registration_details",
    label: "Student Registration Details",
    content: <FormOneTab />,
  },
  {
    id: "exam_registration_details",
    label: "My Registered Exams",
    content: <StudentRegistrationFetcher studentId={localStorage.getItem("user") as any} />,
  },
  {
    id: "payments",
    label: "Payment Links",
    content: <PaymentLinksTab />,
  },
  {
    id: "documents",
    label: "Uploaded Documents",
    content: <DocumentsTab />,
  },
  {
    id: "downloads",
    label: "Download Center",
    content: <DownloadCenterTab />,
  },
   {
    id: "feedback",
    label: "Queries Answer",
    content: <FeedbackReplyforstudents />,
  },
];
