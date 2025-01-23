from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from fastapi.templating import Jinja2Templates
from prompt_response import curriculum_generation, explanation_generation, annotation_generation
import re

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this as necessary for security in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

templates = Jinja2Templates(directory="templates")  # Set up the directory for Jinja2 templates

html_code = ""
current_explanation = ""  # Global variable to store the latest explanation
covered_topics = []  # List to store the topics that have been covered
curriculums = {}  # Variable to store the generated curriculums

# Define a model for SVG and description data
class SVGData(BaseModel):
    svg: str

class TopicData(BaseModel):
    topic: str  # Model for receiving the topic sent from the frontend

class DescriptionData(BaseModel):
    description: str

# Route to receive SVG data
@app.post("/svg")
async def receive_svg(data: SVGData):
    global html_code
    try:
        html_code = data.svg

        if html_code:
            print(f"Received SVG data: {html_code[:100]}...")
            return JSONResponse(content={"message": "SVG received successfully", "svg_length": len(html_code)}, status_code=200)
        else:
            raise HTTPException(status_code=400, detail="No SVG data found in the request")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing request: {str(e)}")



# Route to handle topic explanation request
@app.post("/explanation")
async def get_topic_explanation(data: TopicData):
    global html_code  # Access the globally stored SVG
    global covered_topics  # Access the list of covered topics
    global curriculums
    try:
        # Generate explanation based on the topic (Here we just return a dummy explanation)
        selected_topic = data.topic
        covered_topics.append(selected_topic)  # Add the topic to the list of covered topics

        # Replace html_code and curriculums in the explanation prompt
        with open('explanation_generation_prompt.txt', 'r') as file:
            explanation_prompt = file.read()
            explanation_prompt = explanation_prompt.replace("{html_code}", html_code).replace("{curriculum}", str(curriculums)).replace("{selected_topic}", str(selected_topic))
            explanation = explanation_generation(explanation_prompt)

        clean_text = re.sub(r'<.*?>', '', explanation)

        # Replace html_code and curriculums in the explanation prompt
        with open('annotation_generation_prompt.txt', 'r') as file:
            annotation_prompt = file.read()
            annotation_prompt = (annotation_prompt
                        .replace("{html_code}", html_code)
                        .replace("{curriculum}", str(curriculums))
                        .replace("{selected_topic}", str(selected_topic))
                        .replace("{explanation}", clean_text))
            
        annotated_html_code = annotation_generation(annotation_prompt, html_code)


        # Return both the explanation and the SVG to the frontend
        return JSONResponse(content={
            "explanation": explanation,
            "svg": annotated_html_code  # Include the annotated SVG data in the response
        }, status_code=200)
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing the request: {str(e)}")


# Route to render the index.html template with curriculum and explanation
@app.get("/")
async def home(request: Request):
    global html_code
    global curriculums
    try:
        # Replace html_code in the curriculum prompt
        with open('curriculum_generation_prompt.txt', 'r') as file:
            curriculum_prompt = file.read()
            curriculum_prompt = curriculum_prompt.replace("{html_code}", html_code)
            curriculums = curriculum_generation(curriculum_prompt)

        # Replace html_code and curriculums in the explanation prompt
        with open('summary_generation_prompt.txt', 'r') as file:
            explanation_prompt = file.read()
            explanation_prompt = explanation_prompt.replace("{html_code}", html_code).replace("{curriculum}", str(curriculums))
            explanation = explanation_generation(explanation_prompt)

        # Pass data to the template
        return templates.TemplateResponse("index.html", {
            "request": request,
            "svg": html_code,
            "curriculums": curriculums,
            "explanation": explanation
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error rendering the page: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5006, reload=True)
