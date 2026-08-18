# ============================================================
# FILE: backend/api/feedback.py
#
# API FLOW
#
# React
#   |
#   v
# POST /feedback/analyze
#   |
#   v
# LangGraph
#   |
#   v
# code_exec_node
#   |
#   +--> Python execution
#   |
#   +--> CrewAI feedback
#   |
#   v
# FeedbackResponse
#   |
#   v
# React result page
# ============================================================

from fastapi import APIRouter, HTTPException, status

from schemas.request import FeedbackRequest
from schemas.response import FeedbackResponse

from graph.workflow import agent_graph


router = APIRouter()


# ============================================================
# POST /feedback/analyze
# ============================================================

@router.post(
    "/analyze",
    response_model=FeedbackResponse,
    status_code=status.HTTP_200_OK,
)
def analyze_solution(
    request: FeedbackRequest,
) -> FeedbackResponse:

    # --------------------------------------------------------
    # Build LangGraph state
    # --------------------------------------------------------

    state = {
        "problem": request.problem,
        "language": request.language,
        "code": request.code,
        "approach": request.approach,
        "execution_result": {},
    }

    # --------------------------------------------------------
    # Run LangGraph
    # --------------------------------------------------------

    try:

        result = agent_graph.invoke(state)

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=f"Workflow execution failed: {str(exc)}",
        )

    # --------------------------------------------------------
    # Get feedback
    # --------------------------------------------------------

    execution_result = result.get(
        "execution_result"
    )

    if not execution_result:

        raise HTTPException(
            status_code=500,
            detail="No feedback was generated.",
        )

    # --------------------------------------------------------
    # Only fields expected by FinalFeedback
    # --------------------------------------------------------

    allowed_fields = {
        "overall_score",
        "correctness",
        "time_complexity",
        "space_complexity",
        "strengths",
        "weaknesses",
        "suggestions",
        "interview_result",
        "learning_plan",
        "error",
    }

    clean_feedback = {
        key: value
        for key, value in execution_result.items()
        if key in allowed_fields
    }

    # --------------------------------------------------------
    # Return to React
    # --------------------------------------------------------

    return FeedbackResponse(
        feedback=clean_feedback
    )