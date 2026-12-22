
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="ExamGen AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Welcome to ExamGen AI Backend!"}

@app.get("/health")
def health():
    return {"status": "Backend is running"}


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


@app.post("/generate-paper")
def generate_paper(data: PaperRequest):
    return {
        "message": "Question paper request received!",
        "details": data.model_dump()
    }
