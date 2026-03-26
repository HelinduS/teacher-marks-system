import { useEffect, useState } from "react";

export default function Marks({ token, onLogout }) {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [subject, setSubject] = useState("");
  const [marks, setMarks] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setError("");

    fetch("http://localhost:5001/students")
      .then((res) => res.json())
      .then(setStudents)
      .catch(() => setError("Unable to load students."));

    fetch("http://localhost:5001/subjects")
      .then((res) => res.json())
      .then(setSubjects)
      .catch(() => setError("Unable to load subjects."));
  }, []);

  // Fetch marks when subject changes
  useEffect(() => {
    setSuccess(""); 
    if (subject) {
      fetch(`http://localhost:5001/marks?subjectId=${subject}`, {
        headers: {
          Authorization: token
        }
      })
        .then((res) => res.json())
        .then((fetchedMarks) => {
          setMarks(fetchedMarks);
          setError("");
        })
        .catch(() => setError("Unable to load marks for this subject."));
    } else {
      // Clear marks when no subject is selected
      setMarks({});
    }
  }, [subject, token]);

  const handleChange = (id, value) => {
    setMarks({ ...marks, [id]: value });
  };

  const submit = async () => {
    setError("");
    setSuccess("");

    if (!subject) {
      setError("Please select a subject.");
      return;
    }

    const payload = {
      subjectId: subject,
      marks: Object.keys(marks).map((id) => ({
        studentId: id,
        score: marks[id]
      }))
    };

    setLoading(true);

    try {
      const res = await fetch("http://localhost:5001/marks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Unable to save marks.");
        return;
      }

      setSuccess("Marks saved successfully.");
    } catch {
      setError("Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const allFilled =
    students.length > 0 && students.every((s) => marks[s.id] !== undefined && marks[s.id] !== "");

  return (
    <div className="min-h-screen px-4 py-8">
      <div className="mx-auto w-full max-w-4xl rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-2xl">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Teacher Dashboard</p>
            <h2 className="text-2xl font-bold text-slate-900">Enter Student Marks</h2>
          </div>

          <button
            onClick={onLogout}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Logout
          </button>
        </div>

        <div className="grid gap-4 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <div className="w-full rounded-lg bg-white px-3 py-2 text-sm text-slate-600">
              {allFilled ? "All students have marks entered." : "Enter marks for each student."}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Student
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Score
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-sm font-medium text-slate-800">{s.name}</td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={marks[s.id] ?? ""}
                      onChange={(e) => handleChange(s.id, e.target.value)}
                      placeholder="0 - 100"
                      className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6">
          <button
            onClick={submit}
            disabled={loading}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Saving..." : "Submit Marks"}
          </button>
        </div>
      </div>
    </div>
  );
}
