import re
import hashlib

# Precompiled regex patterns
PATH_D_RE = re.compile(r'<path[^>]*d="([^"]+)"')
SEGMENT_RE = re.compile(r"([MLHVCSQTAZmlhvcsqtaz])([^MLHVCSQTAZmlhvcsqtaz]*)")
NUMBER_RE = re.compile(r"-?\d+\.?\d*")
TEXT_RE = re.compile(r">\s*([^<>]+?)\s*<")


def simplify_path_d(d: str) -> str:
    find_segments = SEGMENT_RE.findall
    find_numbers = NUMBER_RE.findall
    parts = []

    for cmd, nums in find_segments(d):
        digits = []
        for n in find_numbers(nums):
            stripped = n.lstrip("-")
            if stripped:
                digits.append(stripped[0])
        parts.append(f"{cmd.upper()} {' '.join(digits)}")

    return "\n".join(parts)


def simplify_svg(svg: str) -> str:
    path_parts = [simplify_path_d(d) for d in PATH_D_RE.findall(svg)]
    text_parts = [text.strip() for text in TEXT_RE.findall(svg) if text.strip()]
    return "\n".join(path_parts + text_parts)


def hash_svg(svg: str) -> str:
    return hashlib.sha256(simplify_svg(svg).encode("utf-8")).hexdigest()
