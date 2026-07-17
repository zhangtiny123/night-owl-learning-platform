import re
from typing import Any

REDACTED_ASSESSMENT_ITEM_DETAIL = "[REDACTED ASSESSMENT ITEM DETAIL]"
ASSESSMENT_ITEM_DETAIL_PATTERNS = (
    ("secure_test_item", re.compile(r"\bsecure test item\b[^.!\n]*", re.IGNORECASE)),
    ("answer_key", re.compile(r"\banswer key\b[^.!\n]*", re.IGNORECASE)),
    ("restricted_prompt", re.compile(r"\brestricted prompt\b[^.!\n]*", re.IGNORECASE)),
    ("item_bank", re.compile(r"\bitem bank\b[^.!\n]*", re.IGNORECASE)),
    (
        "assessment_rubric",
        re.compile(r"\b(?:architecture\s+)?assessment rubric\b", re.IGNORECASE),
    ),
    (
        "rubric_detail",
        re.compile(r"\brubric (?:resource|evidence|requirement|notes?)\b", re.IGNORECASE),
    ),
)


def redact_assessment_item_detail_text(value: str) -> str:
    redacted_value = value
    for detail, pattern in ASSESSMENT_ITEM_DETAIL_PATTERNS:
        replacement = (
            "competency evidence guide"
            if detail == "assessment_rubric"
            else "competency evidence guidance"
            if detail == "rubric_detail"
            else REDACTED_ASSESSMENT_ITEM_DETAIL
        )
        redacted_value = pattern.sub(replacement, redacted_value)
    return redacted_value


def redact_assessment_item_details_for_reporting(value: Any) -> Any:
    if isinstance(value, str):
        return redact_assessment_item_detail_text(value)
    if isinstance(value, list):
        return [redact_assessment_item_details_for_reporting(item) for item in value]
    if isinstance(value, dict):
        return {
            key: redact_assessment_item_details_for_reporting(item) for key, item in value.items()
        }
    return value
