from pydantic import BaseModel
from typing import Optional
from datetime import date
from decimal import Decimal


class CustomerCreate(BaseModel):
    name: str
    email: Optional[str] = None
    segment: Optional[str] = "New"


class TransactionCreate(BaseModel):
    order_id: str
    customer_id: int
    date: date
    amount: Decimal
    status: Optional[str] = "Pending"

class BusinessProfileCreate(BaseModel):
    business_name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class BusinessProfileResponse(BusinessProfileCreate):
    id: int

    class Config:
        from_attributes = True