from fastapi import APIRouter
from app.core.config import settings
from app.core.constants import TEST_CURRICULUM_PATH
from app.core.redis import db
from app.models.curriculum import CurriculumRequest, CurriculumResponse
from app.services.curriculum import generate_curriculum
from app.utils.hashing import hash_svg
from app.utils.file_utils import load_static_file
from app.utils.utils import string_to_model, model_to_string

router = APIRouter()


@router.post("/generate-curriculum", response_model=CurriculumResponse)
async def handle_curriculum_request(request: CurriculumRequest) -> CurriculumResponse:

    if settings.DEV_MODE:
        return CurriculumResponse(curriculum=load_static_file(TEST_CURRICULUM_PATH))

    name = f"svg:{hash_svg(request.svg)}"
    key = "curriculum"

    cached_curriculum = await db.hget(name, key)

    if cached_curriculum:
        return string_to_model(cached_curriculum, CurriculumResponse)

    curriculum_data = await generate_curriculum(request.svg)

    await db.hset(name, key, model_to_string(curriculum_data))

    return curriculum_data
