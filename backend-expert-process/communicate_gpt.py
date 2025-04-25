import os
from openai import OpenAI
from dotenv import load_dotenv  # Import dotenv to load .env file
import json
import time
import re

# Load environment variables from the .env file
load_dotenv()

# Ensure the OpenAI API key is loaded correctly
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise Exception("OPENAI_API_KEY environment variable not found")

# Initialize OpenAI client with the API key from environment variables
client = OpenAI(api_key=api_key)


def get_response(prompt):
    # Send a chat request to OpenAI with the user's input
    chat_completion = client.chat.completions.create(
        messages=[{"role": "system", "content": prompt}],
        model="gpt-4o-mini",  # Ensure this is the correct model version
    )
    return chat_completion.choices[0].message.content


def fetch_curriculum(svgHTML, max_retries=2):
    """
    Function to fetch curriculum data with a maximum retry limit.
    Retries if JSON parsing fails or OpenAI response is invalid.
    """
    chart_data = svgHTML

    # Constructing the prompt_v1
    prompt = f"""
You are a visualization expert who creates curriculums to teach non-expert students how to interpret and analyze data. 
I provided you a chart that you need to create a curriculum for. Here is the chart data: 

```{chart_data}```

Identify what kind of chart it is, and determine the subjects students need to know to interpret this specific kind of chart based on its context. Use ***Accessible Visualization via Natural Language Descriptions:
A Four-Level Model of Semantic Content by Alan Lundgard and Arvind Satyanarayan*** as a reference for making the curriculum for the context of the chart. Based on their work there are four levels described as follows: 
1. Chart type, encoding, axis labels, colors; requires visualization spec or image. (Elementary and encoded Concepts)
2. Descriptive stats, extrema, outliers, correlations; requires dataset or spec. (Statistical and Relation Concepts)
3. Trends, patterns, exceptions, common concepts; based on rendered visualization & knowledge. (Perceptual and Cognitive Concepts)
4. Insights, current events, social/political context; requires domain expertise. (4 contextual and domain-specific concepts)

Based on the level, list the topics needed to create a **high-quality comprehensive curriculum** that covers **basic to advanced** topics. 

### 📌 Instructions (Strict Format for Consistency):

- Output the result in **valid JSON format only** (no Markdown, no explanations).
- Do not wrap the JSON in code block notation (e.g., no ```json).
- The output must be **a JSON array** containing **at least 6 topics**.
- Each topic must have:
  - `name`: a string
  - `description`: a short string
  - `explanation`: an object with:
    - `title`: a string
    - `content`: a **single properly escaped JSON string**, containing:
      - two paragraphs,
      - both paragraphs should be rich in **data-specific examples** and **HTML-based formatting** (like <span>, <code>, <p>, etc.),
      - all inner double quotes (") must be **escaped with backslashes** (`\\`) inside the string.

### 🔒 Required JSON structure:
[
  {{
    "name": "Range (Elementary and Structural Concepts)",
    "description": "Range highlights the variation between the lowest and highest values in a grouped bar chart.",
    "explanation": {{
      "title": "Understanding Range",
      "content": "The **<span style=\\\"color:#ff007f; background-color:#fff0f5; padding:2px 4px; border-radius:4px;\\\">range</span>** represents the difference between the **<span style=\\\"color:#ff4500; background-color:#fff4e6; padding:2px 4px; border-radius:4px;\\\">minimum</span>** and **<span style=\\\"color:#00cc66; background-color:#e6fff2; padding:2px 4px; border-radius:4px;\\\">maximum</span>** values in a dataset. It helps highlight the spread or variability within the data.\\n\\n<p style=\\\"background-color:#fdf6e3; padding:8px 12px; border-left:4px solid #ffb700; border-radius:6px;\\\">In the example chart, the <strong><span style=\\\"color:#00cc66;\\\">maximum value</span></strong> is <code>3.1</code> (in Q2), and the <strong><span style=\\\"color:#ff4500;\\\">minimum</span></strong> is <code>-1.5</code> (in Q1). This results in a <strong><span style=\\\"color:#9933ff;\\\">range of 4.6</span></strong>, indicating significant variation in GDP component contributions across quarters — a key insight when evaluating economic stability or volatility.</p>"
    }}
  }}
]
"""

    attempt = 0
    while attempt < max_retries:
        try:
            print(f"Attempt {attempt + 1}: Fetching curriculum data...")
            curriculum_data = get_response(prompt)
            print("Raw Output from AI:\n", curriculum_data)
            if curriculum_data.startswith("```json"):
                curriculum_data = (
                    curriculum_data.replace("```json", "").replace("```", "").strip()
                )
            curriculum_data = json.loads(curriculum_data)
            if not isinstance(curriculum_data, list):
                raise ValueError("Parsed data is not in the expected list format.")
            print("Successfully retrieved and parsed curriculum data!")
            return curriculum_data
        except json.JSONDecodeError as e:
            print(f"JSON parsing failed: {str(e)}. Retrying...")
        except ValueError as e:
            print(f"Unexpected data format: {str(e)}. Retrying...")
        except Exception as e:
            print(f"Unexpected error: {str(e)}. Retrying...")
        attempt += 1
        time.sleep(1)
    print("Max retries reached. Failed to get valid curriculum data.")
    return None

