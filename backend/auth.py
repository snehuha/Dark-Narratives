
import os

from fastapi import HTTPException, Request
from clerk_backend_api import (
    authenticate_request,
    AuthenticateRequestOptions,
)


def require_user(request: Request) -> str:
    secret_key = os.getenv("CLERK_SECRET_KEY")

    frontend_url = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    )

    if not secret_key:
        raise HTTPException(
            status_code=500,
            detail="Clerk secret key is not configured"
        )

    state = authenticate_request(
        request,
        AuthenticateRequestOptions(
            secret_key=secret_key,
            authorized_parties=[
                frontend_url,
                "http://localhost:5173",
            ],
            accepts_token=["session_token"],
        ),
    )

    if not state.is_signed_in:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated"
        )

    return state.payload["sub"]
