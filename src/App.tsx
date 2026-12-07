import './App.css'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

// User Pages
import Login from './Pages/Login'
import Register from './Pages/Register'
import HomePage from './Pages/Homepage'

// User Layout
import Layout from "./layout/Layout"

// Admin Pages
import AdminLogin from "./Pages/Admin/AdminLogin"
import AdminDashboard from "./Pages/Admin/AdminDashboard"
import AdminLayout from "./layout/AdminLayout"
import AdminProtected from "./routes/AdminProtected"
import FeesRefund from './Pages/FeesRefundpage'
import FAQ from './Pages/Faqpage'
import ExamPreparation from './Pages/ExamPreparationpage'
import ContactQuery from './Pages/ContactQuerypage'
import ExamCalendar from './Pages/ExamCalender'
import AdminUserRegister from './Pages/Admin/AdminUserRegistration'
import ExamSchedule from './Pages/ExamCalenderfirst'
import CreateExamLevel from './Pages/Admin/ExamLevel'
import ScheduledExamPage from './Pages/Admin/ScheduledExams'
import StudentManagement from './Pages/Admin/StudentRegisteredDetails'
import PaymentLinkPage from './Pages/Admin/PaymentLinkPage'
import ExamRegistrationForm from './Pages/ExamRegistration'
import ExamRegistrationManagement from './Pages/Admin/RegisteredStudentsExams'
import Invoice from './components/Invoice'
import AdmitCard from './components/AdmitCard'
import PaymentReceipt from './components/PaymentRecipt'
import SidebarTabs from './components/SidebarTabs'
import FeedbackPage from './Pages/Admin/FeedbackPage'
import { TABS, TABSStudentProfile } from './store/tabs'
import RegisteredStudentsExams from './components/RegisteredStudentsExams'
import PageNotFound from './components/PageNotFound'
import PaymentList from './Pages/Admin/PaymentList'
import CreateNews from './Pages/Admin/News'
import FaqManagement from './Pages/Admin/FaqManagement'
import FeedbackReplyTab from './tabs/FeedbackReplyTab'
import Checkout from './Pages/Payment/Checkout'
import PaymentSuccess from './Pages/Payment/PaymentSuccess'
import PaymentFailure from './Pages/Payment/PaymentFailure'

function App() {
  return (

    <Router>

      <Toaster position="top-right" />
      <Routes>

        {/* =======================
            USER ROUTES (NO LAYOUT)
        ========================== */}

        <Route path="/" element={
          <Layout>
            <HomePage />
          </Layout>
        } />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* =======================
            USER ROUTES WITH LAYOUT
        ========================== */}

        <Route
          path="/homepage"
          element={
            <Layout>
              <HomePage />
            </Layout>
          }
        />

        <Route path="/fees-refund" element={<Layout><FeesRefund /></Layout>} />
        <Route path="/faq" element={<Layout><FAQ /></Layout>} />
        <Route path="/exam-preparation" element={<Layout><ExamPreparation /></Layout>} />
        <Route path="/contact-query" element={<Layout><ContactQuery /></Layout>} />
        <Route path="/exam-calender" element={<Layout><ExamCalendar /></Layout>} />
        <Route path="/exam-calender-first" element={<Layout><ExamSchedule /></Layout>} />
        <Route path="/exam-registration" element={<Layout><ExamRegistrationForm /></Layout>} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/admitcard" element={<Layout><AdmitCard /></Layout>} />
        <Route path="/paymentrecipt" element={<Layout><PaymentReceipt /></Layout>} />
        <Route path="/sidebar" element={<Layout><SidebarTabs Title="Student Portal" TABS={TABS} /></Layout>} />
        <Route path="/profile" element={<Layout><SidebarTabs Title="Student Profile" TABS={TABSStudentProfile} /></Layout>} />

        {/* Payment Gateway Flow */}
        <Route path="/checkout/:registrationId" element={<Layout><Checkout /></Layout>} />
        <Route path="/payment/success" element={<Layout><PaymentSuccess /></Layout>} />
        <Route path="/payment/failure" element={<Layout><PaymentFailure /></Layout>} />

        {/* Admin Login (No Layout) */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Protected Admin Routes (single wrapper for all admin pages) */}
        <Route
          path="/admin"
          element={
            <AdminProtected>
              <AdminLayout />
            </AdminProtected>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="login/register" element={<AdminUserRegister />} />
          <Route path="exam-level" element={<CreateExamLevel />} />
          <Route path="scheduled-exams" element={<ScheduledExamPage />} />
          <Route path="student-details" element={<StudentManagement />} />
          <Route path="payment-link" element={<PaymentLinkPage />} />
          <Route path="exam-registered-students" element={<ExamRegistrationManagement />} />
          <Route path="queries" element={<FeedbackPage />} />
          <Route path="upload-result" element={<RegisteredStudentsExams />} />
          <Route path="page-not-found" element={<PageNotFound />} />
          <Route path="payment-list" element={<PaymentList />} />
          <Route path="news-page" element={<CreateNews />} />
          <Route path="faq-management" element={<FaqManagement />} />
          <Route path="feed-back" element={<FeedbackReplyTab />} />
        </Route>

        {/* You can add more admin pages here */}
        {/* EXAMPLE:
        <Route
          path="/admin/students"
          element={
            <AdminProtected>
              <AdminLayout>
                <AdminStudents />
              </AdminLayout>
            </AdminProtected>
          }
        />
        */}

      </Routes>
    </Router>
  )
}

export default App
