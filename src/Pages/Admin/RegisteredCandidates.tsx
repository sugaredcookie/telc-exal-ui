import { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function RegisteredCandidates() {
  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

  const mockCandidates = [
    {
      id: 1,
      name: "Rohit Sharma",
      email: "rohit@gmail.com",
      phone: "9998887771",
      level: "A1",
      examDate: "2025-01-15",
    },
    {
      id: 2,
      name: "Priya Patel",
      email: "priya@gmail.com",
      phone: "9998885552",
      level: "B1",
      examDate: "2025-01-20",
    },
  ];

  const [candidates, setCandidates] = useState(mockCandidates);
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedDate, setSelectedDate] = useState(null);
  const [search, setSearch] = useState("");
  const [editingCandidate, setEditingCandidate] = useState(null);

  const handleEditChange = (e) => {
    setEditingCandidate({
      ...editingCandidate,
      [e.target.name]: e.target.value,
    });
  };

  const saveUpdate = () => {
    setCandidates(
      candidates.map((c) =>
        c.id === editingCandidate.id ? editingCandidate : c
      )
    );
    setEditingCandidate(null);
  };

  const filtered = candidates.filter((c) => {
    return (
      (!selectedLevel || c.level === selectedLevel) &&
      (!selectedDate ||
        c.examDate === selectedDate.toISOString().split("T")[0]) &&
      (!search ||
        c.name.toLowerCase().includes(search.toLowerCase()))
    );
  });

  return (
    <div className="min-h-screen p-10 bg-gradient-to-b from-red-50 to-white">
      <h1 className="text-4xl font-bold text-center text-[#A81411] mb-10">
        Registered Candidates (Static)
      </h1>

      <div className="max-w-6xl mx-auto bg-white p-8 shadow-xl rounded-2xl border border-red-200 space-y-6">

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <select
            className="border p-3 rounded-xl"
            onChange={(e) => setSelectedLevel(e.target.value)}
          >
            <option value="">All Levels</option>
            {levels.map((lvl) => (
              <option key={lvl}>{lvl}</option>
            ))}
          </select>

          <DatePicker
            selected={selectedDate}
            onChange={setSelectedDate}
            dateFormat="yyyy-MM-dd"
            className="border p-3 rounded-xl"
            placeholderText="Filter by date"
          />

          <input
            type="text"
            placeholder="Search by name"
            className="border p-3 rounded-xl"
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Candidates Table */}
        <table className="w-full text-left mt-6 border shadow rounded-2xl overflow-hidden">
          <thead className="bg-[#A81411] text-white">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Level</th>
              <th className="p-3">Exam Date</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((cand) => (
              <tr key={cand.id} className="border-b hover:bg-gray-50">
                <td className="p-3">{cand.name}</td>
                <td className="p-3">{cand.email}</td>
                <td className="p-3">{cand.phone}</td>
                <td className="p-3">{cand.level}</td>
                <td className="p-3">{cand.examDate}</td>

                <td className="p-3 text-center">
                  <button
                    className="px-4 py-1 bg-blue-600 text-white rounded-lg"
                    onClick={() => setEditingCandidate(cand)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Edit Modal */}
        {editingCandidate && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
            <div className="bg-white p-8 rounded-xl shadow-xl w-[450px] space-y-4">
              <h2 className="text-xl font-bold">Edit Candidate</h2>

              <input
                name="name"
                value={editingCandidate.name}
                onChange={handleEditChange}
                className="w-full border p-3 rounded-xl"
              />

              <input
                name="email"
                value={editingCandidate.email}
                onChange={handleEditChange}
                className="w-full border p-3 rounded-xl"
              />

              <input
                name="phone"
                value={editingCandidate.phone}
                onChange={handleEditChange}
                className="w-full border p-3 rounded-xl"
              />

              <select
                name="level"
                value={editingCandidate.level}
                onChange={handleEditChange}
                className="w-full border p-3 rounded-xl"
              >
                {levels.map((lvl) => (
                  <option key={lvl}>{lvl}</option>
                ))}
              </select>

              <input
                type="date"
                name="examDate"
                value={editingCandidate.examDate}
                onChange={handleEditChange}
                className="w-full border p-3 rounded-xl"
              />

              <div className="flex justify-between mt-4">
                <button
                  className="bg-gray-500 text-white px-5 py-2 rounded"
                  onClick={() => setEditingCandidate(null)}
                >
                  Cancel
                </button>

                <button
                  className="bg-green-600 text-white px-5 py-2 rounded"
                  onClick={saveUpdate}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
