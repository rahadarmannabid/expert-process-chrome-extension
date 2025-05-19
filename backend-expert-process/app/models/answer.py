from pydantic import BaseModel

from app.models.shared import Topic


class AnswerRequest(BaseModel):
    question: str
    topic: Topic


class AnswerResponse(BaseModel):
    question: str
    answer: str
