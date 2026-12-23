
import sqlite3

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


app = FastAPI(title="ExamGen AI Backend")


# Database connection
def get_db_connection():
    conn = sqlite3.connect("examgen.db")
    conn.row_factory = sqlite3.Row
    return conn


# Create database tables
def create_table():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS papers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            subject TEXT,
            subject_code TEXT,
            college TEXT,
            marks INTEGER,
            difficulty TEXT,
            exam_name TEXT,
            unit1 TEXT,
            unit2 TEXT,
            unit3 TEXT,
            unit4 TEXT,
            unit5 TEXT
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS questions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            subject TEXT NOT NULL,
            question TEXT NOT NULL,
            difficulty TEXT,
            unit TEXT
        )
    """)

    conn.commit()
    conn.close()


create_table()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://exam-gen-ai-eta.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Home route
@app.get("/")
def home():
    return {"message": "Welcome to ExamGen AI Backend!"}


# Health check
@app.get("/health")
def health():
    return {"status": "Backend is running"}


# Paper request model
class PaperRequest(BaseModel):
    subject: str
    subject_code: str
    college: str
    marks: int
    difficulty: str
    exam_name: str
    unit1: str
    unit2: str
    unit3: str
    unit4: str
    unit5: str


# Question request model
class QuestionRequest(BaseModel):
    subject: str
    question: str
    difficulty: str
    unit: str


# Save paper details
@app.post("/generate-paper")
def generate_paper(data: PaperRequest):
    conn = get_db_connection()

    cursor = conn.execute("""
        INSERT INTO papers (
            subject,
            subject_code,
            college,
            marks,
            difficulty,
            exam_name,
            unit1,
            unit2,
            unit3,
            unit4,
            unit5
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.subject,
        data.subject_code,
        data.college,
        data.marks,
        data.difficulty,
        data.exam_name,
        data.unit1,
        data.unit2,
        data.unit3,
        data.unit4,
        data.unit5
    ))

    paper_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return {
        "message": "Question paper request received!",
        "paper_id": paper_id,
        "details": data.model_dump()
    }


# Get all saved papers
@app.get("/papers")
def get_papers():
    conn = get_db_connection()

    papers = conn.execute("""
        SELECT * FROM papers
        ORDER BY id DESC
    """).fetchall()

    conn.close()

    return {
        "total_papers": len(papers),
        "papers": [dict(paper) for paper in papers]
    }


# Add question to Question Bank
@app.post("/questions")
def add_question(data: QuestionRequest):
    conn = get_db_connection()

    cursor = conn.execute("""
        INSERT INTO questions (
            subject,
            question,
            difficulty,
            unit
        )
        VALUES (?, ?, ?, ?)
    """, (
        data.subject,
        data.question,
        data.difficulty,
        data.unit
    ))

    question_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return {
        "message": "Question added successfully!",
        "question_id": question_id
    }


# Get all questions
@app.get("/questions")
def get_questions():
    conn = get_db_connection()

    questions = conn.execute("""
        SELECT * FROM questions
        ORDER BY id DESC
    """).fetchall()

    conn.close()

    return {
        "total_questions": len(questions),
        "questions": [dict(question) for question in questions]
    }


# Update an existing question
@app.put("/questions/{question_id}")
def update_question(question_id: int, data: QuestionRequest):
    conn = get_db_connection()

    cursor = conn.execute("""
        UPDATE questions
        SET subject = ?,
            question = ?,
            difficulty = ?,
            unit = ?
        WHERE id = ?
    """, (
        data.subject,
        data.question,
        data.difficulty,
        data.unit,
        question_id
    ))

    updated = cursor.rowcount

    conn.commit()
    conn.close()

    if updated == 0:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    return {
        "message": "Question updated successfully!"
    }


# Delete a question
@app.delete("/questions/{question_id}")
def delete_question(question_id: int):
    conn = get_db_connection()

    cursor = conn.execute("""
        DELETE FROM questions
        WHERE id = ?
    """, (question_id,))

    deleted = cursor.rowcount

    conn.commit()
    conn.close()

    if deleted == 0:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    return {
        "message": "Question deleted successfully!"
    }
