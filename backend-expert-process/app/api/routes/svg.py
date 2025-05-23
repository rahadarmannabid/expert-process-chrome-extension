from fastapi import APIRouter
from app.core.redis import db
from app.core.config import settings
from app.core.constants import TEST_SVG_PATH
from app.models.svg import SvgRequest, SvgResponse
from app.services.svg import generate_svg
from app.utils.file_utils import load_static_file
from app.utils.hashing import hash_svg
from app.utils.utils import model_to_string, string_to_model

router = APIRouter()


@router.post("/generate-svg", response_model=SvgResponse)
async def handle_svg_request(request: SvgRequest) -> SvgResponse:

    if settings.DEV_MODE:
        return SvgResponse(svg=load_static_file(TEST_SVG_PATH))

    name = f"svg:{hash_svg(request.svg)}"
    key = f"svg{request.topic.index}"

    cached_svg = await db.hget(name, key)

    if cached_svg:
        return string_to_model(cached_svg, SvgResponse)

    curriculum_data = await generate_svg(request.svg, request.topic)

    await db.hset(name, key, model_to_string(curriculum_data))

    return curriculum_data
