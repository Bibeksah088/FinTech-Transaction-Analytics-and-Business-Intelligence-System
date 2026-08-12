import uuid
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import engine, SessionLocal
from models import Customer, Merchant, Transaction, Base
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def generate_customers(num=5000):
    first_names = ["Aarav", "Vihaan", "Aditya", "Sai", "Arjun", "Zara", "Diya", "Isha", "Ananya", "Kavya", "Rahul", "Priya", "Amit", "Neha", "Rohan"]
    last_names = ["Sharma", "Patel", "Singh", "Kumar", "Gupta", "Deshmukh", "Reddy", "Rao", "Nair", "Iyer", "Joshi", "Verma"]
    cities = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune", "Kolkata", "Jaipur", "Ahmedabad", "Lucknow"]
    states = ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Telangana", "Maharashtra", "West Bengal", "Rajasthan", "Gujarat", "Uttar Pradesh"]
    
    customers = []
    for _ in range(num):
        city_idx = random.randint(0, len(cities) - 1)
        customers.append({
            "id": str(uuid.uuid4()),
            "first_name": random.choice(first_names),
            "last_name": random.choice(last_names),
            "email": f"user_{uuid.uuid4().hex[:8]}@example.com",
            "phone": f"+91{random.randint(6000000000, 9999999999)}",
            "city": cities[city_idx],
            "state": states[city_idx],
            "registration_date": datetime.now().date() - timedelta(days=random.randint(0, 365)),
            "account_type": random.choice(["Standard", "Premium"]),
            "is_active": random.random() > 0.05
        })
    return customers

def generate_merchants(num=500):
    categories = ["Food & Dining", "Shopping", "Travel", "Entertainment", "Utilities", "Healthcare", "Education", "Groceries"]
    cities = ["Mumbai", "Delhi", "Bangalore", "Chennai", "Hyderabad", "Pune", "Kolkata", "Jaipur", "Ahmedabad", "Lucknow"]
    states = ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Telangana", "Maharashtra", "West Bengal", "Rajasthan", "Gujarat", "Uttar Pradesh"]
    
    merchants = []
    for _ in range(num):
        city_idx = random.randint(0, len(cities) - 1)
        merchants.append({
            "id": str(uuid.uuid4()),
            "name": f"Merchant_{uuid.uuid4().hex[:6]}",
            "category": random.choice(categories),
            "city": cities[city_idx],
            "state": states[city_idx],
            "registration_date": datetime.now().date() - timedelta(days=random.randint(0, 730)),
            "is_verified": random.random() > 0.1
        })
    return merchants

def generate_transactions(customer_ids, merchant_ids, num=100000):
    transactions = []
    now = datetime.now()
    
    for _ in range(num):
        method_roll = random.random()
        if method_roll < 0.55:
            method = "UPI"
            amount = round(random.uniform(10, 5000), 2)
        elif method_roll < 0.75:
            method = "Wallet"
            amount = round(random.uniform(50, 10000), 2)
        elif method_roll < 0.90:
            method = "Credit Card"
            amount = round(random.uniform(500, 100000), 2)
        else:
            method = "Debit Card"
            amount = round(random.uniform(100, 50000), 2)
            
        days_ago = random.randint(0, 365)
        dt = now - timedelta(days=days_ago)
        
        is_weekend = dt.weekday() >= 5
        dt = dt.replace(hour=random.randint(0, 23), minute=random.randint(0, 59))
        
        status = "SUCCESS"
        fail_prob = 0.08
        if method == "UPI" and is_weekend and 18 <= dt.hour <= 22:
            fail_prob = 0.12
        elif method in ["Credit Card", "Debit Card"]:
            fail_prob = 0.05
            
        if random.random() < fail_prob:
            status = "FAILED"
            
        failure_reason = random.choice(["Insufficient Funds", "Network Timeout", "Invalid PIN"]) if status == "FAILED" else None
        
        transactions.append({
            "id": str(uuid.uuid4()),
            "transaction_id": f"TXN{uuid.uuid4().hex.upper()[:12]}",
            "customer_id": random.choice(customer_ids),
            "merchant_id": random.choice(merchant_ids),
            "amount": amount,
            "payment_method": method,
            "status": status,
            "transaction_date": dt,
            "category": "General",
            "failure_reason": failure_reason,
            "created_at": dt
        })
    return transactions

def check_and_generate():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        count = db.execute(text("SELECT COUNT(*) FROM customers")).scalar()
        if count == 0:
            logger.info("Database is empty. Generating synthetic data...")
            
            customers_data = generate_customers(5000)
            db.bulk_insert_mappings(Customer, customers_data)
            db.commit()
            logger.info("Inserted 5,000 customers.")
            
            merchants_data = generate_merchants(500)
            db.bulk_insert_mappings(Merchant, merchants_data)
            db.commit()
            logger.info("Inserted 500 merchants.")
            
            customer_ids = [c["id"] for c in customers_data]
            merchant_ids = [m["id"] for m in merchants_data]
            
            batch_size = 10000
            for i in range(0, 100000, batch_size):
                tx_data = generate_transactions(customer_ids, merchant_ids, num=batch_size)
                db.bulk_insert_mappings(Transaction, tx_data)
                db.commit()
                logger.info(f"Inserted {i+batch_size} / 100,000 transactions.")
                
            logger.info("Data generation complete.")
        else:
            logger.info("Database already contains data. Skipping generation.")
    except Exception as e:
        db.rollback()
        logger.error(f"Error during data generation: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    check_and_generate()
