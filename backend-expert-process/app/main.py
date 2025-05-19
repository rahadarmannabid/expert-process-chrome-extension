from fastapi import FastAPI
from app.api.endpoints import router as api_router


app = FastAPI()


@app.get("/")
def root():
    return {"message": "connected"}


app.include_router(api_router, prefix="/api", tags=["API"])
