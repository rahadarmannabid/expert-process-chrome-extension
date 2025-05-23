from typing import TypeVar, overload
from pydantic import BaseModel, TypeAdapter

T = TypeVar("T", bound=BaseModel)


# ------------------------------------------------------------------
# model → JSON
# ------------------------------------------------------------------
def model_to_string(data: T) -> str:
    adapter = TypeAdapter(type(data))
    return adapter.dump_json(data).decode()


# ------------------------------------------------------------------
# JSON → model(s)
# ------------------------------------------------------------------


def string_to_model(json_str: str, model_cls: type[T]) -> T:
    adapter = TypeAdapter(model_cls)
    return adapter.validate_json(json_str)
