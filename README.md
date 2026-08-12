# FinTech Transaction Analytics & Business Intelligence System

A production-grade, full-stack data analytics and business intelligence platform simulating an internal tool used by a large digital payments company (handling UPI, Wallets, and Cards). It processes simulated large-scale transactional data to provide actionable business insights, identify trends, and analyze customer behavior.

![Dashboard Preview](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Tech Stack](https://img.shields.io/badge/Stack-React%20%7C%20FastAPI%20%7C%20PostgreSQL-blue)

## Architecture & Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React.js, Tailwind CSS, Recharts, Lucide Icons |
| **Backend** | Python, FastAPI, Pandas, Scikit-Learn |
| **Database** | PostgreSQL 15 (Normalized schema, OLAP-indexed) |
| **Deployment** | Docker Compose |

## Key Features

### 📊 SQL & Data Modeling
- Normalized PostgreSQL schema (`customers`, `merchants`, `transactions`)
- **Materialized Views** for pre-aggregated daily/monthly transaction summaries
- Advanced SQL with CTEs, Window Functions (`NTILE`, `RANK`), and complex aggregations
- RFM (Recency, Frequency, Monetary) analysis computed directly via SQL

### 📈 Large Dataset Analysis
- Python script generates **100,000+ realistic transactional records**
- Models complex real-world distributions:
  - UPI dominates high-frequency/low-value transactions (55%)
  - Higher failure rates on weekends and evening hours
  - Credit cards used for higher-value transactions

### 🧠 Quantitative Analysis & Segmentation
- **RFM Scoring** via SQL with NTILE window functions
- **K-Means Clustering** (Scikit-learn) segments customers into actionable cohorts:
  - Champions, Loyal Customers, At Risk, Needs Attention
- StandardScaler normalization for unbiased clustering

### 📱 Interactive Dashboards
- Premium dark-themed UI with glassmorphism effects
- **KPI Cards**: Total Payment Volume, Success Rate, MoM Growth, Active Customers
- **Charts**: Area, Bar, Donut, Line, and Radar visualizations
- **AI Business Insights**: Automated anomaly detection and pattern analysis
- Fully responsive design (mobile, tablet, desktop)

## How to Run

### Prerequisites
- Docker & Docker Compose installed

### Quick Start
```bash
# Clone the repository
git clone <repo-url>
cd phonep

# Build and start all services
docker-compose up --build
```

### Access Points
| Service | URL |
|---------|-----|
| **Dashboard** | http://localhost:3000 |
| **API Docs** | http://localhost:8000/docs |
| **Health Check** | http://localhost:8000/ |

### API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/kpis` | Key Performance Indicators |
| `GET /api/transactions/daily` | Daily transaction trends with 7-day moving average |
| `GET /api/transactions/by-method` | Breakdown by payment method |
| `GET /api/transactions/hourly` | Hourly transaction distribution |
| `GET /api/customers/segments` | K-Means customer segments |
| `GET /api/customers/rfm` | RFM analysis scores |
| `GET /api/insights` | AI-generated business insights |
| `GET /api/transactions/recent` | Recent transactions (paginated) |
| `GET /api/transactions/top-merchants` | Top merchants by volume |

## Project Structure
```
├── docker-compose.yml
├── README.md
├── init_scripts/
│   └── init.sql              # Database schema & indexes
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py               # FastAPI app with all endpoints
│   ├── database.py            # SQLAlchemy connection setup
│   ├── models.py              # ORM models & Pydantic schemas
│   ├── analytics.py           # RFM, K-Means, insights engine
│   └── data_generator.py      # Synthetic data generation
└── frontend/
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        └── components/
            ├── Sidebar.jsx
            ├── KPICards.jsx
            ├── TransactionCharts.jsx
            ├── CustomerSegments.jsx
            ├── InsightsPanel.jsx
            └── TransactionTable.jsx
```

## Notes
- First startup may take 2-3 minutes as the data generator populates 100K+ records
- Data persists via Docker volume (`pgdata`) between restarts
- To reset data: `docker-compose down -v && docker-compose up --build`
