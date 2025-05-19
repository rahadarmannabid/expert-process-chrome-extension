from fastapi import APIRouter

from app.api.routes import answer, curriculum, svg

router = APIRouter()


router.include_router(curriculum.router)
router.include_router(answer.router)
router.include_router(svg.router)
