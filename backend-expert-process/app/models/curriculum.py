from pydantic import BaseModel

from app.models.shared import Topic


class CurriculumRequest(BaseModel):
    svg: str


class CurriculumResponse(BaseModel):
    curriculum: list[Topic]
