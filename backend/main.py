# ==========================================================
# main.py
#
# Purpose:
# Starts the FastAPI application.
# ==========================================================
import litellm_patch
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.openapi.docs import get_swagger_ui_html, get_redoc_html

# Import API router
from api.feedback import router


# ==========================================================
# Create FastAPI app
#
# docs_url / redoc_url are disabled here so we can serve our
# own custom-branded /docs and /redoc pages below instead of
# FastAPI's plain defaults.
# ==========================================================

app = FastAPI(
    title="DSA Coach AI API",
    description="Agentic RAG-based DSA Interview Coach — analyzes a user's "
    "code, complexity, and approach using a multi-agent LangGraph pipeline "
    "and returns structured, interview-focused feedback.",
    version="1.0.0",
    contact={
        "name": "DSA Coach AI",
    },
    docs_url=None,
    redoc_url=None,
)


# ==========================================================
# CORS
#
# Required so the React frontend (running on a different
# origin/port, e.g. http://localhost:5173) is allowed to
# call this API from the browser.
#
# Replace allow_origins with your actual deployed frontend
# URL(s) before going to production.
# ==========================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite dev server default
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================================
# Static files
#
# Serves static/swagger-dark.css used to theme the docs page.
# Place a favicon.ico or favicon.svg in static/ if you want a
# custom browser tab icon too.
# ==========================================================

app.mount("/static", StaticFiles(directory="static"), name="static")


# ==========================================================
# Register routes
#
# All routes in api/feedback.py are mounted under /feedback,
# grouped as "Feedback" in the docs.
# ==========================================================

app.include_router(
    router,
    prefix="/feedback",
    tags=["Feedback"],
)


# ==========================================================
# Custom Swagger UI  ->  /docs
#
# Dark-themed, branded version of the default Swagger page.
# ==========================================================

@app.get("/docs", include_in_schema=False)
def custom_swagger_ui():
    return get_swagger_ui_html(
        openapi_url=app.openapi_url,
        title=f"{app.title} — Docs",
        swagger_css_url="/static/swagger-dark.css",
        swagger_favicon_url="/static/favicon.svg",
    )


# ==========================================================
# Custom ReDoc  ->  /redoc
# ==========================================================

@app.get("/redoc", include_in_schema=False)
def custom_redoc():
    return get_redoc_html(
        openapi_url=app.openapi_url,
        title=f"{app.title} — ReDoc",
        redoc_favicon_url="/static/favicon.svg",
    )


# ==========================================================
# Root endpoint — simple health check
# ==========================================================

@app.get("/", tags=["Health"])
def home():
    return {
        "message": "DSA Coach AI Backend Running",
        "docs": "/docs",
        "redoc": "/redoc",
    }


# ==========================================================
# Health check  ->  /health
#
# Matches what frontend/src/services/api.js's checkHealth()
# expects to call.
# ==========================================================

@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "ok",
        "service": "DSA Coach AI Backend",
    }