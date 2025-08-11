import os
import json
import asyncio
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from motor.motor_asyncio import AsyncIOMotorClient
import requests
import uuid
from contextlib import asynccontextmanager

# Database Models
class User(BaseModel):
    id: str
    name: str
    email: EmailStr
    phone: str
    risk_profile: Optional[str] = "moderate"
    kyc_status: str = "pending"
    created_at: datetime

class MutualFund(BaseModel):
    scheme_code: str
    scheme_name: str
    nav: float
    date: str
    fund_house: str
    category: str
    description: Optional[str] = ""
    minimum_investment: float = 500
    expense_ratio: Optional[float] = None
    risk_rating: Optional[str] = "moderate"
    returns_1y: Optional[float] = None
    returns_3y: Optional[float] = None
    returns_5y: Optional[float] = None

class Investment(BaseModel):
    id: str
    user_id: str
    scheme_code: str
    scheme_name: str
    investment_type: str  # "lumpsum" or "sip"
    amount: float
    nav: float
    units: float
    status: str = "completed"
    payment_method: str
    transaction_date: datetime
    sip_frequency: Optional[str] = None  # "monthly", "quarterly"
    sip_duration: Optional[int] = None  # months

class SIPCalculatorRequest(BaseModel):
    monthly_investment: float
    duration_years: int
    expected_return: float

class Portfolio(BaseModel):
    user_id: str
    total_invested: float
    current_value: float
    total_returns: float
    return_percentage: float
    investments: List[Investment]

# Global variables for caching
funds_cache = []
last_cache_update = None
CACHE_DURATION = timedelta(hours=1)

# Startup event to load mutual funds data
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await load_mutual_funds_data()
    yield
    # Shutdown
    pass

app = FastAPI(title="Mutual Fund App API", lifespan=lifespan)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.environ.get("DB_NAME", "mutual_fund_app")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

async def load_mutual_funds_data():
    """Load mutual funds data from AMFI API and cache it"""
    global funds_cache, last_cache_update
    
    try:
        print("Loading mutual funds data from AMFI...")
        response = requests.get("https://www.amfiindia.com/spages/NAVAll.txt", timeout=30)
        
        if response.status_code == 200:
            lines = response.text.split('\n')
            funds_cache = []
            current_category = ""
            current_fund_house = ""
            
            for line in lines:
                line = line.strip()
                if not line or line.startswith('Scheme Code'):
                    continue
                    
                # Check if it's a category line
                if line.startswith('Open Ended Schemes'):
                    current_category = line
                    continue
                elif line.endswith('Mutual Fund') or line.endswith('Fund'):
                    current_fund_house = line
                    continue
                
                # Parse fund data
                if ';' in line:
                    parts = line.split(';')
                    if len(parts) >= 5:
                        try:
                            scheme_code = parts[0].strip()
                            scheme_name = parts[3].strip()
                            nav = float(parts[4].strip())
                            date = parts[5].strip() if len(parts) > 5 else ""
                            
                            if scheme_code and scheme_name and nav > 0:
                                fund = MutualFund(
                                    scheme_code=scheme_code,
                                    scheme_name=scheme_name,
                                    nav=nav,
                                    date=date,
                                    fund_house=current_fund_house,
                                    category=current_category,
                                    minimum_investment=500,
                                    expense_ratio=1.5,
                                    risk_rating="moderate",
                                    returns_1y=12.5,
                                    returns_3y=15.2,
                                    returns_5y=18.7
                                )
                                funds_cache.append(fund)
                        except (ValueError, IndexError):
                            continue
            
            last_cache_update = datetime.now()
            print(f"Loaded {len(funds_cache)} mutual funds")
        else:
            print("Failed to fetch data from AMFI, using sample data")
            await load_sample_data()
            
    except Exception as e:
        print(f"Error loading mutual funds data: {e}")
        await load_sample_data()

