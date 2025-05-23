from fastapi import HTTPException
from app.models.curriculum import CurriculumResponse
from app.core.openai import client


async def generate_curriculum(svg_string: str) -> CurriculumResponse:
    prompt = f"""
        You are a visualization expert who creates curriculums to teach non-expert students how to interpret and analyze data. 
        I provided you a chart that you need to create a curriculum for. 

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
        - `index`: int
        - `name`: string
        - `description`: a short string
        - `explanation`: an object with:
            - `title`: a string
            - `content`: a **single properly escaped JSON string**, containing:
            - two paragraphs,
            - both paragraphs should be rich in **data-specific examples** and **HTML-based formatting** (like <span>, <code>, <p>, etc.),
            - all inner double quotes (") must be **escaped with backslashes** (`\\`) inside the string.

        ### 🔒 Required JSON structure:
        {{
            "curriculum": [
                {{
                    "index": 0,
                    "name": "Chart Types and Basic Elements",
                    "description": "Understanding different chart types and their components is crucial for data visualization.",
                    "explanation": {{
                        "title": "Introduction to Chart Types",
                        "content": "Charts can represent data in various forms, such as <span style=\"color:#ff007f;\">line charts</span>, <span style=\"color:#ff007f;\">bar charts</span>, and <span style=\"color:#ff007f;\">pie charts</span>. Each type serves a specific purpose in data representation. For example, a <code>line chart</code> is effective for showing trends over time, while a <code>bar chart</code> is useful for comparing quantities across categories.<p style=\"background-color:#fdf6e3; padding:8px 12px; border-left:4px solid #ffb700; border-radius:6px;\">In our example, the line chart displays data from 2000 to 2016, illustrating the percentage of national gun sales. Understanding the axes, labels, and colors used in the chart is essential for accurate interpretation.</p>"
                    }}
                }},
                {{
                    "index": 1,
                    "name": "Descriptive Statistics in Data Analysis",
                    "description": "Learn how to summarize and describe data using statistical measures.",
                    "explanation": {{
                        "title": "Key Descriptive Statistics",
                        "content": "Descriptive statistics include measures such as <span style=\"color:#ff4500;\">mean</span>, <span style=\"color:#00cc66;\">median</span>, and <span style=\"color:#9933ff;\">standard deviation</span>. These statistics help summarize large datasets into understandable figures. For instance, if the average percentage of gun sales over the years is calculated, it provides a quick insight into overall trends.<p style=\"background-color:#fdf6e3; padding:8px 12px; border-left:4px solid #ffb700; border-radius:6px;\">In the chart, identifying the maximum and minimum values of gun sales can reveal significant insights. For example, if the maximum value is <code>1.2%</code> in a specific year, it indicates a peak in sales, which could correlate with specific events or policies.</p>"
                    }}
                }},
                {{...}}
            ]
        }}
        
        Below is the SVG chart you will analyze:
        <CHART_START>
        {svg_string}
        <CHART_END>
    """

    try:
        completion = await client.beta.chat.completions.parse(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a visualization curriculum generation expert.",
                },
                {"role": "user", "content": prompt},
            ],
            response_format=CurriculumResponse,
            temperature=0.3,
            top_p=1,
            max_completion_tokens=2000,
        )

        result = completion.choices[0].message.parsed

        if isinstance(result, CurriculumResponse):
            return result

        raise ValueError("Invalid response format")

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Curriculum generation failed: {e}"
        )
