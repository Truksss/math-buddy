from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict

from models import (
    Question,
    HintRequest,
    HintResponse,
    AdaptiveRequest,
    AdaptiveResponse,
    SolutionRequest,
    SolutionResponse,
)
from question_agent import generate_question
from hint_agent import generate_hint
from difficulty_agent import compute_difficulty
from solution_agent import solution_steps

app = FastAPI(title="Algebritz Backend", version="0.1.0")

# Allow Next.js dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/question", response_model=Question)
async def get_question(difficulty: str | None = None) -> Question:
    # normalize values
    difficulty_normalized = (difficulty or "normal").lower()
    if difficulty_normalized not in {"easy", "normal", "hard"}:
        difficulty_normalized = "normal"
    return generate_question(difficulty=difficulty_normalized)


@app.post("/api/hint", response_model=HintResponse)
async def post_hint(req: HintRequest) -> HintResponse:
    return generate_hint(req.question)


@app.post("/api/question/adaptive", response_model=AdaptiveResponse)
async def post_question_adaptive(req: AdaptiveRequest) -> AdaptiveResponse:
    difficulty = compute_difficulty(req.history)
    q = generate_question(difficulty=difficulty)
    return AdaptiveResponse(question=q)


@app.post("/api/solution", response_model=SolutionResponse)
async def post_solution(req: SolutionRequest) -> SolutionResponse:
    steps = solution_steps(req.question)
    return SolutionResponse(steps=steps)

def dev():
    import uvicorn
    uvicorn.run("main:app", reload=True, port=8000)