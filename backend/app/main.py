from fastapi import FastAPI, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware
import os
from .crud import (
    fetch_activities,
    fetch_top_websites,
    fetch_users,
    fetch_daily_activity,
    fetch_student_summary,
)
from .schemas import ActivityResponse, TopWebsite

app = FastAPI(title="User History Dashboard API")


# =========================================================
# OPTIONAL DEV-ONLY RESTRICTION (disabled by default)
# =========================================================
# Set this in .env or environment:
# ALLOW_ONLY_LOCAL=true  → blocks non-local requests

ALLOW_ONLY_LOCAL = os.getenv("ALLOW_ONLY_LOCAL", "false").lower() == "true"


@app.middleware("http")
async def restrict_to_localhost(request: Request, call_next):
    """
    Only active when ALLOW_ONLY_LOCAL=true (development mode).
    Safe for debugging locally, but disabled in production.
    """
    if ALLOW_ONLY_LOCAL:
        client_host = request.client.host
        if client_host not in ("127.0.0.1", "::1"):
            return JSONResponse(
                status_code=403,
                content={"detail": "Access forbidden"}
            )

    return await call_next(request)


# =========================================================
# TRUSTED HOSTS (recommended for production behind Nginx)
# =========================================================
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*"]  # change to your domain in production
)


# =========================================================
# CORS CONFIGURATION
# =========================================================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        # Local development
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        # Production (server IP)
        "http://102.214.85.58",
        # Production (domain - AFTER DNS is fixed)
        # "http://yourdomain.com",
        # "http://www.yourdomain.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# ROUTES
# =========================================================

@app.get("/activities", response_model=ActivityResponse)
def get_activities(
    username: int = Query(None),
    start_date: str = Query(None, description="YYYY-MM-DD"),
    end_date: str = Query(None, description="YYYY-MM-DD"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=500),
):
    data, total_count = fetch_activities(
        username, start_date, end_date, page, page_size
    )
    return {
        "data": data,
        "page": page,
        "page_size": page_size,
        "count": total_count,
    }


@app.get("/top-websites", response_model=list[TopWebsite])
def top_websites(
    start_date: str = Query(..., description="YYYY-MM-DD"),
    end_date: str = Query(..., description="YYYY-MM-DD"),
    username: int = Query(None),
    limit: int = Query(20, ge=1, le=50),
):
    return fetch_top_websites(start_date, end_date, username, limit)


@app.get("/users", response_model=list[int])
def get_users():
    return fetch_users()


@app.get("/daily-activity")
def get_daily_activity(
    start_date: str = Query(..., description="YYYY-MM-DD"),
    end_date: str = Query(..., description="YYYY-MM-DD"),
    username: int = Query(None),
):
    return fetch_daily_activity(start_date, end_date, username)


@app.get("/student-summary/{username}")
def get_student_summary(username: int):
    return fetch_student_summary(username)