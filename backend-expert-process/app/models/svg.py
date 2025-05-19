from pydantic import BaseModel

from app.models.shared import Topic


class SvgRequest(BaseModel):
    svg: str
    topic: Topic


class SvgResponse(BaseModel):
    svg: str
