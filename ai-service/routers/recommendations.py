from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import os, json

from langchain_openai import ChatOpenAI
from langchain.schema import SystemMessage, HumanMessage
from models.database import db_cursor

router = APIRouter()

class RecommendationRequest(BaseModel):
    user_id: Optional[str] = None
    product_id: Optional[str] = None
    category: Optional[str] = None
    occasion: Optional[str] = None
    budget: Optional[float] = None
    limit: Optional[int] = 8

@router.post("/")
async def get_recommendations(req: RecommendationRequest):
    """AI-powered product recommendations"""
    try:
        products = []

        # If product_id given → find similar
        if req.product_id:
            with db_cursor() as cur:
                cur.execute(
                    """SELECT p.*, b.name AS brand_name, c.name AS category_name
                       FROM products p
                       LEFT JOIN brands b ON p.brand_id = b.id
                       LEFT JOIN categories c ON p.category_id = c.id
                       WHERE p.id = %s""",
                    (req.product_id,)
                )
                base = cur.fetchone()
                if base:
                    cur.execute(
                        """SELECT p.*, b.name AS brand_name FROM products p
                           LEFT JOIN brands b ON p.brand_id = b.id
                           WHERE p.category_id = %s AND p.id != %s AND p.is_active = true
                           ORDER BY p.rating DESC LIMIT %s""",
                        (str(base['category_id']), req.product_id, req.limit)
                    )
                    products = [dict(r) for r in cur.fetchall()]

        # If occasion given → use LLM to suggest categories then fetch
        elif req.occasion:
            llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), temperature=0.3)
            messages = [
                SystemMessage(content="You are a fashion expert. Respond ONLY with a JSON array of category slugs."),
                HumanMessage(content=f"What clothing categories are best for '{req.occasion}'? Choose from: women, men, ethnic, western, sports, accessories, footwear. Return JSON array like [\"ethnic\", \"accessories\"]")
            ]
            response = await llm.ainvoke(messages)
            try:
                text = response.content.strip().strip("```json").strip("```")
                categories = json.loads(text)
            except Exception:
                categories = ["women", "ethnic"]

            with db_cursor() as cur:
                for cat_slug in categories[:2]:
                    cur.execute(
                        """SELECT p.*, b.name AS brand_name, c.name AS category_name
                           FROM products p
                           LEFT JOIN brands b ON p.brand_id = b.id
                           LEFT JOIN categories c ON p.category_id = c.id
                           WHERE c.slug = %s AND p.is_active = true
                           AND (%s IS NULL OR p.price <= %s)
                           ORDER BY p.rating DESC LIMIT %s""",
                        (cat_slug, req.budget, req.budget, req.limit // 2)
                    )
                    products.extend([dict(r) for r in cur.fetchall()])

        # Default → top rated products
        else:
            with db_cursor() as cur:
                cur.execute(
                    """SELECT p.*, b.name AS brand_name FROM products p
                       LEFT JOIN brands b ON p.brand_id = b.id
                       WHERE p.is_active = true
                       ORDER BY p.rating DESC, p.review_count DESC LIMIT %s""",
                    (req.limit,)
                )
                products = [dict(r) for r in cur.fetchall()]

        return {"products": products[:req.limit], "total": len(products)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/outfit")
async def complete_the_outfit(req: RecommendationRequest):
    """Suggest items to complete an outfit based on a product"""
    try:
        if not req.product_id:
            raise HTTPException(status_code=400, detail="product_id required")

        with db_cursor() as cur:
            cur.execute(
                "SELECT p.*, b.name AS brand_name, c.name AS cat_name FROM products p LEFT JOIN brands b ON p.brand_id = b.id LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = %s",
                (req.product_id,)
            )
            product = dict(cur.fetchone())

        llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), temperature=0.5)
        messages = [
            SystemMessage(content="You are a fashion stylist. Respond ONLY with JSON."),
            HumanMessage(content=f"""Given this product: "{product['name']}" in category "{product['cat_name']}",
what 3 complementary items would complete this outfit?
Return JSON: {{"suggestions": [{{"category_slug": "...", "reason": "...", "style_tip": "..."}}]}}""")
        ]
        response = await llm.ainvoke(messages)
        text = response.content.strip().strip("```json").strip("```")
        suggestions = json.loads(text).get("suggestions", [])

        outfit_items = []
        with db_cursor() as cur:
            for s in suggestions:
                cur.execute(
                    """SELECT p.*, b.name AS brand_name FROM products p
                       LEFT JOIN brands b ON p.brand_id = b.id
                       LEFT JOIN categories c ON p.category_id = c.id
                       WHERE c.slug = %s AND p.is_active = true
                       ORDER BY p.rating DESC LIMIT 2""",
                    (s.get("category_slug", ""),)
                )
                items = [dict(r) for r in cur.fetchall()]
                for item in items:
                    item["style_tip"] = s.get("style_tip", "")
                    item["reason"] = s.get("reason", "")
                outfit_items.extend(items)

        return {"base_product": product, "outfit_items": outfit_items}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