async def load_sample_data():
    """Load sample mutual funds data when API fails"""
    global funds_cache
    
    sample_funds = [
        {
            "scheme_code": "120503",
            "scheme_name": "SBI Blue Chip Fund - Direct Plan - Growth",
            "nav": 78.45,
            "date": "11-Aug-2025",
            "fund_house": "SBI Mutual Fund",
            "category": "Open Ended Schemes(Equity Scheme - Large Cap Fund)",
            "minimum_investment": 1000,
            "expense_ratio": 0.95,
            "risk_rating": "moderate",
            "returns_1y": 15.2,
            "returns_3y": 18.5,
            "returns_5y": 14.8
        },
        {
            "scheme_code": "120505",
            "scheme_name": "HDFC Top 100 Fund - Direct Plan - Growth",
            "nav": 892.31,
            "date": "11-Aug-2025",
            "fund_house": "HDFC Mutual Fund",
            "category": "Open Ended Schemes(Equity Scheme - Large Cap Fund)",
            "minimum_investment": 5000,
            "expense_ratio": 1.05,
            "risk_rating": "moderate",
            "returns_1y": 16.8,
            "returns_3y": 19.2,
            "returns_5y": 16.1
        },
        {
            "scheme_code": "120506",
            "scheme_name": "ICICI Prudential Value Discovery Fund - Direct Plan - Growth",
            "nav": 156.78,
            "date": "11-Aug-2025", 
            "fund_house": "ICICI Prudential Mutual Fund",
            "category": "Open Ended Schemes(Equity Scheme - Mid Cap Fund)",
            "minimum_investment": 5000,
            "expense_ratio": 1.15,
            "risk_rating": "high",
            "returns_1y": 22.3,
            "returns_3y": 24.7,
            "returns_5y": 18.9
        }
    ]
    
    funds_cache = [MutualFund(**fund) for fund in sample_funds]

async def get_cached_funds():
    """Get cached funds, refresh if needed"""
    global funds_cache, last_cache_update
    
    if not last_cache_update or datetime.now() - last_cache_update > CACHE_DURATION:
        await load_mutual_funds_data()
    
    return funds_cache

# API Endpoints

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "funds_count": len(funds_cache)}

@app.get("/api/funds", response_model=List[MutualFund])
async def get_mutual_funds(
    category: Optional[str] = None,
    fund_house: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(50, le=200),
    offset: int = Query(0, ge=0)
):
    """Get mutual funds with filtering and pagination"""
    funds = await get_cached_funds()
    
    # Apply filters
    if category:
        funds = [f for f in funds if category.lower() in f.category.lower()]
    
    if fund_house:
        funds = [f for f in funds if fund_house.lower() in f.fund_house.lower()]
    
    if search:
        search = search.lower()
        funds = [f for f in funds if search in f.scheme_name.lower() or search in f.fund_house.lower()]
    
    # Apply pagination
    total_funds = funds[offset:offset + limit]
    return total_funds

@app.get("/api/funds/{scheme_code}", response_model=MutualFund)
async def get_fund_details(scheme_code: str):
    """Get specific fund details"""
    funds = await get_cached_funds()
    fund = next((f for f in funds if f.scheme_code == scheme_code), None)
    
    if not fund:
        raise HTTPException(status_code=404, detail="Fund not found")
    
    return fund

@app.get("/api/categories")
async def get_categories():
    """Get available fund categories"""
    funds = await get_cached_funds()
    categories = list(set(fund.category for fund in funds if fund.category))
    return {"categories": categories}

@app.get("/api/fund-houses")
async def get_fund_houses():
    """Get available fund houses"""
    funds = await get_cached_funds()
    fund_houses = list(set(fund.fund_house for fund in funds if fund.fund_house))
    return {"fund_houses": fund_houses}

