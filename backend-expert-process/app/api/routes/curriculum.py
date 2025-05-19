from fastapi import APIRouter, HTTPException
from app.core.config import settings
from app.core.constants import CACHE_TTL_SECONDS, TEST_CURRICULUM_PATH
from app.core.db import db
from app.models.curriculum import CurriculumRequest, CurriculumResponse
from app.utils.hashing import hash_content
from app.utils.file_utils import load_static_file

router = APIRouter()


@router.post("/generate-curriculum", response_model=CurriculumResponse)
def handle_curriculum_request(request: CurriculumRequest) -> CurriculumResponse:

    if settings.DEV_MODE:
        return CurriculumResponse(curriculum=load_static_file(TEST_CURRICULUM_PATH))

    svg_html = request.svg
    svg_hash = hash_content(svg_html)
    cached_curriculum = db.get(svg_hash)

    if cached_curriculum:
        return {"curriculum": cached_curriculum}

    curriculum_data = []
    if not curriculum_data:
        raise HTTPException(status_code=500, detail="Curriculum generation failed")

    db.set(svg_hash, curriculum_data, ex=CACHE_TTL_SECONDS)
    return CurriculumResponse(curriculum=curriculum_data)
