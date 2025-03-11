import os
import json
from typing import Any
from pydantic import BaseModel
from fastapi import FastAPI, HTTPException
from dotenv import load_dotenv
from communicate_gpt import fetch_curriculum  # Import fetch_curriculum instead of get_response
from openai import OpenAI

# Load environment variables
load_dotenv()

# Get the OpenAI API key
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise HTTPException(status_code=500, detail="OPENAI_API_KEY environment variable not found")

# Initialize OpenAI client
client = OpenAI(api_key=api_key)

# Initialize FastAPI app
app = FastAPI()

# Model for incoming graph requests
class GraphRequest(BaseModel):
    type: str
    data: Any

# Model for SVG update requests
class SVGUpdateRequest(BaseModel):
    name: str  # Topic name
    description: str  # Topic description
    explanation: dict  # Explanation details

@app.get("/")
def root():
    return {"message": "connected"}

@app.post("/api/analyze-graph")
def analyze_graph(request: GraphRequest):
    """
    Handles incoming visualization data and generates a curriculum using OpenAI.
    """
    # Save incoming chart data
    try:
        with open("data.html", "w") as file:
            file.write(request.data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error writing to file: {str(e)}")

    try:
        # Get the curriculum data with retries
        curriculum_data = fetch_curriculum()

        # Ensure curriculum_data is valid
        if not curriculum_data:
            raise ValueError("Failed to retrieve valid curriculum data after retries.")

        print(curriculum_data)  # Debugging output
        print(type(curriculum_data))  # Confirm type is a list

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating curriculum data: {str(e)}")

    # Return curriculum data and updated SVG
    return {
        "status": True,
        "updatedSvg": f"<div><div>this is the updated svg from the backend</div>{request.data}</div>",
        "curriculum": curriculum_data
    }

@app.post("/api/update-svg")
def update_svg(request: SVGUpdateRequest):
    """
    Fetches an updated SVG based on the selected topic's explanation.
    This API will be called when the user clicks on the "Explanation" button.
    """
    try:
        with open("data1.html", "r") as file:
            updated_svg  = file.read()
        # updated_svg = f"""
        # <div>
        #     <h3>Updated Visualization for: {request.name}</h3>
        #     <p><strong>Description:</strong> {request.description}</p>
        #     <p><strong>Explanation:</strong> {request.explanation['title']}</p>
        #     <p>{request.explanation['content']}</p>
        # </div>
        # """
        print(updated_svg)  # Debugging output
        return {"status": True, "updatedSvg": updated_svg}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating SVG: {str(e)}")
