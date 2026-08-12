from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base
from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class Customer(Base):
    __tablename__ = "customers"
    
    id = Column(String, primary_key=True, index=True)
    first_name = Column(String)
    last_name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String, unique=True)
    city = Column(String)
    state = Column(String)
    registration_date = Column(Date)
    account_type = Column(String)
    is_active = Column(Boolean, default=True)
    
    transactions = relationship("Transaction", back_populates="customer")

class Merchant(Base):
    __tablename__ = "merchants"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    category = Column(String)
    city = Column(String)
    state = Column(String)
    registration_date = Column(Date)
    is_verified = Column(Boolean, default=False)
    
    transactions = relationship("Transaction", back_populates="merchant")

class Transaction(Base):
    __tablename__ = "transactions"
    
    id = Column(String, primary_key=True, index=True)
    transaction_id = Column(String, unique=True, index=True)
    customer_id = Column(String, ForeignKey("customers.id"))
    merchant_id = Column(String, ForeignKey("merchants.id"))
    amount = Column(Float)
    payment_method = Column(String)
    status = Column(String)
    transaction_date = Column(DateTime)
    category = Column(String)
    failure_reason = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    customer = relationship("Customer", back_populates="transactions")
    merchant = relationship("Merchant", back_populates="transactions")

# Pydantic Models for Responses
class KPIMetrics(BaseModel):
    total_payment_volume: float
    total_transactions: int
    success_rate: float
    active_customers: int
    avg_transaction_value: float
    mom_growth: float

class DailyTrend(BaseModel):
    date: str
    total_amount: float
    transaction_count: int
    success_count: int
    failed_count: int
    moving_avg_7d: Optional[float] = None

class PaymentMethodBreakdown(BaseModel):
    method: str
    count: int
    total_amount: float
    success_rate: float
    avg_amount: float

class HourlyDistribution(BaseModel):
    hour: int
    count: int

class CustomerSegment(BaseModel):
    segment_name: str
    customer_count: int
    avg_recency: float
    avg_frequency: float
    avg_monetary: float

class CustomerDetail(BaseModel):
    customer_id: str
    segment: str
    recency: float
    frequency: float
    monetary: float

class CustomerSegmentsResponse(BaseModel):
    distribution: List[CustomerSegment]
    customers: List[CustomerDetail]

class RFMSegment(BaseModel):
    rfm_score: str
    customer_count: int

class RFMCustomer(BaseModel):
    customer_id: str
    r_score: int
    f_score: int
    m_score: int
    total_score: int

class RFMResponse(BaseModel):
    distribution: List[RFMSegment]
    top_customers: List[RFMCustomer]

class Insight(BaseModel):
    type: str
    title: str
    description: str
    metric: str
    change_percentage: Optional[float]

class TransactionResponse(BaseModel):
    transaction_id: str
    customer_id: str
    merchant_id: str
    amount: float
    payment_method: str
    status: str
    transaction_date: datetime
    category: str
    failure_reason: Optional[str]

class TopMerchant(BaseModel):
    merchant_id: str
    name: str
    category: str
    total_volume: float
    transaction_count: int
