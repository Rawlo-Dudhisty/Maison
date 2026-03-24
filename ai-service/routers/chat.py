from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
import json, os

from langchain_openai import ChatOpenAI
from langchain_anthropic import ChatAnthropic
from langchain.memory import ConversationBufferWindowMemory
from langchain.chains import ConversationChain
from langchain.prompts import ChatPromptTemplate, MessagesPlaceholder, SystemMessagePromptTemplate, HumanMessagePromptTemplate
from langchain.schema import HumanMessage, AIMessage

from models.database import db_cursor

router = APIRouter()

SYSTEM_PROMPT = """You are Maison's AI Fashion Assistant — an expert personal stylist and shopping companion.
You help customers:
- Find the perfect outfit for any occasion (wedding, office, casual, party, gym)
- Suggest products from our catalogue based on preferences
- Provide styling tips, outfit combinations, and trend advice
- Answer questions about sizes, fit, fabric, and care instructions
- Help compare products and make purchase decisions

When recommending products, always mention:
- Product name and brand
- Why it suits the customer's need
- Price range
- How to style it

Be warm, enthusiastic, and knowledgeable. Use fashion terminology naturally.
Keep responses concise (2-4 sentences per point) but complete.
"""

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None
    history: Optional[List[ChatMessage]] = []
    user_context: Optional[dict] = {}

class ChatResponse(BaseModel):
    reply: str
    products: Optional[List[dict]] = []
    session_id: Optional[str] = None

def get_llm(model: str = "gpt-4o-mini"):
    if "claude" in model:
        return ChatAnthropic(
            model=model,
            anthropic_api_key=os.getenv("ANTHROPIC_API_KEY"),
            temperature=0.7,
            max_tokens=1024,
        )
    return ChatOpenAI(
        model=model,
        openai_api_key=os.getenv("OPENAI_API_KEY"),
        temperature=0.7,
        max_tokens=1024,
        streaming=True,
    )

def build_messages(history: List[ChatMessage], new_message: str):
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for msg in history[-10:]:  # last 10 messages for context
        messages.append({"role": msg.role, "content": msg.content})
    messages.append({"role": "user", "content": new_message})
    return messages

def extract_product_keywords(message: str) -> List[str]:
    keywords = []
    fashion_terms = ["dress", "shirt", "jeans", "saree", "kurta", "shoes", "bag",
                     "leggings", "blazer", "top", "skirt", "hoodie", "sneakers"]
    for term in fashion_terms:
        if term in message.lower():
            keywords.append(term)
    return keywords

def search_products_for_chat(keywords: List[str]) -> List[dict]:
    if not keywords:
        return []
    try:
        with db_cursor() as cur:
            placeholders = " OR ".join([f"p.name ILIKE %s" for _ in keywords])
            params = [f"%{kw}%" for kw in keywords]
            cur.execute(
                f"""SELECT p.id, p.name, p.slug, p.price, p.mrp, p.images, p.rating, p.tag,
                           b.name AS brand_name
                    FROM products p LEFT JOIN brands b ON p.brand_id = b.id
                    WHERE ({placeholders}) AND p.is_active = true
                    ORDER BY p.rating DESC LIMIT 4""",
                params
            )
            return [dict(row) for row in cur.fetchall()]
    except Exception as e:
        print(f"DB error: {e}")
        return []

@router.post("/", response_model=ChatResponse)
async def chat(req: ChatRequest):
    try:
        llm = get_llm()
        messages = build_messages(req.history, req.message)

        # Convert to LangChain message format
        lc_messages = []
        for msg in messages:
            if msg["role"] == "system":
                from langchain.schema import SystemMessage
                lc_messages.append(SystemMessage(content=msg["content"]))
            elif msg["role"] == "user":
                lc_messages.append(HumanMessage(content=msg["content"]))
            elif msg["role"] == "assistant":
                lc_messages.append(AIMessage(content=msg["content"]))

        response = await llm.ainvoke(lc_messages)
        reply = response.content

        # Search for relevant products mentioned
        keywords = extract_product_keywords(req.message)
        products = search_products_for_chat(keywords)

        # Save to DB if session exists
        if req.session_id:
            try:
                with db_cursor() as cur:
                    cur.execute(
                        "INSERT INTO chat_messages (session_id, role, content) VALUES (%s, %s, %s)",
                        (req.session_id, "user", req.message)
                    )
                    cur.execute(
                        "INSERT INTO chat_messages (session_id, role, content) VALUES (%s, %s, %s)",
                        (req.session_id, "assistant", reply)
                    )
            except Exception as e:
                print(f"Failed to save chat: {e}")

        return ChatResponse(reply=reply, products=products, session_id=req.session_id)

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stream")
async def chat_stream(req: ChatRequest):
    """Streaming chat response"""
    try:
        llm = get_llm()
        messages = build_messages(req.history, req.message)

        lc_messages = []
        for msg in messages:
            if msg["role"] == "system":
                from langchain.schema import SystemMessage
                lc_messages.append(SystemMessage(content=msg["content"]))
            elif msg["role"] == "user":
                lc_messages.append(HumanMessage(content=msg["content"]))
            elif msg["role"] == "assistant":
                lc_messages.append(AIMessage(content=msg["content"]))

        async def generate():
            async for chunk in llm.astream(lc_messages):
                if chunk.content:
                    yield f"data: {json.dumps({'token': chunk.content})}\n\n"
            yield "data: [DONE]\n\n"

        return StreamingResponse(generate(), media_type="text/event-stream")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
