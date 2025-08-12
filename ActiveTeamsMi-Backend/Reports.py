from fastapi import FastAPI, HTTPException, Body, Depends, Header
from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import uuid4
from datetime import datetime, timedelta
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import os
import jwt

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = "Activeteams"
JWT_SECRET = os.getenv("JWT_SECRET", "secret")
JWT_ALGORITHM = "HS256"

client = MongoClient(MONGODB_URI)
db = client[DB_NAME]

security = HTTPBearer()

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ============================= MODELS =============================

class Contribution(BaseModel):
    id: str
    userId: str
    leaderId: Optional[str]
    type: str
    amount: float
    dateGiven: str

class BatchCreateRequest(BaseModel):
    contributions: List[Contribution]

class BatchWithIdsRequest(BaseModel):
    serviceDate: str
    createdBy: str
    contributionIds: List[str]

class BatchUpdateRequest(BaseModel):
    add: Optional[List[str]] = []
    remove: Optional[List[str]] = []

class AuthLoginRequest(BaseModel):
    username: str
    password: str

# ============================= ROUTES =============================

@app.post("/auth/login")
async def login(data: AuthLoginRequest):
    if data.username == "admin" and data.password == "admin":  # Replace with real auth
        payload = {
            "sub": data.username,
            "role": "admin",
            "exp": datetime.utcnow() + timedelta(hours=2)
        }
        token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
        return {"access_token": token}
    raise HTTPException(status_code=401, detail="Invalid credentials")

@app.get("/financial-reports/contributions")
async def get_contributions(user=Depends(verify_token)):
    contributions = list(db.contributions.find({}, {"_id": 0}))
    return contributions

@app.get("/financial-reports/batches")
async def get_batches(user=Depends(verify_token)):
    batches = list(db.batches.find({}, {"_id": 0}))
    for b in batches:
        b["contributionCount"] = len(b.get("contributions", []))
        b["totalAmount"] = sum(c.get("amount", 0) for c in b.get("contributions", []))
        b["typesIncluded"] = list(set(c.get("type") for c in b.get("contributions", [])))
    return batches

@app.get("/financial-reports/batches/{batch_id}")
async def get_batch(batch_id: str, user=Depends(verify_token)):
    batch = db.batches.find_one({"batchId": batch_id}, {"_id": 0})
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    return {
        "batchId": batch["batchId"],
        "serviceDate": batch["serviceDate"],
        "createdBy": batch.get("createdBy", {}).get("id"),
        "contributions": batch.get("contributions", [])
    }

@app.post("/financial-reports/batches")
async def create_batch(data: BatchCreateRequest, user=Depends(verify_token)):
    batch_id = f"batch_{uuid4()}"
    new_batch = {
        "batchId": batch_id,
        "serviceDate": datetime.utcnow().strftime("%Y-%m-%d"),
        "createdBy": {"id": user['sub'], "name": "Auto Generated"},
        "contributions": [c.dict() for c in data.contributions],
        "createdAt": datetime.utcnow().isoformat(),
    }
    db.batches.insert_one(new_batch)
    return new_batch["contributions"]

@app.post("/financial-reports/batches/with-contributions")
async def create_batch_with_ids(data: BatchWithIdsRequest, user=Depends(verify_token)):
    contributions = list(db.contributions.find({"id": {"$in": data.contributionIds}}, {"_id": 0}))
    batch_id = f"batch_{uuid4()}"
    batch = {
        "batchId": batch_id,
        "serviceDate": data.serviceDate,
        "createdBy": {"id": data.createdBy, "name": "Unknown"},
        "contributions": contributions,
        "createdAt": datetime.utcnow().isoformat(),
    }
    db.batches.insert_one(batch)
    return {
        "status": "success",
        "batchId": batch_id,
        "contributionsAdded": len(contributions)
    }

@app.delete("/financial-reports/batches/{batch_id}")
async def delete_batch(batch_id: str, user=Depends(verify_token)):
    batch = db.batches.find_one({"batchId": batch_id})
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")
    count = len(batch.get("contributions", []))
    db.batches.delete_one({"batchId": batch_id})
    return {
        "status": "success",
        "batchId": batch_id,
        "contributionsUnbatched": count
    }

@app.post("/financial-reports/batches/{batch_id}")
async def update_batch(batch_id: str, data: BatchUpdateRequest, user=Depends(verify_token)):
    batch = db.batches.find_one({"batchId": batch_id})
    if not batch:
        raise HTTPException(status_code=404, detail="Batch not found")

    contributions = batch.get("contributions", [])
    contributions = [c for c in contributions if c["id"] not in data.remove]

    if data.add:
        to_add = list(db.contributions.find({"id": {"$in": data.add}}, {"_id": 0}))
        existing_ids = {c["id"] for c in contributions}
        new_contributions = [c for c in to_add if c["id"] not in existing_ids]
        contributions += new_contributions

    db.batches.update_one({"batchId": batch_id}, {"$set": {"contributions": contributions}})

    return {
        "status": "success",
        "added": len(data.add),
        "removed": len(data.remove),
        "batchId": batch_id,
    }
