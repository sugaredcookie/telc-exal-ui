import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import apiClient from "../../services/api/axios";
import DataTable from "../../components/DataTable";
import toast from "react-hot-toast";
import { useRef } from "react";

// ZOD SCHEMA
import { RegisterSchema } from "../../validations/registerValidation";

/* ------------------------------------------------
   TYPES
------------------------------------------------ */

interface Student {
  studentId: string;
  emailId: string;
  surname: string;
  firstName: string;
  dateOfBirth: string;
  placeOfBirth?: string;
  gender: string;
  contactNo: string;
  address?: string;
  motherTongue?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  admPermission?: boolean;
  examRegisterId?: string;
  countryCode?: string;
  createdDate: string;
}

interface PaymentLinkForm {
  studentId: string;
  studentName: string;
  emailId: string;
  paymentAmount: string;
  paymentLink: string;
  description: string;
}

/* ------------------------------------------------
   COMPONENT
------------------------------------------------ */
export default function StudentManagement() {
  const navigate = useNavigate();

  const initialForm: Student = {
    studentId: "",
    emailId: "",
    surname: "",
    firstName: "",
    dateOfBirth: "",
    placeOfBirth: "",
    gender: "",
    contactNo: "",
    address: "",
    motherTongue: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    admPermission: true,
    createdDate: "",
  };

  const [students, setStudents] = useState<Student[]>([]);
  const [displayedStudents, setDisplayedStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [formData, setFormData] = useState<Student>(initialForm);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [period, setPeriod] = useState("");
  const [examDate, setExamDate] = useState("");
  const [isFilterApplied, setIsFilterApplied] = useState(false);
  const topRef = useRef<HTMLDivElement | null>(null);

  const applyFilters = () => {
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
      toast.error("End date cannot be before start date");
      return;
    }
    setCurrentPage(1);
    setIsFilterApplied(true);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setPeriod('');
    setExamDate('');
    setStartDate('');
    setEndDate('');
    setCurrentPage(1);
    setIsFilterApplied(false);
  };
  const COUNTRY_CODE_OPTIONS = [
    { label: "+90 (Turkey)", value: "+90" },
    { label: "+91 (India)", value: "+91" },
    { label: "+92 (Pakistan)", value: "+92" },
    { label: "+93 (Afghanistan)", value: "+93" },
    { label: "+94 (Sri Lanka)", value: "+94" },
  ];

  // Helper function to format date as dd-mm-yyyy
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  /* ------------------------------------------------
     FETCH ALL STUDENTS (AXIOS STYLE)
  ------------------------------------------------ */
  // Fetch students with server-side pagination, search, and date filters
  const fetchStudents = async (
    page: number = 1,
    size: number = pageSize,
    search: string = ""
  ) => {
    try {
      setLoading(true);
      setError(null);

      // Token is automatically added by axios interceptor
      // Fetch paginated list from server with optional search and date filters
      let url = `${API_ENDPOINTS.getAllStudents}?pageNumber=${page}&pageSize=${size}`;
      if (search.trim()) {
        url += `&search=${encodeURIComponent(search.trim())}`;
      }
      if (startDate) {
        url += `&startDate=${encodeURIComponent(startDate)}`;
      }
      if (endDate) {
        url += `&endDate=${encodeURIComponent(endDate)}`;
      }
      if (examDate) {
        url += `&examDate=${encodeURIComponent(examDate)}`;
      }
      const res = await apiClient.get(url);

      const fetched: Student[] = Array.isArray(res.data?.data)
        ? res.data.data
        : [];

      // Set students directly from paginated response
      setStudents(fetched);

      // Set pagination info from response
      if (res.data?.pagination) {
        setTotalPages(res.data.pagination.totalPages || 1);
        // Optionally set totalRecords if needed
      } else {
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Fetch students error:", err);
      setError("Failed to fetch students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // fetch once on mount
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  useEffect(() => {
    fetchStudents(currentPage, pageSize, searchTerm);
  }, [currentPage, searchTerm]);

  // Fetch students when date filters are applied
  useEffect(() => {
    if (isFilterApplied && (startDate || endDate || examDate)) {
      fetchStudents();
    }
  }, [isFilterApplied, startDate, endDate, examDate]);

  // Fetch students when filters are cleared
  useEffect(() => {
    if (!isFilterApplied) {
      fetchStudents();
    }
  }, [isFilterApplied]);

  // Handle period changes
  useEffect(() => {
    if (period) {
      const now = new Date();
      let start = '';
      let end = '';

      if (period === 'week') {
        const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const monday = new Date(now);
        monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        start = `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`;
        end = `${sunday.getFullYear()}-${String(sunday.getMonth() + 1).padStart(2, '0')}-${String(sunday.getDate()).padStart(2, '0')}`;
      } else if (period === 'month') {
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);

        start = `${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, '0')}-${String(firstDay.getDate()).padStart(2, '0')}`;
        end = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;
      } else if (period === 'year') {
        const firstDay = new Date(now.getFullYear(), 0, 1);
        const lastDay = new Date(now.getFullYear(), 11, 31);

        start = `${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, '0')}-${String(firstDay.getDate()).padStart(2, '0')}`;
        end = `${lastDay.getFullYear()}-${String(lastDay.getMonth() + 1).padStart(2, '0')}-${String(lastDay.getDate()).padStart(2, '0')}`;
      }

      setStartDate(start);
      setEndDate(end);
    } else {
      setStartDate('');
      setEndDate('');
    }
  }, [period]);

  // Set filtered students to match the current students data (already filtered by API)
  useEffect(() => {
    setFilteredStudents(students);
  }, [students]);

  /* ------------------------------------------------
     FORM HANDLING
  ------------------------------------------------ */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const editStudent = (student: Student) => {
    setEditingStudent(student);
    setErrors({});
    setError(null);

    setTimeout(() => {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);

    setFormData({
      ...student,
      dateOfBirth: student.dateOfBirth?.substring(0, 10),
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    // Prepare data for validation with correct field names
    const dataToValidate = {
      surname: formData.surname,
      firstName: formData.firstName,
      emailID: formData.emailId,
      dateOfBirth: formData.dateOfBirth,
      placeOfBirth: formData.placeOfBirth,
      gender: formData.gender,
      contactNo: formData.contactNo,
      CountryCode: formData.countryCode,
    };

    // Validate using RegisterSchema without password
    const result = RegisterSchema.omit({ password: true }).safeParse(
      dataToValidate
    );

    if (!result.success) {
      const newErrors: Record<string, string> = {};
      console.log("Validation errors:", result.error);
      result.error.issues.forEach((err: any) => {
        const field = err.path[0] as string;
        // Map back to form field names
        const formField =
          field === "emailID"
            ? "emailId"
            : field === "CountryCode"
              ? "countryCode"
              : field;
        newErrors[formField] = err.message;
      });
      setErrors(newErrors);
      return;
    }

    // Age validation
    const birthDate = new Date(formData.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    if (age < 18) {
      setErrors({ dateOfBirth: "You must be at least 18 years old." });
      return;
    }

    // Clear errors
    setErrors({});

    try {
      setLoading(true);
      // Token is automatically added by axios interceptor
      const res = await apiClient.put(
        `${API_ENDPOINTS.updateStudent}/${editingStudent.studentId}`,
        formData
      );
      if (res) {
        toast.success("Student details updated successfully!");
      }

      setStudents((prev) =>
        prev.map((s) =>
          s.studentId === editingStudent.studentId ? formData : s
        )
      );

      setEditingStudent(null);
      setFormData(initialForm);
    } catch (err) {
      console.error("Update student error:", err);
      setError("Failed to update student");
    } finally {
      setLoading(false);
    }
  };

  // const handleDelete = async (id: string) => {
  //   try {
  //     // Token is automatically added by axios interceptor
  //     await apiClient.delete(`${API_ENDPOINTS.deleteStudent}/${id}`);

  //     setStudents((prev) => prev.filter((s) => s.studentId !== id));
  //   } catch (err) {
  //     console.error("Delete student error:", err);
  //     setError("Failed to delete student");
  //   }
  // };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setIsDeleting(true);

      const res = await apiClient.delete(
        `${API_ENDPOINTS.deleteStudent}/${deleteId}`
      );

      if (res) {
        toast.success("Student deleted successfully!");

        // Refetch the current page to update the list
        fetchStudents(currentPage);
      } else {
        toast.error("Failed to delete student.");
      }
    } catch (error) {
      console.error("Delete student error:", error);
      toast.error("Something went wrong while deleting.");
    } finally {
      setIsDeleting(false);
      setDeleteId(null); // close modal
    }
  };

  /* ------------------------------------------------
     PAYMENT LINK NAVIGATION
  ------------------------------------------------ */
  const openPaymentForm = (student: Student) => {
    const params = new URLSearchParams({
      studentId: student.studentId,
      studentName: `${student.firstName} ${student.surname}`,
      emailId: student.emailId,
    });
    navigate(`/admin/payment-link?${params.toString()}`);
  };


  const renderInput = (
    name: keyof Student,
    label: string,
    type: "text" | "date" | "select" = "text",
    options?: { label: string; value: string }[]
  ) => {
    const error = errors[name];

    const handleInputChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
      const { name, value } = e.target;
      if (type === "date" && name === "dateOfBirth" && value) {
        const parts = value.split("-"); // YYYY-MM-DD
        if (parts[0]?.length > 4) {
          parts[0] = parts[0].slice(0, 4);
          e.target.value = parts.join("-");
        }
      }
      handleChange(e);
    };

    if (type === "select") {
      return (
        <div className="relative w-full">
          <select
            name={name}
            value={(formData[name] as string) ?? ""}
            onChange={handleChange}
            className={`w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-white shadow-sm
          focus:ring-2 focus:ring-[#A81411] ${error ? "border-red-500" : "border-gray-300"
              }`}
          >
            <option value="">Select {label}</option>
            {options?.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <label
            className={`absolute left-4 transition-all duration-200 ${formData[name] ? "top-1 text-xs" : "top-3 text-sm"
              } ${error ? "text-red-500" : "text-[#7E0F0D]"}`}
          >
            {label}
          </label>
          {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
      );
    }

    // default input
    return (
      <div className="relative w-full">
        <input
          type={type}
          name={name}
          value={(formData[name] as string) ?? ""}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-white shadow-sm
        focus:ring-2 focus:ring-[#A81411] ${error ? "border-red-500" : "border-gray-300"
            }`}
        />
        <label
          className={`absolute left-4 transition-all duration-200 ${formData[name] ? "top-1 text-xs" : "top-3 text-sm"
            } ${error ? "text-red-500" : "text-[#7E0F0D]"}`}
        >
          {label}
        </label>
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    );
  };

  /* ------------------------------------------------
     UI
  ------------------------------------------------ */
  return (
    <div
      ref={topRef}
      className="min-h-screen bg-gradient-to-b from-[#FCEAEA] to-white p-8"
    >
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-[#A81411] mb-3">
              Delete Student Record
            </h3>

            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this student record ?
              <br />
              {/* <span className="text-red-600 font-semibold">
                This action cannot be undone.
              </span> */}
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
                onClick={handleDelete}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
      <h1 className="text-4xl font-bold text-center text-[#A81411] mb-8">
        STUDENT MANAGEMENT
      </h1>

      <div className="max-w-8xl mx-auto flex flex-col gap-10">
        {/* UPDATE FORM */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border">
          <h2 className="text-2xl font-bold mb-6 text-[#7E0F0D]">
            Update Student
          </h2>

          {!editingStudent && (
            <p className="text-gray-600">
              Click EDIT on a student to update details.
            </p>
          )}

          {editingStudent && (
            <form onSubmit={handleUpdate} className="grid grid-cols-2 gap-6">
              {renderInput("surname", "Surname")}
              {renderInput("firstName", "First Name")}
              {renderInput("emailId", "Email")}
              {/* {renderInput("countryCode", "Country Code")} */}
              {renderInput(
                "countryCode",
                "Country Code",
                "select",
                COUNTRY_CODE_OPTIONS
              )}
              {renderInput("contactNo", "Contact")}
              {renderInput("dateOfBirth", "Date of Birth", "date")}
              {renderInput("placeOfBirth", "Place of Birth")}
              {/* {renderInput("gender", "Gender")} */}
              {renderInput("gender", "Gender", "select", [
                { label: "Male", value: "Male" },
                { label: "Female", value: "Female" },
                { label: "Other", value: "Other" },
              ])}


              <button className="col-span-2 bg-[#A81411] text-white py-3 rounded-xl">
                Update Student
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditingStudent(null);
                  setFormData(initialForm);
                }}
                className="col-span-2 bg-gray-500 text-white py-3 rounded-xl"
              >
                Cancel
              </button>
            </form>
          )}
        </div>

        {/* STUDENT TABLE */}
        <div className="bg-white p-8 rounded-2xl shadow-xl border">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-[#7E0F0D]">
              Registered Students
            </h2>
          </div>

          <div className="flex flex-wrap gap-4 mb-4 justify-end items-end">

  {/* Search */}
  <div className="flex flex-col w-full sm:w-56">
    <label className="text-sm font-medium text-[#7E0F0D] mb-1">
      Search
    </label>
    <input
      type="text"
      value={searchTerm}
      onChange={(e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
      }}
      placeholder="Search students..."
      className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:border-transparent"
    />
  </div>

  {/* Exam Date */}
  <div className="flex flex-col w-full sm:w-44">
    <label className="text-sm font-medium text-[#7E0F0D] mb-1">
      Exam Date
    </label>
    <input
      type="date"
      value={examDate}
      onChange={(e) => setExamDate(e.target.value)}
      className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:border-transparent"
    />
  </div>

  {/* Period */}
  <div className="flex flex-col w-full sm:w-40">
    <label className="text-sm font-medium text-[#7E0F0D] mb-1">
      Period
    </label>
    <select
      value={period}
      onChange={(e) => setPeriod(e.target.value)}
      className="px-3 py-3 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:border-transparent"
    >
      <option value="">All</option>
      <option value="week">This Week</option>
      <option value="month">This Month</option>
      <option value="year">This Year</option>
    </select>
  </div>

  {/* Start Date */}
  <div className="flex flex-col w-full sm:w-44">
    <label className="text-sm font-medium text-[#7E0F0D] mb-1">
      Start Date
    </label>
    <input
      type="date"
      value={startDate}
      onChange={(e) => setStartDate(e.target.value)}
      className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:border-transparent"
    />
  </div> 

  {/* End Date */}
  <div className="flex flex-col w-full sm:w-44">
    <label className="text-sm font-medium text-[#7E0F0D] mb-1">
      End Date
    </label>
    <input
      type="date"
      value={endDate}
      onChange={(e) => setEndDate(e.target.value)}
      className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#A81411] focus:border-transparent"
    />
  </div>

  {/* Button */}
  <div className="flex flex-col w-full sm:w-auto">
    <label className="text-sm font-medium mb-1 opacity-0">
      Action
    </label>
    <button
      type="button"
      onClick={isFilterApplied ? clearFilters : applyFilters}
      className={`px-4 py-2 rounded-lg text-white ${
        isFilterApplied
          ? "bg-gray-500 hover:bg-gray-600"
          : "bg-red-800 hover:bg-red-600"
      }`}
    >
      {isFilterApplied ? "Clear Filter" : "Apply Filter"}
    </button>
  </div>

</div>



          {error && <p className="text-red-600 mb-4">{error}</p>}
          <div className="
w-full
    max-w-[1000px]
    2xl:max-w-full
    overflow-x-auto
">
            <DataTable
              data={students}
              keyField="studentId"
              loading={loading}
              columns={[
                // { key: "studentId", header: "Student ID", align: "left" },
                // { key: "emailId", header: "Email ID", align: "left" },
                {
                  key: "emailId",
                  header: "Email ID",
                  align: "left",
                  render: (student: Student) => (
                    <div
                      className="max-w-[200px] overflow-hidden text-ellipsis whitespace-nowrap"
                      title={student.emailId} // show full email on hover
                    >
                      {student.emailId}
                    </div>
                  ),
                },

                { key: "surname", header: "Surname", align: "left" },
                { key: "firstName", header: "First Name", align: "left" },
                {
                  key: "placeOfBirth",
                  header: "Place of Birth",
                  align: "left",
                  render: (student: Student) => (
                    <div
                      className="max-w-[150px] overflow-hidden text-ellipsis whitespace-nowrap"
                      title={student.placeOfBirth}
                    >
                      {student.placeOfBirth}
                    </div>
                  ),
                },
                {
                  key: "createdDate",
                  header: "Created Date",
                  align: "left",
                  render: (student: Student) => (
                    <span className="whitespace-nowrap">
                      {formatDate(student.createdDate)}
                    </span>
                  ),
                },
                { key: "placeOfBirth", header: "Place of Birth", align: "left" },
                { key: "gender", header: "Gender", align: "left" },
                { key: "countryCode", header: "Country Code", align: "left" },
                { key: "contactNo", header: "Contact No", align: "left" },
              ]}
              actions={[
                {
                  variant: "edit",
                  onClick: editStudent,
                  label: "Edit",
                },

              ]}
              showPagination={true}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              emptyMessage="No students found"

            />
          </div>
        </div>
      </div>
    </div>
  );
}
