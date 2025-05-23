from fastapi import HTTPException
from app.models.shared import Topic
from app.models.svg import SvgResponse
from app.core.openai import client


async def generate_svg(svg_string: str, topic: Topic) -> SvgResponse:

    topic_title = f"{topic.name}: {topic.description}"
    explanation = topic.explanation

    prompt = f"""
    Modify this chart - ```{svg_string}``` according to the data and information provided in this explanation: {explanation} by following the annotation strategy to highlight data.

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

    try:
        completion = await client.beta.chat.completions.parse(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a visualization annotation generation expert.",
                },
                {"role": "user", "content": prompt},
            ],
            response_format=SvgResponse,
            max_completion_tokens=3000,
        )

        result = completion.choices[0].message.parsed

        if isinstance(result, SvgResponse):
            return result

        raise ValueError("Invalid response format")

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Annotated SVG generation failed: {e}"
        )
