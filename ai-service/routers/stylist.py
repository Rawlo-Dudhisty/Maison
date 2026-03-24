from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import os, json

from langchain_openai import ChatOpenAI
from langchain.schema import SystemMessage, HumanMessage
from langchain.chains import LLMChain
from langchain.prompts import PromptTemplate

router = APIRouter()

class StyleRequest(BaseModel):
    occasion: str
    gender: Optional[str] = "any"
    body_type: Optional[str] = None
    budget: Optional[float] = None
    preferred_colors: Optional[List[str]] = []
    style_preference: Optional[str] = None  # casual, formal, ethnic, sporty

class SizeGuideRequest(BaseModel):
    measurements: dict  # chest, waist, hips in cm
    product_type: str

class TrendRequest(BaseModel):
    category: Optional[str] = None
    season: Optional[str] = "current"

@router.post("/advice")
async def style_advice(req: StyleRequest):
    """Get personalized style advice for an occasion"""
    try:
        llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), temperature=0.8)

        context_parts = [f"Occasion: {req.occasion}"]
        if req.gender != "any": context_parts.append(f"Gender: {req.gender}")
        if req.body_type: context_parts.append(f"Body type: {req.body_type}")
        if req.budget: context_parts.append(f"Budget: ₹{req.budget}")
        if req.preferred_colors: context_parts.append(f"Preferred colors: {', '.join(req.preferred_colors)}")
        if req.style_preference: context_parts.append(f"Style preference: {req.style_preference}")

        messages = [
            SystemMessage(content="""You are Maison's expert personal stylist with 10+ years of experience in Indian and international fashion.
Provide specific, actionable style advice. Reference real fashion concepts, color theory, and body proportions.
Respond in JSON format."""),
            HumanMessage(content=f"""{chr(10).join(context_parts)}

Provide a complete style guide as JSON:
{{
  "outfit_formula": "Main outfit recommendation in 1-2 sentences",
  "key_pieces": ["piece1", "piece2", "piece3"],
  "color_palette": ["color1", "color2", "color3"],
  "fabric_tips": "Fabric recommendations",
  "accessories": ["accessory1", "accessory2"],
  "styling_tips": ["tip1", "tip2", "tip3"],
  "what_to_avoid": ["avoid1", "avoid2"],
  "celebrity_inspiration": "A celebrity known for this style"
}}""")
        ]

        response = await llm.ainvoke(messages)
        text = response.content.strip().strip("```json").strip("```")
        advice = json.loads(text)
        return {"occasion": req.occasion, "advice": advice}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/size-guide")
async def size_guide(req: SizeGuideRequest):
    """AI-powered size recommendation"""
    try:
        llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), temperature=0.1)

        messages = [
            SystemMessage(content="You are a fashion sizing expert. Respond ONLY with JSON."),
            HumanMessage(content=f"""Based on measurements {req.measurements} (in cm) for a {req.product_type},
recommend the correct size. Use Indian/international size charts.
Return: {{"recommended_size": "...", "size_label": "...", "fit_note": "...", "brand_variations": {{"loose_fit": "...", "regular_fit": "...", "slim_fit": "..."}}}}""")
        ]

        response = await llm.ainvoke(messages)
        text = response.content.strip().strip("```json").strip("```")
        return json.loads(text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/trends")
async def fashion_trends(req: TrendRequest):
    """Get current fashion trends"""
    try:
        llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), temperature=0.7)

        cat_context = f"for {req.category}" if req.category else "across all fashion"
        messages = [
            SystemMessage(content="You are a fashion trend forecaster. Respond ONLY with JSON."),
            HumanMessage(content=f"""What are the top {req.season} season fashion trends {cat_context}?
Return: {{"trends": [{{"name": "...", "description": "...", "key_pieces": [...], "how_to_style": "...", "trend_level": "rising|peak|fading"}}], "color_of_season": "...", "must_have_item": "..."}}""")
        ]

        response = await llm.ainvoke(messages)
        text = response.content.strip().strip("```json").strip("```")
        return json.loads(text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/color-match")
async def color_match(payload: dict):
    """Suggest matching colors for an outfit"""
    try:
        base_color = payload.get("color", "navy blue")
        garment = payload.get("garment", "shirt")

        llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), temperature=0.5)
        messages = [
            SystemMessage(content="You are a color theory expert in fashion. Respond ONLY with JSON."),
            HumanMessage(content=f"""I have a {base_color} {garment}. What colors pair well with it?
Return: {{"complementary": [...], "analogous": [...], "neutral_pairings": [...], "avoid": [...], "styling_note": "..."}}""")
        ]
        response = await llm.ainvoke(messages)
        text = response.content.strip().strip("```json").strip("```")
        return json.loads(text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
