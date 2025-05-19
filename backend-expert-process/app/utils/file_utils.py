from fastapi import HTTPException


def load_static_file(path: str) -> str:
    try:
        with open(path, "r") as file:
            return file.read()
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail=f"Static file not found: {path}")
