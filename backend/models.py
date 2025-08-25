from pydantic import BaseModel, Field
from typing import List, Optional


class Question(BaseModel):
    coefficient: int  # a in ax + b = c
    offset: int       # b in ax + b = c
    right_side: int   # c in ax + b = c
    solution: int
    text: str
    difficulty: str = Field(default="normal")
    form: Optional[str] = Field(default=None, description="linear|fraction|factorial")


class HintRequest(BaseModel):
    question: Question


class HintResponse(BaseModel):
    hint: str


class HistoryItem(BaseModel):
    question: Question
    correct: bool
    time_ms: int


class AdaptiveRequest(BaseModel):
    history: List[HistoryItem]


class AdaptiveResponse(BaseModel):
    question: Question


class SolutionRequest(BaseModel):
    question: Question


class SolutionResponse(BaseModel):
    steps: List[str]
