import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import clubs, players, competitions, content, auth, me, live, history

app = FastAPI(title="Pitchside API", version="0.1.0")

# The live frontend and local dev are always allowed; CORS_ORIGINS adds to them.
# Browsers send origins without a trailing slash, so strip any pasted one.
DEFAULT_ORIGINS = "https://pitchside-drab.vercel.app,http://localhost:5174,http://127.0.0.1:5174"
origins = f"{DEFAULT_ORIGINS},{os.getenv('CORS_ORIGINS', '')}".split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip().rstrip("/") for o in origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(clubs.router)
app.include_router(players.router)
app.include_router(competitions.router)
app.include_router(content.router)
app.include_router(auth.router)
app.include_router(me.router)
app.include_router(live.router)
app.include_router(history.router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
