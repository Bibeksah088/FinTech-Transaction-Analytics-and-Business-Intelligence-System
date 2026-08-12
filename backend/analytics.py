import pandas as pd
import numpy as np
from sqlalchemy.orm import Session
from sqlalchemy import text
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from datetime import datetime, timedelta

def get_kpis(db: Session):
    query = """
        SELECT 
            SUM(CASE WHEN status = 'SUCCESS' THEN amount ELSE 0 END) as total_payment_volume,
            COUNT(*) as total_transactions,
            (COUNT(CASE WHEN status = 'SUCCESS' THEN 1 END)::float / NULLIF(COUNT(*), 0)) * 100 as success_rate,
            COUNT(DISTINCT CASE WHEN transaction_date >= CURRENT_DATE - INTERVAL '30 days' THEN customer_id END) as active_customers,
            AVG(CASE WHEN status = 'SUCCESS' THEN amount END) as avg_transaction_value
        FROM transactions
    """
    result = db.execute(text(query)).fetchone()
    
    mom_query = """
        WITH monthly_stats AS (
            SELECT 
                DATE_TRUNC('month', transaction_date) as month,
                SUM(amount) as volume
            FROM transactions
            WHERE status = 'SUCCESS'
            GROUP BY 1
            ORDER BY 1 DESC
            LIMIT 2
        )
        SELECT * FROM monthly_stats;
    """
    mom_res = db.execute(text(mom_query)).fetchall()
    mom_growth = 0.0
    if len(mom_res) >= 2:
        curr_vol = mom_res[0].volume or 0
        prev_vol = mom_res[1].volume or 0
        if prev_vol > 0:
            mom_growth = ((curr_vol - prev_vol) / prev_vol) * 100
            
    return {
        "total_payment_volume": float(result.total_payment_volume or 0),
        "total_transactions": int(result.total_transactions or 0),
        "success_rate": float(result.success_rate or 0),
        "active_customers": int(result.active_customers or 0),
        "avg_transaction_value": float(result.avg_transaction_value or 0),
        "mom_growth": float(mom_growth)
    }

def get_daily_trends(db: Session, days: int = 90):
    query = f"""
        SELECT 
            DATE(transaction_date) as date,
            SUM(amount) as total_amount,
            COUNT(*) as transaction_count,
            SUM(CASE WHEN status = 'SUCCESS' THEN 1 ELSE 0 END) as success_count,
            SUM(CASE WHEN status = 'FAILED' THEN 1 ELSE 0 END) as failed_count
        FROM transactions
        WHERE transaction_date >= CURRENT_DATE - INTERVAL '{days} days'
        GROUP BY 1
        ORDER BY 1
    """
    df = pd.read_sql(text(query), db.bind)
    if df.empty:
        return []
    
    df['date'] = df['date'].astype(str)
    df['moving_avg_7d'] = df['total_amount'].rolling(window=7, min_periods=1).mean()
    # Replace NaN with None so it translates to JSON null
    df = df.replace({np.nan: None})
    
    return df.to_dict('records')

def get_payment_method_breakdown(db: Session):
    query = """
        SELECT 
            payment_method as method,
            COUNT(*) as count,
            SUM(amount) as total_amount,
            (COUNT(CASE WHEN status = 'SUCCESS' THEN 1 END)::float / NULLIF(COUNT(*), 0)) * 100 as success_rate,
            AVG(amount) as avg_amount
        FROM transactions
        GROUP BY 1
        ORDER BY total_amount DESC
    """
    result = db.execute(text(query)).fetchall()
    return [
        {
            "method": r.method,
            "count": int(r.count),
            "total_amount": float(r.total_amount or 0),
            "success_rate": float(r.success_rate or 0),
            "avg_amount": float(r.avg_amount or 0)
        } for r in result
    ]

