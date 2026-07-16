from typing import Any

from django.db.models import QuerySet
from rest_framework.pagination import CursorPagination
from rest_framework.request import Request
from rest_framework.response import Response

REQ_341_TRACE_EVIDENCE = {
    "capability": "Cursor-based list pagination",
    "evidence": (
        "List endpoints return stable cursor pagination metadata with opaque next "
        "and previous cursors instead of offset-based page navigation."
    ),
    "trace": "REQ-341:cursor-based-list-pagination",
}


class NightOwlCursorPagination(CursorPagination):
    request: Request
    cursor_query_param = "cursor"
    page_size = 50
    page_size_query_param = "limit"
    max_page_size = 100
    ordering = "id"

    def paginate_queryset(
        self,
        queryset: QuerySet[Any],
        request: Request,
        view: Any | None = None,
    ) -> list[Any] | None:
        if view is not None and hasattr(view, "cursor_ordering"):
            self.ordering = view.cursor_ordering
        return super().paginate_queryset(queryset, request, view=view)

    def get_paginated_response(self, data: Any) -> Response:
        return Response(
            {
                "next": self.get_next_link(),
                "previous": self.get_previous_link(),
                "results": data,
                "pagination": {
                    "strategy": "cursor",
                    "cursor_query_param": self.cursor_query_param,
                    "page_size": self.get_page_size(self.request),
                    "has_next": self.has_next,
                    "has_previous": self.has_previous,
                    "trace": REQ_341_TRACE_EVIDENCE["trace"],
                },
                "trace_evidence": [REQ_341_TRACE_EVIDENCE],
            }
        )
