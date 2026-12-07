import { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function CreateExam() {
  const examLevels = ["A1", "A2", "B1", "B2", "C1", "C2"];

  const [examData, setExamData] = useState({
    level: "",
    examDate: null,
    day: "",
    writtenTime: "",
    speakingTime: "",
    location: "",
    intakeFull: "",
    intakeSpeaking: "",
  });

  const handleDateChange = (date) => {
    setExamData({
      ...examData,
      examDate: date,
      day: date ? date.toLocaleDateString("en-US", { weekday: "long" }) : "",
    });
  };

  const handleChange = (e) => {
    setExamData({ ...examData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Exam Created:", examData);
    alert("Exam created (static) — Check console!");
  };

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-red-50 to-white">
      <h1 className="text-4xl font-bold text-center text-[#A81411] mb-10">
        Create Exam Calendar
      </h1>

      <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-xl border border-red-200">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Exam Level */}
          <div>
            <label className="block mb-2 font-semibold">Exam Level</label>
            <select
              name="level"
              className="w-full border p-3 rounded-xl"
              onChange={handleChange}
            >
              <option value="">Select Level</option>
              {examLevels.map((lvl) => (
                <option key={lvl} value={lvl}>{lvl}</option>
              ))}
            </select>
          </div>

          {/* Exam Date */}
          <div>
            <label className="block mb-2 font-semibold">Exam Date</label>
            <DatePicker
              selected={examData.examDate}
              onChange={handleDateChange}
              dateFormat="dd/MM/yyyy"
              className="w-full p-3 border rounded-xl"
              placeholderText="Select Exam Date"
            />
          </div>

          {/* Day (Auto) */}
          <div>
            <label className="block mb-2 font-semibold">Day (Auto)</label>
            <input
              type="text"
              value={examData.day}
              readOnly
              className="w-full border p-3 rounded-xl bg-gray-100"
            />
          </div>

          {/* Written Time */}
          <div>
            <label className="block mb-2 font-semibold">Written Exam Time</label>
            <input
              type="time"
              name="writtenTime"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />
          </div>

          {/* Speaking Time */}
          <div>
            <label className="block mb-2 font-semibold">Speaking Exam Time</label>
            <input
              type="time"
              name="speakingTime"
              onChange={handleChange}
              className="w-full border p-3 rounded-xl"
            />
          </div>

          {/* Location */}
          <div>
            <label className="block mb-2 font-semibold">Exam Location</label>
            <input
              type="text"
              name="location"
              onChange={handleChange}
              placeholder="Enter location"
              className="w-full border p-3 rounded-xl"
            />
          </div>

          {/* Intake */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-semibold">Total Intake</label>
              <input
                type="number"
                name="intakeFull"
                onChange={handleChange}
                className="w-full border p-3 rounded-xl"
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold">Speaking Intake</label>
              <input
                type="number"
                name="intakeSpeaking"
                onChange={handleChange}
                className="w-full border p-3 rounded-xl"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#A81411] text-white py-3 rounded-xl font-semibold shadow hover:bg-[#7E0F0D] transition"
          >
            Create Exam
          </button>
        </form>
      </div>
    </div>
  );
}
