from fastapi import APIRouter, HTTPException
from app.models.answer import AnswerRequest, AnswerResponse
from app.core.config import settings
from app.services.answer import generate_answer


router = APIRouter()


@router.post("/generate-answer", response_model=AnswerResponse)
async def handle_answer_request(request: AnswerRequest) -> AnswerResponse:

    if settings.DEV_MODE:
        return AnswerResponse(question=request.question, answer="[TEST ANSWER]")

    question = request.question.lower()
    topic = request.topic

    answer = generate_answer(question, topic)

    return AnswerResponse(question=request.question, answer=answer)
