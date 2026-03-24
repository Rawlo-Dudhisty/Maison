from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
import os
from dotenv import load_dotenv

load_dotenv()

from routers import chat, search, recommendations, stylist

app = FastAPI(
    title="Maison AI Service",
    description="LangChain-powered AI for fashion recommendations, search, and styling",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router,            prefix="/ai/chat",            tags=["Chat"])
app.include_router(search.router,          prefix="/ai/search",          tags=["Semantic Search"])
app.include_router(recommendations.router, prefix="/ai/recommendations", tags=["Recommendations"])
app.include_router(stylist.router,         prefix="/ai/stylist",         tags=["Style Assistant"])

@app.get("/health")
def health():
    return {"status": "ok", "service": "maison-ai"}
