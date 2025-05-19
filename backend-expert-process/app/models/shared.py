from pydantic import BaseModel


class Explanation(BaseModel):
    title: str
    content: str


class Topic(BaseModel):
    name: str
    description: str
    explanation: Explanation
