from fastapi import APIRouter, Query
from typing import Optional, Dict
from pydantic import BaseModel
from app.agents.graph import graph

router = APIRouter()

class ChatRequest(BaseModel):
    query: str
    provider: Optional[str] = None
    model: Optional[str] = None
    api_keys: Optional[Dict[str, str]] = None

@router.post("/chat")
def chat(
    request: Optional[ChatRequest] = None,
    query: Optional[str] = Query(None)
):
    req_query = query
    provider = None
    model = None
    api_keys = {}

    if request:
        req_query = request.query
        provider = request.provider
        model = request.model
        api_keys = request.api_keys or {}

    if not req_query:
        return {"error": "Query is required."}

    result = graph.invoke({
        "query": req_query,
        "provider": provider,
        "model": model,
        "api_keys": api_keys
    })

    return {
        "query": req_query,
        "plan": result.get("plan"),
        "research": result.get("research"),
        "answer": result.get("answer"),
        "review": result.get("review")
    }