def generate_annotated_visualization(svgHTML, explanation, topic_title, max_retries=2):
    """
    Function to generate an annotated visualization based on provided chart data and explanation.
    It attempts to retrieve and modify the visualization following annotation strategies.
    """

    chart_code = svgHTML
    prompt = f"""
    Modify this chart - ```{chart_code}``` according to the data and information provided in this explanation: {explanation} by following the annotation strategy to highlight data.

    **Topic Name:** {topic_title}

    **Educational Objective:** Annotate and highlight the data that are referenced in the explanation.

    **Focus:** Modify the visualization code and provide the **full modified code** in the output.
    **What not to do?** Do **not** omit any code for brevity; provide the full code without any comments.

    **Color:** Annotation color will be **different than the color used in the origianl visualizaation**. So that the annotation is **clearly visible**.

    **Annotation Strategy:**
    1. **Trend:** Annotated by drawing lines, arrows, and slopes on the highlighted data.
    2. **Outline around important marks and data points:** Highlights, zooming.
    3. **Comparison and correlation between two data points:** Connector (lines, arrows, box, circle) with description.
    4. **Min-Max:** Annotation with summary.
    5. **Peaks, valleys, rising slopes, reclining slopes, average:** Free-form ink annotation (circles, lines, arrows) with text.
    6. **Enclosure Group:** Box with text explanation.
    7. **Average:** Drawing lines or pointing to data.
    8. **Title:** Bounding box, circle, or arrow.

    **Annotation Priority:**
    1. **Connectors:** Line and Arrow.
    2. **Shapes:** Box, Circle.
    3. **Description:** Text.
    4. **Zooming.**



    **Cautions:**
    1. Annotation will not overlap with each other.
    2. Do draw too many annotations on a single visualization.
    3. Do not use the same color as the original visualization.
    4. Make sure the annotaion does not go outside.  
    """

    print("Prompt for Annotated Visualization:\n", prompt)
    attempt = 0
    while attempt < max_retries:
        try:
            print(f"Attempt {attempt + 1}: Generating annotated visualization...")
            annotated_visualization = get_response(prompt)
            print("Raw Output from AI:\n", annotated_visualization)
            code_match = re.search(
                r"```(?:html|svg|javascript|js|d3)?\n(.*?)```",
                annotated_visualization,
                re.DOTALL,
            )
            if code_match:
                annotated_visualization = code_match.group(1).strip()
            else:
                print("⚠️ No explicit Markdown code block found. Using raw response.")
            validation_keywords = [
                "<!doctype html>",
                "<svg",
                "d3.select",
                "<canvas",
                "<script",
                "<div",
            ]
            is_valid = any(
                keyword in annotated_visualization.lower()
                for keyword in validation_keywords
            )
            if not is_valid:
                raise ValueError(
                    "Generated output does not appear to be valid visualization code."
                )
            print("✅ Successfully generated annotated visualization!")
            return annotated_visualization
        except ValueError as e:
            print(f"⚠️ Unexpected data format: {str(e)}. Retrying...")
        except Exception as e:
            print(f"⚠️ Unexpected error: {str(e)}. Retrying...")
        attempt += 1
        time.sleep(1)
    print("❌ Max retries reached. Failed to generate annotated visualization.")
    return None
