from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import engine, get_db, Base
from models import (
    KPIMetrics, DailyTrend, PaymentMethodBreakdown, HourlyDistribution,
    CustomerSegmentsResponse, RFMResponse, Insight, TransactionResponse, TopMerchant,
    Transaction
)
import analytics
import data_generator
from typing import List
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="FinTech Transaction Analytics API",
    description="Production-grade analytics API for digital payment transactions",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def refresh_materialized_views():
    """Create and refresh materialized views after data is populated."""
    from database import SessionLocal
    db = SessionLocal()
    try:
        # Drop existing views if they exist, then recreate with fresh data
        views_sql = [
            "DROP MATERIALIZED VIEW IF EXISTS mv_daily_transaction_summary CASCADE",
            "DROP MATERIALIZED VIEW IF EXISTS mv_monthly_summary CASCADE",
            "DROP MATERIALIZED VIEW IF EXISTS mv_customer_rfm CASCADE",
            """
            CREATE MATERIALIZED VIEW mv_daily_transaction_summary AS
            SELECT
                DATE(transaction_date) AS transaction_day,
                payment_method,
                COUNT(*) AS total_transactions,
                COUNT(*) FILTER (WHERE status = 'SUCCESS') AS successful_transactions,
                COUNT(*) FILTER (WHERE status = 'FAILED') AS failed_transactions,
                SUM(amount) AS total_amount,
                AVG(amount) AS avg_amount,
                COUNT(DISTINCT customer_id) AS unique_customers
            FROM transactions
            GROUP BY DATE(transaction_date), payment_method
            """,
            """
            CREATE MATERIALIZED VIEW mv_monthly_summary AS
            SELECT
                DATE_TRUNC('month', transaction_date) AS transaction_month,
                COUNT(*) AS total_volume,
                SUM(amount) AS total_amount,
                CASE 
                    WHEN COUNT(*) > 0 THEN 
                        ROUND(COUNT(*) FILTER (WHERE status = 'SUCCESS')::numeric / COUNT(*) * 100, 2)
                    ELSE 0 
                END AS success_rate,
                AVG(amount) AS avg_transaction_value,
                COUNT(DISTINCT customer_id) AS unique_customers,
                COUNT(DISTINCT merchant_id) AS unique_merchants
            FROM transactions
            GROUP BY DATE_TRUNC('month', transaction_date)
            """,
            """
            CREATE MATERIALIZED VIEW mv_customer_rfm AS
            WITH rfm_base AS (
                SELECT 
                    customer_id,
                    EXTRACT(DAY FROM (NOW() - MAX(transaction_date))) AS recency,
                    COUNT(*) AS frequency,
                    SUM(amount) AS monetary
                FROM transactions
                WHERE status = 'SUCCESS'
                GROUP BY customer_id
            ),
            rfm_scores AS (
                SELECT
                    customer_id,
                    recency,
                    frequency,
                    monetary,
                    NTILE(5) OVER (ORDER BY recency DESC) AS r_score,
                    NTILE(5) OVER (ORDER BY frequency ASC) AS f_score,
                    NTILE(5) OVER (ORDER BY monetary ASC) AS m_score
                FROM rfm_base
            )
            SELECT
                customer_id,
                recency,
                frequency,
                monetary,
                r_score,
                f_score,
                m_score,
                (r_score * 100 + f_score * 10 + m_score) AS rfm_segment
            FROM rfm_scores
            """
        ]
        for sql in views_sql:
            db.execute(text(sql))
        db.commit()
        logger.info("Materialized views created/refreshed successfully.")
    except Exception as e:
        db.rollback()
        logger.error(f"Error refreshing materialized views: {e}")
    finally:
        db.close()


@app.on_event("startup")
def on_startup():
    logger.info("Starting FinTech Analytics API...")
    Base.metadata.create_all(bind=engine)
    data_generator.check_and_generate()
    refresh_materialized_views()
    logger.info("Application startup complete. Data ready.")

@app.get("/")
def health_check():
    return {"status": "ok", "service": "FinTech Transaction Analytics API"}

@app.get("/api/kpis")
def get_kpis(db: Session = Depends(get_db)):
    try:
        return analytics.get_kpis(db)
    except Exception as e:
        logger.error(f"Error fetching KPIs: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/daily")
def get_daily_transactions(db: Session = Depends(get_db)):
    try:
        return analytics.get_daily_trends(db)
    except Exception as e:
        logger.error(f"Error fetching daily trends: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/by-method")
def get_transactions_by_method(db: Session = Depends(get_db)):
    try:
        return analytics.get_payment_method_breakdown(db)
    except Exception as e:
        logger.error(f"Error fetching method breakdown: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/hourly")
def get_hourly_transactions(db: Session = Depends(get_db)):
    try:
        return analytics.get_hourly_distribution(db)
    except Exception as e:
        logger.error(f"Error fetching hourly distribution: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/customers/segments")
def get_customer_segments(db: Session = Depends(get_db)):
    try:
        return analytics.get_customer_segments(db)
    except Exception as e:
        logger.error(f"Error fetching customer segments: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/customers/rfm")
def get_customer_rfm(db: Session = Depends(get_db)):
    try:
        return analytics.get_rfm_analysis(db)
    except Exception as e:
        logger.error(f"Error fetching RFM analysis: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/insights")
def get_insights(db: Session = Depends(get_db)):
    try:
        return analytics.generate_insights(db)
    except Exception as e:
        logger.error(f"Error generating insights: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/recent")
def get_recent_transactions(db: Session = Depends(get_db)):
    try:
        transactions = db.query(Transaction).order_by(
            Transaction.transaction_date.desc()
        ).limit(50).all()
        return [
            {
                "transaction_id": t.transaction_id,
                "customer_id": t.customer_id,
                "merchant_id": t.merchant_id,
                "amount": float(t.amount),
                "payment_method": t.payment_method,
                "status": t.status,
                "transaction_date": t.transaction_date.isoformat() if t.transaction_date else None,
                "category": t.category,
                "failure_reason": t.failure_reason
            }
            for t in transactions
        ]
    except Exception as e:
        logger.error(f"Error fetching recent transactions: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/transactions/top-merchants")
def get_top_merchants(db: Session = Depends(get_db)):
    try:
        query = """
            SELECT m.id as merchant_id, m.name, m.category,
                   SUM(t.amount) as total_volume,
                   COUNT(t.id) as transaction_count
            FROM merchants m
            JOIN transactions t ON m.id = t.merchant_id
            WHERE t.status = 'SUCCESS'
            GROUP BY m.id, m.name, m.category
            ORDER BY total_volume DESC
            LIMIT 10
        """
        results = db.execute(text(query)).fetchall()
        return [
            {
                "merchant_id": r.merchant_id,
                "name": r.name,
                "category": r.category,
                "total_volume": float(r.total_volume or 0),
                "transaction_count": int(r.transaction_count or 0)
            } for r in results
        ]
    except Exception as e:
        logger.error(f"Error fetching top merchants: {e}")
        raise HTTPException(status_code=500, detail=str(e))
