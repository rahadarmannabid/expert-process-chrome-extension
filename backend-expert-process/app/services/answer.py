from app.core.openai import client
from app.models.answer import Topic
from fastapi import HTTPException


async def generate_answer(question: str, topic: Topic) -> str:

    prompt = f"""
    You are a helpful AI tutor explaining a visualization concept to a student.

    Topic: {topic.name}
    Description: {topic.description}
    Explanation: {topic.explanation.content}

    The student asks: "{question}"

    Provide a clear and concise answer that relates to the topic. Give the answer in plain text.
    """

    try:
        response = await client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
        )

        reply = response.choices[0].message.content

        if not reply:
            raise ValueError("OpenAI returned an empty response")

        return reply

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Answer generation failed: {e}")
