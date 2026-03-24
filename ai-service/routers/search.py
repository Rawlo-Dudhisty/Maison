from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import os

from langchain_openai import OpenAIEmbeddings
from models.database import db_cursor

router = APIRouter()

class SearchRequest(BaseModel):
    query: str
    limit: Optional[int] = 10
    category: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None

class SearchResult(BaseModel):
    id: str
    name: str
    slug: str
    price: float
    mrp: float
    brand_name: Optional[str]
    images: Optional[list]
    rating: Optional[float]
    similarity: float

def get_embeddings():
    return OpenAIEmbeddings(
        openai_api_key=os.getenv("OPENAI_API_KEY"),
        model="text-embedding-3-small"
    )

@router.post("/semantic")
async def semantic_search(req: SearchRequest):
    """Vector similarity search using pgvector"""
    try:
        embeddings = get_embeddings()
        query_vector = await embeddings.aembed_query(req.query)
        vector_str = "[" + ",".join(map(str, query_vector)) + "]"

        conditions = ["p.is_active = true", "p.embedding IS NOT NULL"]
        params = [vector_str]
        idx = 2

        if req.category:
            conditions.append(f"c.slug = ${idx}")
            params.append(req.category)
            idx += 1
        if req.min_price:
            conditions.append(f"p.price >= ${idx}")
            params.append(req.min_price)
            idx += 1
        if req.max_price:
            conditions.append(f"p.price <= ${idx}")
            params.append(req.max_price)
            idx += 1

        params.append(req.limit)
        where = " AND ".join(conditions)

        with db_cursor() as cur:
            cur.execute(
                f"""SELECT p.id, p.name, p.slug, p.price, p.mrp, p.images, p.rating,
                           b.name AS brand_name,
                           1 - (p.embedding <=> $1::vector) AS similarity
                    FROM products p
                    LEFT JOIN brands b ON p.brand_id = b.id
                    LEFT JOIN categories c ON p.category_id = c.id
                    WHERE {where}
                    ORDER BY similarity DESC
                    LIMIT ${idx}""",
                params
            )
            results = [dict(row) for row in cur.fetchall()]

        return {"results": results, "query": req.query, "total": len(results)}

    except Exception as e:
        # Fallback to text search if vector search fails
        return await text_search_fallback(req)

@router.post("/keyword")
async def keyword_search(req: SearchRequest):
    return await text_search_fallback(req)

async def text_search_fallback(req: SearchRequest):
    try:
        conditions = ["p.is_active = true"]
        params = []
        idx = 1

        if req.query:
            conditions.append(f"(p.name ILIKE ${idx} OR b.name ILIKE ${idx} OR p.description ILIKE ${idx})")
            params.append(f"%{req.query}%")
            idx += 1
        if req.category:
            conditions.append(f"c.slug = ${idx}")
            params.append(req.category)
            idx += 1
        if req.min_price:
            conditions.append(f"p.price >= ${idx}")
            params.append(req.min_price)
            idx += 1
        if req.max_price:
            conditions.append(f"p.price <= ${idx}")
            params.append(req.max_price)
            idx += 1

        params.append(req.limit)
        where = " AND ".join(conditions)

        with db_cursor() as cur:
            cur.execute(
                f"""SELECT p.id, p.name, p.slug, p.price, p.mrp, p.images, p.rating,
                           b.name AS brand_name, 1.0 AS similarity
                    FROM products p
                    LEFT JOIN brands b ON p.brand_id = b.id
                    LEFT JOIN categories c ON p.category_id = c.id
                    WHERE {where}
                    ORDER BY p.rating DESC
                    LIMIT ${idx}""",
                params
            )
            results = [dict(row) for row in cur.fetchall()]

        return {"results": results, "query": req.query, "total": len(results)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/embed-products")
async def embed_products():
    """Generate embeddings for all products (run once or on new products)"""
    try:
        embeddings = get_embeddings()
        with db_cursor() as cur:
            cur.execute(
                "SELECT id, name, description, tag FROM products WHERE embedding IS NULL AND is_active = true"
            )
            products = cur.fetchall()

        updated = 0
        for product in products:
            text = f"{product['name']}. {product['description'] or ''}. {product['tag'] or ''}"
            vector = await embeddings.aembed_query(text)
            vector_str = "[" + ",".join(map(str, vector)) + "]"
            with db_cursor() as cur:
                cur.execute(
                    "UPDATE products SET embedding = %s::vector WHERE id = %s",
                    (vector_str, str(product['id']))
                )
            updated += 1

        return {"message": f"Embedded {updated} products"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