@app.post("/api/users")
async def create_user(user_data: dict):
    """Create a new user"""
    user = User(
        id=str(uuid.uuid4()),
        name=user_data["name"],
        email=user_data["email"],
        phone=user_data["phone"],
        risk_profile=user_data.get("risk_profile", "moderate"),
        kyc_status="pending",
        created_at=datetime.now()
    )
    
    await db.users.insert_one(user.model_dump())
    return {"message": "User created successfully", "user_id": user.id}

@app.post("/api/invest")
async def make_investment(investment_data: dict):
    """Make an investment (mock)"""
    funds = await get_cached_funds()
    fund = next((f for f in funds if f.scheme_code == investment_data["scheme_code"]), None)
    
    if not fund:
        raise HTTPException(status_code=404, detail="Fund not found")
    
    units = investment_data["amount"] / fund.nav
    
    investment = Investment(
        id=str(uuid.uuid4()),
        user_id=investment_data["user_id"],
        scheme_code=fund.scheme_code,
        scheme_name=fund.scheme_name,
        investment_type=investment_data["investment_type"],
        amount=investment_data["amount"],
        nav=fund.nav,
        units=units,
        payment_method=investment_data.get("payment_method", "UPI"),
        transaction_date=datetime.now(),
        sip_frequency=investment_data.get("sip_frequency"),
        sip_duration=investment_data.get("sip_duration")
    )
    
    await db.investments.insert_one(investment.model_dump())
    
    return {
        "message": "Investment successful",
        "investment_id": investment.id,
        "units_allotted": round(units, 4),
        "nav": fund.nav
    }

@app.post("/api/sip-calculator")
async def calculate_sip(calc_data: SIPCalculatorRequest):
    """Calculate SIP returns"""
    monthly_investment = calc_data.monthly_investment
    duration_months = calc_data.duration_years * 12
    monthly_return = calc_data.expected_return / 100 / 12
    
    # Calculate future value using SIP formula
    future_value = monthly_investment * (((1 + monthly_return) ** duration_months - 1) / monthly_return) * (1 + monthly_return)
    total_invested = monthly_investment * duration_months
    total_returns = future_value - total_invested
    
    return {
        "monthly_investment": monthly_investment,
        "duration_years": calc_data.duration_years,
        "expected_return": calc_data.expected_return,
        "total_invested": round(total_invested, 2),
        "future_value": round(future_value, 2),
        "total_returns": round(total_returns, 2),
        "return_percentage": round((total_returns / total_invested) * 100, 2)
    }

@app.get("/api/portfolio/{user_id}")
async def get_user_portfolio(user_id: str):
    """Get user portfolio"""
    investments = []
    cursor = db.investments.find({"user_id": user_id})
    
    async for investment in cursor:
        investments.append(Investment(**investment))
    
    if not investments:
        return Portfolio(
            user_id=user_id,
            total_invested=0,
            current_value=0,
            total_returns=0,
            return_percentage=0,
            investments=[]
        )
    
    # Calculate portfolio metrics
    total_invested = sum(inv.amount for inv in investments)
    
    # Mock current value calculation (in real app, use current NAV)
    current_value = total_invested * 1.12  # Assuming 12% return
    total_returns = current_value - total_invested
    return_percentage = (total_returns / total_invested) * 100 if total_invested > 0 else 0
    
    portfolio = Portfolio(
        user_id=user_id,
        total_invested=round(total_invested, 2),
        current_value=round(current_value, 2),
        total_returns=round(total_returns, 2),
        return_percentage=round(return_percentage, 2),
        investments=investments
    )
    
    return portfolio

@app.get("/api/recommendations/{user_id}")
async def get_fund_recommendations(user_id: str):
    """Get fund recommendations based on user profile"""
    # In a real app, this would use ML/AI for personalized recommendations
    funds = await get_cached_funds()
    
    # Simple recommendation logic based on returns
    top_performers = sorted(funds, key=lambda x: x.returns_1y or 0, reverse=True)[:10]
    
    return {
        "message": "Top performing funds recommended for you",
        "recommendations": top_performers
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)