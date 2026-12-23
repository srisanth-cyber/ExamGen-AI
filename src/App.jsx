
import './App.css';
import { useState } from 'react';
import jsPDF from 'jspdf';
import {
  LayoutDashboard,
  FilePlus,
  Library,
  History,
  Settings,
  Download,
  Trash2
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

  const [activePage, setActivePage] = useState('Dashboard');
  const [papers, setPapers] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Question Bank states
  const [questions, setQuestions] = useState([]);
  const [questionSubject, setQuestionSubject] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [questionDifficulty, setQuestionDifficulty] = useState('Medium');
  const [questionUnit, setQuestionUnit] = useState('Unit 1');
  const [questionLoading, setQuestionLoading] = useState(false);
  const [savingQuestion, setSavingQuestion] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);

  // Load paper history
  const handleHistoryClick = async () => {
    setActivePage('Paper History');
    setHistoryLoading(true);

    try {
      const response = await fetch('https://examgen-ai-ascp.onrender.com/papers');

      if (!response.ok) {
        throw new Error('Failed to load papers');
      }

      const result = await response.json();
      setPapers(result.papers);
    } catch (error) {
      console.error(error);
      alert('Could not load paper history.');
    } finally {
      setHistoryLoading(false);
    }
  };

  // Load Question Bank
  const handleQuestionBankClick = async () => {
    setActivePage('Question Bank');
    setQuestionLoading(true);

    try {
      const response = await fetch('https://examgen-ai-ascp.onrender.com/papers');

      if (!response.ok) {
        throw new Error('Failed to load questions');
      }

    const result = await response.json();

setQuestions(
  Array.isArray(result.questions)
    ? result.questions
    : []
);
    } catch (error) {
      console.error(error);
      alert('Could not load Question Bank.');
    } finally {
      setQuestionLoading(false);
    }
  };

  // Add question
  const handleAddQuestion = async () => {
    if (!questionSubject.trim() || !questionText.trim()) {
      alert('Please enter the subject and question.');
      return;
    }

    setSavingQuestion(true);

    try {
     const response = await fetch('https://examgen-ai-ascp.onrender.com/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subject: questionSubject,
          question: questionText,
          difficulty: questionDifficulty,
          unit: questionUnit
        })
      });

      if (!response.ok) {
        throw new Error('Failed to add question');
      }

      const result = await response.json();

      alert(result.message);

      setQuestionText('');
      await handleQuestionBankClick();

    } catch (error) {
      console.error(error);
      alert('Could not add question.');
    } finally {
      setSavingQuestion(false);
    }
  };

  // Start editing a question
  const handleEditQuestion = (question) => {
    setEditingQuestionId(question.id);
    setQuestionSubject(question.subject);
    setQuestionText(question.question);
    setQuestionDifficulty(question.difficulty || 'Medium');
    setQuestionUnit(question.unit || 'Unit 1');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingQuestionId(null);
    setQuestionSubject('');
    setQuestionText('');
    setQuestionDifficulty('Medium');
    setQuestionUnit('Unit 1');
  };

  // Save edited question
  const handleUpdateQuestion = async () => {
    if (!questionSubject.trim() || !questionText.trim()) {
      alert('Please enter the subject and question.');
      return;
    }

    setSavingQuestion(true);

    try {
      const response = await fetch(
       `https://examgen-ai-ascp.onrender.com/questions/${editingQuestionId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            subject: questionSubject,
            question: questionText,
            difficulty: questionDifficulty,
            unit: questionUnit
          })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update question');
      }

      const result = await response.json();
      alert(result.message);

      handleCancelEdit();
      await handleQuestionBankClick();
    } catch (error) {
      console.error(error);
      alert('Could not update question.');
    } finally {
      setSavingQuestion(false);
    }
  };

  // Delete question
  const handleDeleteQuestion = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this question?'
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `https://examgen-ai-ascp.onrender.com/questions/${id}`,
        {
          method: 'DELETE'
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete question');
      }

      const result = await response.json();

      alert(result.message);

      setQuestions((previousQuestions) =>
        previousQuestions.filter((question) => question.id !== id)
      );

    } catch (error) {
      console.error(error);
      alert('Could not delete question.');
    }
  };

  // Generate PDF
  const downloadPDF = (paper) => {
    const doc = new jsPDF();

    let y = 20;

    const addText = (text, x = 20) => {
      const lines = doc.splitTextToSize(String(text || ''), 170);

      if (y + lines.length * 7 > 275) {
        doc.addPage();
        y = 20;
      }

      doc.text(lines, x, y);
      y += lines.length * 7 + 3;
    };

    doc.setFont('helvetica', 'bold');
    addText(paper.college, 20);

    doc.setFont('helvetica', 'normal');
    addText('QUESTION PAPER');
    addText(`Subject: ${paper.subject}`);
    addText(`Subject Code: ${paper.subject_code}`);
    addText(`Examination: ${paper.exam_name}`);
    addText(`Maximum Marks: ${paper.marks}`);
    addText(`Difficulty: ${paper.difficulty}`);

    y += 5;
    doc.line(20, y, 190, y);
    y += 10;

    doc.setFont('helvetica', 'bold');
    addText('UNIT-WISE SYLLABUS');

    doc.setFont('helvetica', 'normal');
    addText(`Unit 1: ${paper.unit1}`);
    addText(`Unit 2: ${paper.unit2}`);
    addText(`Unit 3: ${paper.unit3}`);
    addText(`Unit 4: ${paper.unit4}`);
    addText(`Unit 5: ${paper.unit5}`);

    y += 5;
    doc.line(20, y, 190, y);
    y += 10;

    doc.setFont('helvetica', 'bold');
    addText('QUESTION PAPER PREVIEW');

    doc.setFont('helvetica', 'normal');
    addText('Instructions:');
    addText('1. Answer all questions as instructed.');
    addText('2. Write answers clearly.');
    addText('3. All questions carry marks as mentioned.');

    addText('Section A - Short Answer Questions');
    addText('Questions will be added after question generation is implemented.');

    addText('Section B - Descriptive Questions');
    addText('Questions will be added after question generation is implemented.');

    addText('Section C - Long Answer Questions');
    addText('Questions will be added after question generation is implemented.');

    doc.save(`${paper.subject || 'Question'}_Paper.pdf`);
  };

  // Submit paper details
  const handleSubmit = async () => {
    if (!subject || !subjectCode || !college) {
      alert('Please fill in all required details!');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
         'https://examgen-ai-ascp.onrender.com/generate-paper',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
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
        throw new Error('Backend request failed');
      }

      const result = await response.json();

      setBackendData(result.details);
      setSubmitted(true);

      alert(result.message);

    } catch (error) {
      console.error(error);
      alert('Could not connect to the backend. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentPaper = backendData || {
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
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="logo">
          ExamGen <span>AI</span>
        </div>

        <a
          className={`nav-item ${activePage === 'Dashboard' ? 'active' : ''}`}
          onClick={() => setActivePage('Dashboard')}
        >
          <LayoutDashboard size={18} /> Dashboard
        </a>

        <a
          className={`nav-item ${activePage === 'Generate Paper' ? 'active' : ''}`}
          onClick={() => setActivePage('Generate Paper')}
        >
          <FilePlus size={18} /> Generate Paper
        </a>

        <a
          className={`nav-item ${activePage === 'Question Bank' ? 'active' : ''}`}
          onClick={handleQuestionBankClick}
        >
          <Library size={18} /> Question Bank
        </a>

        <a
          className={`nav-item ${activePage === 'Paper History' ? 'active' : ''}`}
          onClick={handleHistoryClick}
        >
          <History size={18} /> Paper History
        </a>

        <a
          className="nav-item"
          onClick={() => alert('Settings feature is coming soon!')}
        >
          <Settings size={18} /> Settings
        </a>

      </aside>

      <main className="main-content">

        {/* QUESTION BANK PAGE */}
        {activePage === 'Question Bank' ? (

          <section className="generate-section">

            <header className="topbar">
              <div>
                <h1>Question Bank</h1>
                <p className="subtitle">
                  Add and manage your saved questions.
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={handleQuestionBankClick}
                disabled={questionLoading}
              >
                {questionLoading ? 'Loading...' : 'Refresh'}
              </button>
            </header>

            <div className="form-card">
              <h2>{editingQuestionId ? 'Edit Question' : 'Add New Question'}</h2>

              <label>Subject</label>
              <input
                type="text"
                placeholder="e.g. Digital Logic Design"
                value={questionSubject}
                onChange={(e) => setQuestionSubject(e.target.value)}
              />

              <label>Question</label>
              <textarea
                placeholder="Enter your question here..."
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
              />

              <label>Difficulty</label>
              <select
                value={questionDifficulty}
                onChange={(e) => setQuestionDifficulty(e.target.value)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <label>Unit</label>
              <select
                value={questionUnit}
                onChange={(e) => setQuestionUnit(e.target.value)}
              >
                <option value="Unit 1">Unit 1</option>
                <option value="Unit 2">Unit 2</option>
                <option value="Unit 3">Unit 3</option>
                <option value="Unit 4">Unit 4</option>
                <option value="Unit 5">Unit 5</option>
              </select>

              <button
                className="primary-btn"
                onClick={editingQuestionId ? handleUpdateQuestion : handleAddQuestion}
                disabled={savingQuestion}
              >
                {savingQuestion
                  ? 'Saving...'
                  : editingQuestionId
                    ? 'Save Changes'
                    : '+ Add Question'}
              </button>

              {editingQuestionId && (
                <button
                  className="primary-btn"
                  onClick={handleCancelEdit}
                  disabled={savingQuestion}
                  style={{ marginLeft: '10px' }}
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="form-card">
             <h2>Saved Questions ({Array.isArray(questions) ? questions.length : 0})</h2>

              {questionLoading ? (
                <p>Loading questions...</p>
              ) : questions.length === 0 ? (
                <p>No questions saved yet. Add your first question above.</p>
              ) : (
                questions.map((question) => (
                  <div
                    key={question.id}
                    className="form-card"
                  >
                    <h3>{question.subject}</h3>

                    <p>{question.question}</p>

                    <p>
                      <strong>Difficulty:</strong> {question.difficulty}
                    </p>

                    <p>
                      <strong>Unit:</strong> {question.unit}
                    </p>

                    <button
                      className="primary-btn"
                      onClick={() => handleEditQuestion(question)}
                      style={{ marginRight: '10px' }}
                    >
                      Edit
                    </button>

                    <button
                      className="primary-btn"
                      onClick={() => handleDeleteQuestion(question.id)}
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </div>
                ))
              )}
            </div>

          </section>

        ) : activePage === 'Paper History' ? (

          <section className="generate-section">

            <header className="topbar">
              <div>
                <h1>Paper History</h1>
                <p className="subtitle">
                  Previously saved question papers
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={handleHistoryClick}
                disabled={historyLoading}
              >
                {historyLoading ? 'Loading...' : 'Refresh'}
              </button>
            </header>

            {historyLoading ? (
              <p>Loading papers...</p>
            ) : papers.length === 0 ? (
              <div className="form-card">
                <h3>No saved papers found</h3>
              </div>
            ) : (
              papers.map((paper) => (
                <div className="form-card" key={paper.id}>
                  <h3>{paper.subject}</h3>
                  <p>Paper ID: {paper.id}</p>
                  <p>Subject Code: {paper.subject_code}</p>
                  <p>College: {paper.college}</p>
                  <p>Exam: {paper.exam_name}</p>
                  <p>Marks: {paper.marks}</p>
                  <p>Difficulty: {paper.difficulty}</p>

                  <button
                    className="primary-btn"
                    onClick={() => downloadPDF(paper)}
                  >
                    <Download size={16} /> Download PDF
                  </button>
                </div>
              ))
            )}

          </section>

        ) : (

          <>

            <header className="topbar">
              <div>
                <h1>
                  {activePage === 'Generate Paper' ? 'Generate Paper' : 'Dashboard'}
                </h1>
                <p className="subtitle">
                  Welcome to your AI Question Paper Generator
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={() => setActivePage('Generate Paper')}
              >
                + Create Paper
              </button>
            </header>

            {activePage === 'Dashboard' && (
              <>
                <section className="welcome">
                  <h2>Welcome to ExamGen AI!</h2>
                  <p>
                    Create balanced, accurate and customised question papers.
                  </p>
                </section>

                <section className="stats">
                  <div className="stat-card">
                    <h3>Total Papers</h3>
                    <p>{papers.length || (submitted ? 1 : 0)}</p>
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

                <section className="quick-actions">
                  <h2>Quick Actions</h2>

                  <div className="action-grid">

                    <div
                      className="action-card"
                      onClick={() => setActivePage('Generate Paper')}
                    >
                      <FilePlus size={28} />
                      <h3>Generate Paper</h3>
                      <p>Create a new question paper.</p>
                    </div>

                    <div
                      className="action-card"
                      onClick={handleQuestionBankClick}
                    >
                      <Library size={28} />
                      <h3>Question Bank</h3>
                      <p>Manage questions.</p>
                    </div>

                    <div
                      className="action-card"
                      onClick={handleHistoryClick}
                    >
                      <History size={28} />
                      <h3>Paper History</h3>
                      <p>View previously created papers.</p>
                    </div>

                  </div>
                </section>
              </>
            )}

            {activePage === 'Generate Paper' && (
              <>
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
                      <option value="Mid-Term Examination">Mid-Term Examination</option>
                      <option value="Semester Examination">Semester Examination</option>
                      <option value="Model Examination">Model Examination</option>
                      <option value="Internal Assessment">Internal Assessment</option>
                    </select>

                  </div>
                </section>

                <section className="syllabus-section">
                  <h2>Unit-wise Syllabus</h2>
                  <p className="subtitle">
                    Enter the topics covered in each unit.
                  </p>

                  <div className="form-card">

                    {[
                      [unit1, setUnit1],
                      [unit2, setUnit2],
                      [unit3, setUnit3],
                      [unit4, setUnit4],
                      [unit5, setUnit5]
                    ].map(([value, setter], index) => (
                      <div key={index}>
                        <label>Unit {index + 1}</label>
                        <textarea
                          placeholder={`Enter Unit ${index + 1} topics...`}
                          value={value}
                          onChange={(e) => setter(e.target.value)}
                        />
                      </div>
                    ))}

                    <button
                      className="primary-btn"
                      onClick={handleSubmit}
                      disabled={loading}
                    >
                      {loading ? 'Sending...' : 'Generate Question Paper'}
                    </button>

                  </div>
                </section>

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

                    <button
                      className="primary-btn"
                      onClick={() => downloadPDF(currentPaper)}
                    >
                      <Download size={18} /> Download PDF
                    </button>
                  </section>
                )}
              </>
            )}

          </>
        )}

      </main>
    </div>
  );
}

export default App;
