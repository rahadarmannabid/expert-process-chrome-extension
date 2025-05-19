from fastapi import APIRouter, HTTPException
from app.core.config import settings
from app.core.constants import TEST_SVG_PATH
from app.models.svg import SvgRequest, SvgResponse
from app.utils.file_utils import load_static_file

router = APIRouter()


@router.post("/generate-svg", response_model=SvgResponse)
def handle_svg_request(request: SvgRequest) -> SvgResponse:

    if settings.DEV_MODE:
        return SvgResponse(svg=load_static_file(TEST_SVG_PATH))

    updated_svg = ""
    if not updated_svg:
        raise HTTPException(status_code=500, detail="SVG annotation generation failed")

    return {"svg": updated_svg}
