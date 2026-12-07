import React, { useEffect, useState } from "react";
import apiClient from "../services/api/axios";
import { API_ENDPOINTS } from "../store/apiEndpoints";
import toast from "react-hot-toast";

const MAX_DESCRIPTION_LENGTH = 255;

const ContactQuery: React.FC = () => {
  const [formData, setFormData] = useState({
    studentName: "",
    emailID: "",
    mobileNo: "",
    description: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    if (name === "description" && value.length > MAX_DESCRIPTION_LENGTH) {
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Prefill student data
  useEffect(() => {
    const userid = localStorage.getItem("user");
    if (!userid) return;

    const fetchStudentData = async () => {
      try {
        const response = await apiClient.get(`${API_ENDPOINTS.getStudentById}/${userid}`);
        const studentData = response?.data?.data ?? response?.data;

        if (!studentData) return;

        const fullName = `${studentData.firstName ?? ""} ${studentData.surname ?? ""}`.trim();

        setFormData((prev) => ({
          ...prev,
          studentName: fullName || prev.studentName,
          emailID: studentData.emailId || prev.emailID,
          mobileNo: studentData.contactNo || prev.mobileNo,
        }));
      } catch (err: any) {
        console.error("Error pre-filling contact query data:", err);
        const msg = err?.response?.data?.message;
        if (msg !== "Student not found.") {
          if (msg) toast.error(msg);
        }
      }
    };

    fetchStudentData();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSuccess(null);
    setError(null);

    if (!formData.studentName || !formData.emailID || !formData.mobileNo || !formData.description) {
      setError("Please fill out all fields before submitting.");
      return;
    }

    if (formData.description.length > MAX_DESCRIPTION_LENGTH) {
      setError("Description cannot exceed 255 characters.");
      return;
    }

    try {
      setIsSubmitting(true);
      await apiClient.post(API_ENDPOINTS.submitQuery, formData);
      setSuccess("Your query has been submitted. We will get back to you soon.");
      setFormData({
        studentName: "",
        emailID: "",
        mobileNo: "",
        description: "",
      });
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? "Failed to submit query. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full flex justify-center py-12 px-4">
      <div className="max-w-7xl w-full grid grid-cols-12 gap-6">


        {/* ---------------------- FORM RIGHT (8 cols) ---------------------- */}
        <div className="col-span-12 md:col-span-8">
          <div className="bg-white p-6 rounded-xl shadow-xl border border-gray-200 hover:shadow-2xl">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">Submit Your Query</h2>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Student Name</label>
                <input
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleChange}
                  type="text"
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#0A3D62] outline-none"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Email ID</label>
                <input
                  name="emailID"
                  value={formData.emailID}
                  onChange={handleChange}
                  type="email"
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#0A3D62] outline-none"
                  placeholder="Enter your email"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Mobile Number</label>
                <input
                  name="mobileNo"
                  value={formData.mobileNo}
                  onChange={handleChange}
                  type="text"
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#0A3D62] outline-none"
                  placeholder="Enter your mobile number"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  maxLength={MAX_DESCRIPTION_LENGTH}
                  className="w-full p-2 border rounded-lg"
                  placeholder="Write your query..."
                  required
                />
                <div className="text-right text-xs text-gray-500 mt-1">
                  {formData.description.length} / {MAX_DESCRIPTION_LENGTH}
                </div>
              </div>


              {(success || error) && (
                <div className={`text-sm font-semibold ${success ? "text-green-700" : "text-red-600"}`}>
                  {success || error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#A81411] text-white py-2 rounded-lg shadow hover:bg-[#8F110F] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : "Submit"}
              </button>
            </form>
          </div>
        </div>
        {/* ---------------------- CONTACT DETAILS LEFT (4 cols) ---------------------- */}
        <div className="col-span-12 md:col-span-4">
          <div className="
                    bg-white p-6 rounded-xl shadow border border-gray-200 
                    hover:shadow-lg mt-10 max-w-2xl mx-auto
                "
                >
                    <h1 className="text-2xl font-bold mb-6 text-gray-800 text-center">
                        Contact Details
                    </h1>

                    {/* ULTRA COMPACT SINGLE COLUMN */}
                    <div className="text-gray-700 text-[16px] leading-relaxed space-y-4">

                        {/* ADDRESS */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Address</h2>

                            <div className="space-y-[2px] ">
                                <p>Room No. 8, Ground Floor, Ranade Bhavan</p>
                                <p>Department of German, University of Mumbai</p>
                                <p>Santacruz (East), Mumbai 400 098</p>
                            </div>
                        </div>

                        {/* EMAIL */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Email ID</h2>
                            <p>
                                <a href="mailto:telc@mu.ac.in" className="text-blue-600 underline">
                                    telc@mu.ac.in
                                </a>
                            </p>
                        </div>

                        {/* CONTACT */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Contact</h2>
                            <p>Phone: +91 8928605977</p>
                        </div>

                        {/* TIMINGS */}
                        <div className="text-justify">
                            <h2 className="text-lg font-semibold text-[#0A3D62] mb-1">Timings</h2>

                            <p>
                                10.30 a.m. to 6.00 p.m.
                                <br />
                                <span className="font-semibold">(Lunch: 1.00 p.m. to 1.30 p.m.)</span>
                            </p>

                            <p className="mt-[2px]">
                                Closed on 2<sup>nd</sup> & 4<sup>th</sup> Saturdays, Sundays & holidays.
                            </p>
                        </div>

                    </div>
                </div>
        </div>
      </div>
    </div>
  );
};

export default ContactQuery;
