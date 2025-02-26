from typing import Any
from pydantic import BaseModel
from fastapi import FastAPI

app = FastAPI()

scaffolding = {
    "United States": "Washington D.C.",
    "France": "Paris",
    "Germany": "Berlin",
    "Japan": "Tokyo",
}

explanations = "This function utilizes recursion to break a problem into smaller, manageable subproblems, which is a common strategy in algorithm design."


class GraphRequest(BaseModel):
    type: str
    data: Any


@app.get("/")
def root():
    return "connected"


@app.post("/api/analyze-graph")
def analyze_graph(request: GraphRequest):
    # with open("data.html", "w") as file:
    #     file.write(request.data)

    if request.type == "test":

        # Replace request.data with the actual processed svg
        return {
            "updatedSvg": f"<div><div>this is the updated svg from the backend</div>{request.data}</div>",
            "explanations": explanations,
            "scaffolding": scaffolding,
        }

    return {"error": "Invalid data type or missing content"}, 400
