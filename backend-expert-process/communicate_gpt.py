import os
from openai import OpenAI
from dotenv import load_dotenv  # Import dotenv to load .env file
import json
import time

# Load environment variables from the .env file
load_dotenv()

# Ensure the OpenAI API key is loaded correctly
api_key = os.getenv("OPENAI_API_KEY")
if not api_key:
    raise Exception("OPENAI_API_KEY environment variable not found")

# Initialize OpenAI client with the API key from environment variables
client = OpenAI(api_key=api_key)

def get_response():
    with open("data.html", "r") as file:
        chart_data = file.read()

    # Constructing the prompt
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

    Here is the exact JSON structure you should follow:
    ```json
    [
        {{
            "name": "Statistical Analysis: Maxima and Minima (Descriptive Level)",
            "description": "Maxima and minima represent the highest and lowest points in a chart.",
            "explanation": {{
                "title": "Analyzing Extrema on Grouped Bar Chart",
                "content": "In data visualization, extrema refer to the highest and lowest values in a dataset. Identifying extrema is crucial because it helps highlight the most significant variations in the data. For example, in the GDP growth chart, the maximum value for GDP is 3.1 in 2017 Q2, while the minimum is 1.2 in 2017 Q1. This can help analysts determine periods of economic growth or decline."
            }}
        }},
        {{
            "name": "Data Relationships: Marks and Encoding (Structural Level)",
            "description": "Marks and encodings are fundamental in data visualization.",
            "explanation": {{
                "title": "Understanding Marks and Encoding",
                "content": "Marks include graphical elements such as bars, points, and lines, while encodings involve properties like color, size, and position to represent data. In a bar chart, the height of the bars encodes numerical values, and colors might distinguish different categories. Effective use of encoding enhances clarity."
            }}
        }}
    ]
    ```
    """

    # Send a chat request to OpenAI with the user's input
    chat_completion = client.chat.completions.create(
        messages=[{"role": "system", "content": prompt}],
        model="gpt-4o",  # Ensure this is the correct model version
    )

    return chat_completion.choices[0].message.content


def fetch_curriculum(max_retries=2):
    """
    Function to fetch curriculum data with a maximum retry limit.
    Retries if JSON parsing fails or OpenAI response is invalid.
    """
    attempt = 0
    while attempt < max_retries:
        try:
            print(f"Attempt {attempt + 1}: Fetching curriculum data...")

            # Get the curriculum data using the OpenAI API
            curriculum_data = get_response()

            # Remove Markdown formatting if present
            if curriculum_data.startswith("```json"):
                curriculum_data = curriculum_data.replace("```json", "").replace("```", "").strip()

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


# Fetch curriculum with retries
curriculum_data = fetch_curriculum()

# Final check and print
if curriculum_data:
    print("Final curriculum data:", json.dumps(curriculum_data, indent=2))
else:
    print("Failed to retrieve valid curriculum data after retries.")