def get_hourly_distribution(db: Session):
    query = """
        SELECT 
            EXTRACT(HOUR FROM transaction_date) as hour,
            COUNT(*) as count
        FROM transactions
        GROUP BY 1
        ORDER BY 1
    """
    result = db.execute(text(query)).fetchall()
    return [{"hour": int(r.hour), "count": int(r.count)} for r in result]

def get_customer_segments(db: Session):
    query = """
        SELECT 
            customer_id,
            EXTRACT(DAY FROM (CURRENT_DATE - MAX(transaction_date))) as recency,
            COUNT(*) as frequency,
            SUM(amount) as monetary
        FROM transactions
        WHERE status = 'SUCCESS'
        GROUP BY 1
    """
    df = pd.read_sql(text(query), db.bind)
    
    if df.empty or len(df) < 4:
        return {"distribution": [], "customers": []}
        
    features = ['recency', 'frequency', 'monetary']
    X = df[features].fillna(0)
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    kmeans = KMeans(n_clusters=4, random_state=42, n_init=10)
    df['cluster'] = kmeans.fit_predict(X_scaled)
    
    cluster_means = df.groupby('cluster')[features].mean()
    sorted_clusters = cluster_means.sort_values(by='monetary', ascending=False).index.tolist()
    labels = ['Champions', 'Loyal Customers', 'Needs Attention', 'At Risk']
    
    label_map = {cluster: labels[i] for i, cluster in enumerate(sorted_clusters)}
    df['segment_name'] = df['cluster'].map(label_map)
    
    distribution = df.groupby('segment_name').agg({
        'customer_id': 'count',
        'recency': 'mean',
        'frequency': 'mean',
        'monetary': 'mean'
    }).reset_index().rename(columns={'customer_id': 'customer_count'}).to_dict('records')
    
    customers = df[['customer_id', 'segment_name', 'recency', 'frequency', 'monetary']].head(100).rename(columns={'segment_name': 'segment'}).to_dict('records')
    
    return {
        "distribution": distribution,
        "customers": customers
    }

def get_rfm_analysis(db: Session):
    query = """
        WITH rfm_base AS (
            SELECT 
                customer_id,
                EXTRACT(DAY FROM (CURRENT_DATE - MAX(transaction_date))) as recency,
                COUNT(*) as frequency,
                SUM(amount) as monetary
            FROM transactions
            WHERE status = 'SUCCESS'
            GROUP BY 1
        ),
        rfm_scores AS (
            SELECT 
                customer_id,
                NTILE(5) OVER (ORDER BY recency DESC) as r_score,
                NTILE(5) OVER (ORDER BY frequency ASC) as f_score,
                NTILE(5) OVER (ORDER BY monetary ASC) as m_score
            FROM rfm_base
        )
        SELECT 
            customer_id,
            r_score,
            f_score,
            m_score,
            CONCAT(r_score, f_score, m_score) as rfm_score,
            (r_score + f_score + m_score) as total_score
        FROM rfm_scores
    """
    df = pd.read_sql(text(query), db.bind)
    
    if df.empty:
        return {"distribution": [], "top_customers": []}
        
    distribution = df.groupby('rfm_score').size().reset_index(name='customer_count').to_dict('records')
    top_customers = df.sort_values('total_score', ascending=False).head(50).to_dict('records')
    
    for d in top_customers:
        for k in ['r_score', 'f_score', 'm_score', 'total_score']:
            d[k] = int(d[k])
            
    return {
        "distribution": distribution,
        "top_customers": top_customers
    }

