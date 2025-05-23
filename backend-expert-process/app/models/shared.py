from pydantic import BaseModel


class Explanation(BaseModel):
    title: str
    content: str


class Topic(BaseModel):
    index: int
    name: str
    description: str
    explanation: Explanation
