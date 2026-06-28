"""
Exemplo de Backend FastAPI para Vitrine

Este é um exemplo simplificado. Você pode usar como base para implementar
o backend completo com banco de dados, autenticação, validações, etc.

Instalar:
    pip install fastapi uvicorn python-multipart pydantic

Rodar:
    uvicorn main:app --reload --host 0.0.0.0 --port 8000
"""

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from uuid import uuid4

app = FastAPI(title="Vitrine API", version="1.0.0")

# CORS para localhost (em produção, use URLs reais)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============ Models (Pydantic) ============

class ProductRequest(BaseModel):
    sku: str
    name: str
    description: str
    category: str
    sizes: List[str]
    colors: List[str]
    price: float
    promoPrice: Optional[float] = None
    costPrice: float
    quantity: int
    imageUrl: Optional[str] = None


class ProductResponse(ProductRequest):
    id: str
    isActive: bool
    createdAt: str
    updatedAt: str


class SaleRequest(BaseModel):
    productId: str
    productName: str
    productSku: str
    quantity: int
    unitPrice: float
    discount: float
    total: float
    customerName: Optional[str] = None
    paymentMethod: str
    size: Optional[str] = None
    color: Optional[str] = None
    notes: Optional[str] = None


class SaleResponse(SaleRequest):
    id: str
    createdAt: str


class DonationRequest(BaseModel):
    donorName: str
    description: str
    category: str
    monetaryValue: float = Field(ge=0)
    notes: str = ""


class DonationResponse(DonationRequest):
    id: str
    createdAt: str


class StockUpdateRequest(BaseModel):
    delta: int


class ErrorResponse(BaseModel):
    status: int
    message: str
    details: Optional[List[dict]] = None
    timestamp: str


# ============ In-Memory Storage (Substitua por banco de dados) ============

products_db: dict[str, dict] = {}
sales_db: dict[str, dict] = {}
donations_db: dict[str, dict] = {}


# ============ Products Endpoints ============

@app.get("/api/products", tags=["Products"])
async def list_products():
    """Lista todos os produtos"""
    return {"data": list(products_db.values())}


@app.get("/api/products/{product_id}", tags=["Products"])
async def get_product(product_id: str):
    """Busca um produto por ID"""
    if product_id not in products_db:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    return products_db[product_id]


@app.post("/api/products", status_code=201, tags=["Products"])
async def create_product(req: ProductRequest):
    """Cria novo produto"""
    now = datetime.now().isoformat()
    product_id = str(uuid4())
    
    product = {
        "id": product_id,
        **req.dict(),
        "isActive": True,
        "createdAt": now,
        "updatedAt": now,
    }
    
    products_db[product_id] = product
    return product


@app.put("/api/products/{product_id}", tags=["Products"])
async def update_product(product_id: str, req: ProductRequest):
    """Atualiza um produto"""
    if product_id not in products_db:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    existing = products_db[product_id]
    updated = {
        **existing,
        **req.dict(),
        "updatedAt": datetime.now().isoformat(),
    }
    
    products_db[product_id] = updated
    return updated


@app.delete("/api/products/{product_id}", status_code=204, tags=["Products"])
async def delete_product(product_id: str):
    """Deleta um produto"""
    if product_id not in products_db:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    del products_db[product_id]
    return None


@app.patch("/api/products/{product_id}/stock", tags=["Products"])
async def update_stock(product_id: str, req: StockUpdateRequest):
    """Atualiza estoque do produto (delta)"""
    if product_id not in products_db:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    
    product = products_db[product_id]
    new_quantity = max(0, product["quantity"] + req.delta)
    product["quantity"] = new_quantity
    product["updatedAt"] = datetime.now().isoformat()
    
    return product


# ============ Sales Endpoints ============

@app.get("/api/sales", tags=["Sales"])
async def list_sales():
    """Lista todas as vendas"""
    return {"data": list(sales_db.values())}


@app.post("/api/sales", status_code=201, tags=["Sales"])
async def create_sale(req: SaleRequest):
    """Registra nova venda"""
    sale_id = str(uuid4())
    
    sale = {
        "id": sale_id,
        **req.dict(),
        "createdAt": datetime.now().isoformat(),
    }
    
    sales_db[sale_id] = sale
    
    # Auto-decrement estoque (opcional)
    if req.productId in products_db:
        products_db[req.productId]["quantity"] -= req.quantity
    
    return sale


# ============ Donations Endpoints ============

@app.get("/api/donations", tags=["Donations"])
async def list_donations():
    """Lista todas as doações"""
    return {"data": list(donations_db.values())}


@app.post("/api/donations", status_code=201, tags=["Donations"])
async def create_donation(req: DonationRequest):
    """Registra nova doação"""
    donation_id = str(uuid4())
    
    donation = {
        "id": donation_id,
        **req.dict(),
        "createdAt": datetime.now().isoformat(),
    }
    
    donations_db[donation_id] = donation
    return donation


@app.delete("/api/donations/{donation_id}", status_code=204, tags=["Donations"])
async def delete_donation(donation_id: str):
    """Remove uma doação"""
    if donation_id not in donations_db:
        raise HTTPException(status_code=404, detail="Doação não encontrada")
    
    del donations_db[donation_id]
    return None


# ============ Health Check ============

@app.get("/health", tags=["Health"])
async def health_check():
    """Verifica saúde da API"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "products": len(products_db),
        "sales": len(sales_db),
        "donations": len(donations_db),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