def generate_insights(db: Session):
    insights = []
    
    query1 = """
        SELECT 
            (COUNT(CASE WHEN payment_method = 'UPI' THEN 1 END)::float / NULLIF(COUNT(*), 0)) * 100 as upi_share,
            (COUNT(CASE WHEN payment_method = 'UPI' AND status = 'FAILED' AND EXTRACT(HOUR FROM transaction_date) BETWEEN 18 AND 21 THEN 1 END)::float / 
             NULLIF(COUNT(CASE WHEN payment_method = 'UPI' AND EXTRACT(HOUR FROM transaction_date) BETWEEN 18 AND 21 THEN 1 END), 0)) * 100 as upi_evening_failure_rate,
            (COUNT(CASE WHEN payment_method = 'UPI' AND status = 'FAILED' THEN 1 END)::float / NULLIF(COUNT(CASE WHEN payment_method = 'UPI' THEN 1 END), 0)) * 100 as upi_overall_failure_rate
        FROM transactions
    """
    res1 = db.execute(text(query1)).fetchone()
    if res1 and res1.upi_share is not None and res1.upi_evening_failure_rate is not None and res1.upi_overall_failure_rate is not None:
        diff = res1.upi_evening_failure_rate - res1.upi_overall_failure_rate
        insights.append({
            "type": "warning" if diff > 5 else "info",
            "title": "UPI Evening Performance",
            "description": f"UPI transactions account for {res1.upi_share:.1f}% of total volume but have a {diff:.1f}% higher failure rate during 6-9 PM.",
            "metric": f"{res1.upi_evening_failure_rate:.1f}% Failure (Evening)",
            "change_percentage": float(diff)
        })
        
    query2 = """
        SELECT
            (COUNT(CASE WHEN EXTRACT(DOW FROM transaction_date) IN (0, 6) AND status = 'FAILED' THEN 1 END)::float / 
             NULLIF(COUNT(CASE WHEN EXTRACT(DOW FROM transaction_date) IN (0, 6) THEN 1 END), 0)) * 100 as weekend_fail_rate,
            (COUNT(CASE WHEN EXTRACT(DOW FROM transaction_date) NOT IN (0, 6) AND status = 'FAILED' THEN 1 END)::float / 
             NULLIF(COUNT(CASE WHEN EXTRACT(DOW FROM transaction_date) NOT IN (0, 6) THEN 1 END), 0)) * 100 as weekday_fail_rate
        FROM transactions
    """
    res2 = db.execute(text(query2)).fetchone()
    if res2 and res2.weekend_fail_rate is not None and res2.weekday_fail_rate is not None:
        diff2 = res2.weekend_fail_rate - res2.weekday_fail_rate
        insights.append({
            "type": "warning" if diff2 > 0 else "success",
            "title": "Weekend vs Weekday Failures",
            "description": f"Weekend transaction failure rates are {abs(diff2):.1f}% {'higher' if diff2 > 0 else 'lower'} than weekdays.",
            "metric": f"{res2.weekend_fail_rate:.1f}% (Weekend)",
            "change_percentage": float(diff2)
        })

    query3 = """
        SELECT m.category, SUM(t.amount) as volume
        FROM transactions t
        JOIN merchants m ON t.merchant_id = m.id
        WHERE t.status = 'SUCCESS'
        GROUP BY 1
        ORDER BY 2 DESC
        LIMIT 1
    """
    res3 = db.execute(text(query3)).fetchone()
    if res3 and res3.volume is not None:
        insights.append({
            "type": "info",
            "title": "Top Merchant Category",
            "description": f"Top merchant category by volume is {res3.category} with ₹{res3.volume:,.2f} in transactions.",
            "metric": f"₹{res3.volume:,.2f}",
            "change_percentage": None
        })
        
    kpis = get_kpis(db)
    mom = kpis['mom_growth']
    pm_breakdown = get_payment_method_breakdown(db)
    top_method = pm_breakdown[0]['method'] if pm_breakdown else "Unknown"
    
    insights.append({
        "type": "success" if mom > 0 else "warning",
        "title": "Month-over-Month Growth",
        "description": f"Month-over-month growth is {mom:.1f}%, driven primarily by {top_method} payment method.",
        "metric": f"{mom:.1f}%",
        "change_percentage": float(mom)
    })
    
    return insights
