from pydantic import BaseModel

from fastapi import FastAPI
from svg import process_svg

app = FastAPI()


class GraphRequest(BaseModel):
    type: str
    data: str


@app.get("/")
def root():
    return "connected"


@app.post("/api/analyze-graph")
def analyze_graph(request: GraphRequest):

    if request.type == "svg":
        return process_svg(request.data)

    return {"error": "Invalid data type or missing content"}, 400
