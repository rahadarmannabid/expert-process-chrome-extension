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
    # with open("data.html", "r") as file:
    #     chart_data = file.read()

    chart_data = svgHTML

    # Constructing the prompt_v1
    prompt = f"""
    You are a visualization expert who creates curriculums to teach non-expert students how to interpret and analyze data. 
    I provided you a chart that you need to create a curriculum for. Here is the chart data: 

    ```{chart_data}```

    Identify what kind of chart it is, and determine the subjects students need to know to interpret this specific kind of chart based on its context. Use ***Accessible Visualization via Natural Language Descriptions:
    A Four-Level Model of Semantic Content by Alan Lundgard and Arvind Satyanarayan*** as a reference for making the curriculum for the context of the chart. Based on their work there are four levels described as follows: 
    1. Chart type, encoding, axis labels, colors; requires visualization spec or image. 
    2. Descriptive stats, extrema, outliers, correlations; requires dataset or spec. 
    3. Trends, patterns, exceptions, common concepts; based on rendered visualization & knowledge. 
    4. Insights, current events, social/political context; requires domain expertise.
    
    Based on the subject, list the topics needed from each subject to create a **high-quality curriculum** that covers **basic to advanced** topics. 

    ### **Instructions:**
    - **Output the curriculum in valid JSON format** (no extra explanations, no Markdown formatting).
    - **The list of topics must NOT include code-specific topics** such as D3.js, CSV handling, or similar technical subjects.
    - **The topics should be structured sequentially**, progressing from **easy to advanced** concepts.
    - **Content** will provide a comprehensive explanation of **theoretical definitions** and detailed **examples** from the visualization context.
    - **Only the explanation should be in markdown text format the important keywords of the explanation should be highlighted with bold text, highlighted text, italics, etc

    

    Here is the exact JSON structure you should follow:
    ```json
    [
        {{
            "name": "Statistical Analysis: Maxima and Minima (Descriptive Level)",
            "description": "Maxima and minima represent the highest and lowest points in a chart.",
            "explanation": {{
                "title": "Analyzing Extrema on Grouped Bar Chart",
                "content": "In data visualization, <mark>extrema</mark> refer to the <mark>highest</mark> and <mark>lowest</mark> values in a dataset.<br>Identifying extrema helps highlight <mark>significant variations</mark>. For example, in the GDP growth chart, the maximum value for GDP is 3.1 % in 2017 Q2, while the minimum is 1.2 % in 2017 Q1."            }}
        }},
        {{
            "name": "Data Relationships: Marks and Encoding (Structural Level)",
            "description": "Marks and encodings are fundamental in data visualization.",
            "explanation": {{
                "title": "Understanding Marks and Encoding",
                "content": "<mark>Marks</mark> include graphical elements such as bars, points, and lines, while <mark>encodings</mark> involve properties like <mark>color</mark>, <mark>size</mark>, and position to represent data.<br>Effective use of encoding enhances <mark>clarity</mark>."
            }}
        }}
    ]
    ```
    """
    attempt = 0
    while attempt < max_retries:
        try:
            print(f"Attempt {attempt + 1}: Fetching curriculum data...")

            # Get the curriculum data using the OpenAI API
            curriculum_data = get_response(prompt)

            # Remove Markdown formatting if present
            if curriculum_data.startswith("```json"):
                curriculum_data = (
                    curriculum_data.replace("```json", "").replace("```", "").strip()
                )

            # Attempt to parse the JSON safely
            curriculum_data = json.loads(curriculum_data)

            # Ensure it's a valid list
            if not isinstance(curriculum_data, list):
                raise ValueError("Parsed data is not in the expected list format.")

            print("Successfully retrieved and parsed curriculum data!")
            return curriculum_data  # Return valid curriculum data

        except json.JSONDecodeError as e:
            print(f"JSON parsing failed: {str(e)}. Retrying...")
        except ValueError as e:
            print(f"Unexpected data format: {str(e)}. Retrying...")
        except Exception as e:
            print(f"Unexpected error: {str(e)}. Retrying...")

        attempt += 1
        time.sleep(1)  # Add a short delay before retrying

    print("Max retries reached. Failed to get valid curriculum data.")
    return None  # Return None if all retries fail


import time


def generate_annotated_visualization(svgHTML, explanation, topic_title, max_retries=2):
    """
    Function to generate an annotated visualization based on provided chart data and explanation.
    It attempts to retrieve and modify the visualization following annotation strategies.
    """

    # Load the visualization chart data
    # with open("data.html", "r") as file:
    #     chart_code = file.read()

    chart_code = svgHTML

    # Constructing the annotation prompt
    prompt = f"""
    Modify this chart - ```{chart_code}``` according to the data and information provided in this explanation: {explanation} by following the annotation strategy to highlight data.

    **Topic Name:** {topic_title}

    **Educational Objective:** Annotate and highlight the data that are referenced in the explanation.

    **Focus:** Modify the visualization code and provide the **full modified code** in the output.
    **What not to do?** Do **not** omit any code for brevity; provide the full code without any comments.

    **Color:** Annotation color will be **red**.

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
    """

    attempt = 0
    while attempt < max_retries:
        try:
            print(f"Attempt {attempt + 1}: Generating annotated visualization...")

            # Get the annotated visualization using an AI response function (assumed to exist)
            annotated_visualization = get_response(prompt)

            print("Raw Output from AI:\n", annotated_visualization)  # Debugging step

            # 🔹 Step 1: Extract Code from Markdown Blocks (Correct Extraction)
            code_match = re.search(
                r"```(?:html|svg|javascript|js|d3)?\n(.*?)```",
                annotated_visualization,
                re.DOTALL,
            )

            if code_match:
                annotated_visualization = code_match.group(1).strip()
            else:
                print("⚠️ No explicit Markdown code block found. Using raw response.")

            # 🔹 Step 2: Ensure the Output Contains Valid Visualization Code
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
            return (
                annotated_visualization  # Return the full modified visualization code
            )

        except ValueError as e:
            print(f"⚠️ Unexpected data format: {str(e)}. Retrying...")
        except Exception as e:
            print(f"⚠️ Unexpected error: {str(e)}. Retrying...")

        attempt += 1
        time.sleep(1)  # Add a short delay before retrying

    print("❌ Max retries reached. Failed to generate annotated visualization.")
    return None  # Return None if all retries fail


# testing the functions
# curriculum_data = fetch_curriculum()

# # Final check and print
# if curriculum_data:
#     print("Final curriculum data:", json.dumps(curriculum_data, indent=2))
# else:
#     print("Failed to retrieve valid curriculum data after retries.")

# annotated visualization check

# explanation = "This chart shows the trend of CO2 emissions over time, with annotations marking peaks and dips."
# topic_title = "CO2 Emission Trends with Annotations"

# annotated_chart = generate_annotated_visualization(explanation, topic_title)

# if annotated_chart:
#     print("Generated Chart Code:")
#     print(annotated_chart)
# else:
#     print("Failed to generate annotated visualization.")
