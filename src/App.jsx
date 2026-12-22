
import './App.css';
import { useState } from 'react';
import {
  LayoutDashboard,
  FilePlus,
  Library,
  History,
  Settings
} from 'lucide-react';

function App() {
  const [subject, setSubject] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [college, setCollege] = useState('');
  const [marks, setMarks] = useState('70');
  const [difficulty, setDifficulty] = useState('Medium');
  const [examName, setExamName] = useState('Mid-Term Examination');

  const [unit1, setUnit1] = useState('');
  const [unit2, setUnit2] = useState('');
  const [unit3, setUnit3] = useState('');
  const [unit4, setUnit4] = useState('');
  const [unit5, setUnit5] = useState('');

  const [submitted, setSubmitted] = useState(false);
  const [backendData, setBackendData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!subject || !subjectCode || !college) {
      alert("Please fill in all required details!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/generate-paper",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            subject,
            subject_code: subjectCode,
            college,
            marks: Number(marks),
            difficulty,
            exam_name: examName,
            unit1,
            unit2,
            unit3,
            unit4,
            unit5
          })
        }
      );

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const result = await response.json();

      setBackendData(result.details);
      setSubmitted(true);

      console.log("Backend response:", result);
      alert(result.message);

    } catch (error) {
      console.error(error);
      alert("Could not connect to the backend. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="logo">
          ExamGen <span>AI</span>
        </div>

        <a className="nav-item active">
          <LayoutDashboard size={18} /> Dashboard
        </a>

        <a className="nav-item">
          <FilePlus size={18} /> Generate Paper
        </a>

        <a className="nav-item">
          <Library size={18} /> Question Bank
        </a>

        <a className="nav-item">
          <History size={18} /> Paper History
        </a>

        <a className="nav-item">
          <Settings size={18} /> Settings
        </a>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="topbar">

          <div>
            <h1>Dashboard</h1>

            <p className="subtitle">
              Welcome to your AI Question Paper Generator
            </p>
          </div>

          <button className="primary-btn">
            + Create Paper
          </button>

        </header>

        {/* Welcome */}
        <section className="welcome">

          <h2>Welcome to ExamGen AI!</h2>

          <p>
            Create balanced, accurate and customised
            question papers using Artificial Intelligence.
          </p>

        </section>

        {/* Statistics */}
        <section className="stats">

          <div className="stat-card">
            <h3>Total Papers</h3>
            <p>{submitted ? 1 : 0}</p>
          </div>

          <div className="stat-card">
            <h3>Questions Generated</h3>
            <p>0</p>
          </div>

          <div className="stat-card">
            <h3>Saved Templates</h3>
            <p>0</p>
          </div>

        </section>

        {/* Backend Response on Dashboard */}
        {submitted && backendData && (
          <section className="welcome">

            <h2>Paper Details Received!</h2>

            <p>Subject: {backendData.subject}</p>
            <p>Subject Code: {backendData.subject_code}</p>
            <p>College: {backendData.college}</p>
            <p>Total Marks: {backendData.marks}</p>
            <p>Difficulty: {backendData.difficulty}</p>
            <p>Exam Name: {backendData.exam_name}</p>

            <h3>Syllabus Details</h3>

            <p>Unit 1: {backendData.unit1}</p>
            <p>Unit 2: {backendData.unit2}</p>
            <p>Unit 3: {backendData.unit3}</p>
            <p>Unit 4: {backendData.unit4}</p>
            <p>Unit 5: {backendData.unit5}</p>

          </section>
        )}

        {/* Quick Actions */}
        <section className="quick-actions">

          <h2>Quick Actions</h2>

          <div className="action-grid">

            <div className="action-card">
              <FilePlus size={28} />
              <h3>Generate Paper</h3>
              <p>Create a new question paper using AI.</p>
            </div>

            <div className="action-card">
              <Library size={28} />
              <h3>Question Bank</h3>
              <p>Manage and review generated questions.</p>
            </div>

            <div className="action-card">
              <History size={28} />
              <h3>Paper History</h3>
              <p>View your previously created papers.</p>
            </div>

          </div>

        </section>

        {/* Generate Paper Form */}
        <section className="generate-section">

          <h2>Generate a Question Paper</h2>

          <p className="subtitle">
            Enter your subject details to create a customised paper.
          </p>

          <div className="form-card">

            <label>Subject Name</label>
            <input
              type="text"
              placeholder="e.g. Digital Logic Design"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <label>Subject Code</label>
            <input
              type="text"
              placeholder="e.g. CSE101"
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
            />

            <label>College Name</label>
            <input
              type="text"
              placeholder="Enter college name"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
            />

            <label>Total Marks</label>
            <select
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
            >
              <option value="50">50 Marks</option>
              <option value="70">70 Marks</option>
              <option value="100">100 Marks</option>
            </select>

            <label>Difficulty Level</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="Mixed">Mixed Difficulty</option>
            </select>

            <label>Examination Name</label>
            <select
              value={examName}
              onChange={(e) => setExamName(e.target.value)}
            >
              <option value="Mid-Term Examination">
                Mid-Term Examination
              </option>
              <option value="Semester Examination">
                Semester Examination
              </option>
              <option value="Model Examination">
                Model Examination
              </option>
              <option value="Internal Assessment">
                Internal Assessment
              </option>
            </select>

          </div>

        </section>

        {/* Syllabus */}
        <section className="syllabus-section">

          <h2>Unit-wise Syllabus</h2>

          <p className="subtitle">
            Enter the topics covered in each unit.
          </p>

          <div className="form-card">

            <label>Unit 1</label>
            <textarea
              placeholder="Enter Unit 1 topics..."
              value={unit1}
              onChange={(e) => setUnit1(e.target.value)}
            />

            <label>Unit 2</label>
            <textarea
              placeholder="Enter Unit 2 topics..."
              value={unit2}
              onChange={(e) => setUnit2(e.target.value)}
            />

            <label>Unit 3</label>
            <textarea
              placeholder="Enter Unit 3 topics..."
              value={unit3}
              onChange={(e) => setUnit3(e.target.value)}
            />

            <label>Unit 4</label>
            <textarea
              placeholder="Enter Unit 4 topics..."
              value={unit4}
              onChange={(e) => setUnit4(e.target.value)}
            />

            <label>Unit 5</label>
            <textarea
              placeholder="Enter Unit 5 topics..."
              value={unit5}
              onChange={(e) => setUnit5(e.target.value)}
            />

            <button
              className="primary-btn"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Sending..." : "Generate Question Paper"}
            </button>

          </div>

        </section>

        {/* Paper Preview */}
        {submitted && (
          <section className="paper-preview">

            <h2>Question Paper Preview</h2>

            <div className="paper-header">

              <h2>{college}</h2>
              <h3>{subject}</h3>

              <p>Subject Code: {subjectCode}</p>
              <p>Maximum Marks: {marks}</p>
              <p>Examination: {examName}</p>
              <p>Difficulty: {difficulty}</p>

            </div>

            <hr />

            <h3>Instructions</h3>
            <p>1. Answer all questions as instructed.</p>
            <p>2. Write answers clearly.</p>
            <p>3. All questions carry marks as mentioned.</p>

            <h3>Section A</h3>
            <p>Short Answer Questions</p>

            <h3>Section B</h3>
            <p>Descriptive Questions</p>

            <h3>Section C</h3>
            <p>Long Answer Questions</p>

          </section>
        )}

      </main>

    </div>
  );
}

export default App;
