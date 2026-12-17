from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from datetime import date, timedelta
from typing import Optional

from database import SessionLocal
from models import Customer, Transaction, BusinessProfile
from schemas import (
    CustomerCreate,
    TransactionCreate,
    BusinessProfileCreate,
    BusinessProfileResponse
)
# --------------------------------------------------
# 1. CREATE FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="InsightBoard API",
    description="Business Analytics Dashboard Backend",
    version="1.0.0"
)


# --------------------------------------------------
# 2. CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# 3. DATABASE SESSION
# --------------------------------------------------

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --------------------------------------------------
# 4. HOME AND HEALTH ENDPOINTS
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to InsightBoard API",
        "status": "Backend is running"
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


# --------------------------------------------------
# 5. CUSTOMER ENDPOINTS
# --------------------------------------------------

@app.get("/api/customers")
def get_customers(db: Session = Depends(get_db)):
    return db.query(Customer).all()


@app.post("/api/customers")
def create_customer(
    customer: CustomerCreate,
    db: Session = Depends(get_db)
):
    new_customer = Customer(
        name=customer.name,
        email=customer.email,
        segment=customer.segment
    )

    db.add(new_customer)
    db.commit()
    db.refresh(new_customer)

    return {
        "message": "Customer created successfully",
        "customer": {
            "id": new_customer.id,
            "name": new_customer.name,
            "email": new_customer.email,
            "segment": new_customer.segment
        }
    }


# --------------------------------------------------
# 6. TRANSACTION ENDPOINTS
# --------------------------------------------------

@app.post("/api/transactions")
def create_transaction(
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):
    new_transaction = Transaction(
        order_id=transaction.order_id,
        customer_id=transaction.customer_id,
        date=transaction.date,
        amount=transaction.amount,
        status=transaction.status
    )

    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)

    return {
        "message": "Transaction created successfully",
        "transaction": {
            "id": new_transaction.id,
            "order_id": new_transaction.order_id,
            "customer_id": new_transaction.customer_id,
            "date": new_transaction.date,
            "amount": float(new_transaction.amount),
            "status": new_transaction.status
        }
    }


@app.get("/api/transactions")
def get_transactions(db: Session = Depends(get_db)):

    results = (
        db.query(Transaction, Customer)
        .join(Customer, Transaction.customer_id == Customer.id)
        .all()
    )

    return [
        {
            "id": transaction.id,
            "order_id": transaction.order_id,
            "customer_id": transaction.customer_id,
            "customer_name": customer.name,
            "date": transaction.date,
            "amount": float(transaction.amount),
            "status": transaction.status
        }
        for transaction, customer in results
    ]


@app.put("/api/transactions/{transaction_id}")
def update_transaction(
    transaction_id: int,
    transaction: TransactionCreate,
    db: Session = Depends(get_db)
):
    existing_transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if existing_transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    # Check whether the selected customer exists
    existing_customer = db.query(Customer).filter(
        Customer.id == transaction.customer_id
    ).first()

    if existing_customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    existing_transaction.order_id = transaction.order_id
    existing_transaction.customer_id = transaction.customer_id
    existing_transaction.date = transaction.date
    existing_transaction.amount = transaction.amount
    existing_transaction.status = transaction.status

    db.commit()
    db.refresh(existing_transaction)

    return {
        "message": "Transaction updated successfully",
        "transaction": {
            "id": existing_transaction.id,
            "order_id": existing_transaction.order_id,
            "customer_id": existing_transaction.customer_id,
            "date": existing_transaction.date,
            "amount": float(existing_transaction.amount),
            "status": existing_transaction.status
        }
    }


@app.delete("/api/transactions/{transaction_id}")
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db)
):
    existing_transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id
    ).first()

    if existing_transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    db.delete(existing_transaction)
    db.commit()

    return {
        "message": "Transaction deleted successfully",
        "transaction_id": transaction_id
    }



# --------------------------------------------------
# 7. COMMON DATE RANGE FUNCTION
# --------------------------------------------------

def get_period_details(period: str):

    today = date.today()

    if period == "week":

        start_date = today - timedelta(days=today.weekday())
        end_date = start_date + timedelta(days=7)

        labels = [
            "Mon", "Tue", "Wed", "Thu",
            "Fri", "Sat", "Sun"
        ]

    elif period == "month":

        start_date = date(today.year, today.month, 1)

        if today.month == 12:
            end_date = date(today.year + 1, 1, 1)
        else:
            end_date = date(today.year, today.month + 1, 1)

        labels = [
            "Week 1", "Week 2", "Week 3",
            "Week 4", "Week 5"
        ]

    elif period == "year":

        start_date = date(today.year, 1, 1)
        end_date = date(today.year + 1, 1, 1)

        labels = [
            "Jan", "Feb", "Mar", "Apr",
            "May", "Jun", "Jul", "Aug",
            "Sep", "Oct", "Nov", "Dec"
        ]

    else:
        raise HTTPException(
            status_code=400,
            detail="Invalid period. Use week, month or year."
        )

    return start_date, end_date, labels


# --------------------------------------------------
# 8. DASHBOARD ANALYTICS
# --------------------------------------------------

@app.get("/api/analytics")
def get_analytics(
    period: str = "month",
    db: Session = Depends(get_db)
):

    start_date, end_date, _ = get_period_details(period)

    query = db.query(Transaction).filter(
        Transaction.date >= start_date,
        Transaction.date < end_date
    )

    total_orders = query.count()

    completed_transactions = query.filter(
        Transaction.status == "Completed"
    )

    revenue = (
        completed_transactions
        .with_entities(
            func.coalesce(func.sum(Transaction.amount), 0)
        )
        .scalar()
    )

    completed_orders = completed_transactions.count()

    total_customers = (
        query
        .with_entities(
            func.count(func.distinct(Transaction.customer_id))
        )
        .scalar()
    )

    average_order_value = (
        float(revenue) / completed_orders
        if completed_orders > 0 else 0
    )

    return {
        "period": period,
        "revenue": float(revenue),
        "orders": total_orders,
        "customers": total_customers,
        "average": round(average_order_value, 2)
    }


# --------------------------------------------------
# 9. REVENUE CHART DATA
# --------------------------------------------------

@app.get("/api/analytics/revenue")
def get_revenue_chart(
    period: str = "month",
    db: Session = Depends(get_db)
):

    start_date, end_date, labels = get_period_details(period)

    transactions = db.query(Transaction).filter(
        Transaction.date >= start_date,
        Transaction.date < end_date,
        Transaction.status == "Completed"
    ).all()

    revenue_by_period = {
        label: 0.0 for label in labels
    }

    for transaction in transactions:

        if period == "week":
            label = labels[transaction.date.weekday()]

        elif period == "month":
            week_number = (transaction.date.day - 1) // 7
            label = labels[week_number]

        else:
            label = labels[transaction.date.month - 1]

        revenue_by_period[label] += float(transaction.amount)

    return {
        "period": period,
        "data": [
            {
                "label": label,
                "revenue": revenue_by_period[label]
            }
            for label in labels
        ]
    }


# --------------------------------------------------
# 10. SALES CHART DATA
# --------------------------------------------------

@app.get("/api/analytics/sales")
def get_sales_chart(
    period: str = "month",
    db: Session = Depends(get_db)
):

    start_date, end_date, labels = get_period_details(period)

    transactions = db.query(Transaction).filter(
        Transaction.date >= start_date,
        Transaction.date < end_date,
        Transaction.status == "Completed"
    ).all()

    sales_by_period = {
        label: 0 for label in labels
    }

    for transaction in transactions:

        if period == "week":
            label = labels[transaction.date.weekday()]

        elif period == "month":
            week_number = (transaction.date.day - 1) // 7
            label = labels[week_number]

        else:
            label = labels[transaction.date.month - 1]

        sales_by_period[label] += 1

    return {
        "period": period,
        "data": [
            {
                "label": label,
                "sales": sales_by_period[label]
            }
            for label in labels
        ]
    }


@app.put("/api/customers/{customer_id}")
def update_customer(
    customer_id: int,
    customer: CustomerCreate,
    db: Session = Depends(get_db)
):
    existing_customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if existing_customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    existing_customer.name = customer.name
    existing_customer.email = customer.email
    existing_customer.segment = customer.segment

    db.commit()
    db.refresh(existing_customer)

    return existing_customer


@app.delete("/api/customers/{customer_id}")
def delete_customer(
    customer_id: int,
    db: Session = Depends(get_db)
):
    existing_customer = db.query(Customer).filter(
        Customer.id == customer_id
    ).first()

    if existing_customer is None:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    # Prevent deleting customers who have existing transactions
    existing_transactions = db.query(Transaction).filter(
        Transaction.customer_id == customer_id
    ).first()

    if existing_transactions:
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a customer with existing transactions"
        )

    db.delete(existing_customer)
    db.commit()

    return {
        "message": "Customer deleted successfully",
        "customer_id": customer_id
    }


# --------------------------------------------------
# 11. CUSTOMER PERFORMANCE ANALYTICS
# --------------------------------------------------

@app.get("/api/analytics/customers")
def get_customer_analytics(
    limit: int = 5,
    db: Session = Depends(get_db)
):
    results = (
        db.query(
            Customer.id,
            Customer.name,
            Customer.segment,
            func.count(Transaction.id).label("total_orders"),

            func.sum(
                case(
                    (Transaction.status == "Completed", 1),
                    else_=0
                )
            ).label("completed_orders"),

            func.coalesce(
                func.sum(
                    case(
                        (
                            Transaction.status == "Completed",
                            Transaction.amount
                        ),
                        else_=0
                    )
                ),
                0
            ).label("total_revenue")
        )
        .outerjoin(
            Transaction,
            Customer.id == Transaction.customer_id
        )
        .group_by(
            Customer.id,
            Customer.name,
            Customer.segment
        )
        .order_by(
            func.coalesce(
                func.sum(
                    case(
                        (
                            Transaction.status == "Completed",
                            Transaction.amount
                        ),
                        else_=0
                    )
                ),
                0
            ).desc()
        )
        .limit(max(1, min(limit, 20)))
        .all()
    )

    return [
        {
            "customer_id": row.id,
            "customer_name": row.name,
            "segment": row.segment,
            "total_orders": row.total_orders,
            "completed_orders": row.completed_orders,
            "total_revenue": float(row.total_revenue),
            "average_order_value": round(
                float(row.total_revenue) / row.completed_orders,
                2
            ) if row.completed_orders else 0
        }
        for row in results
    ]

# --------------------------------------------------
# 12. TRANSACTION STATUS ANALYTICS
# --------------------------------------------------

@app.get("/api/analytics/status")
def get_transaction_status_analytics(
    db: Session = Depends(get_db)
):
    total_transactions = db.query(Transaction).count()

    results = (
        db.query(
            Transaction.status,
            func.count(Transaction.id).label("total_transactions"),
            func.coalesce(
                func.sum(Transaction.amount), 0
            ).label("total_amount")
        )
        .group_by(Transaction.status)
        .all()
    )

    return [
        {
            "status": row.status,
            "total_transactions": row.total_transactions,
            "total_amount": float(row.total_amount),
            "percentage": round(
                (row.total_transactions / total_transactions) * 100, 2
            ) if total_transactions else 0
        }
        for row in results
    ]


# --------------------------------------------------
# 13. CUSTOMER SEGMENT ANALYTICS
# --------------------------------------------------

@app.get("/api/analytics/segments")
def get_segment_analytics(
    db: Session = Depends(get_db)
):
    results = (
        db.query(
            Customer.segment,
            func.count(func.distinct(Customer.id)).label("total_customers"),

            func.count(
                case(
                    (Transaction.status == "Completed", Transaction.id),
                    else_=None
                )
            ).label("completed_orders"),

            func.coalesce(
                func.sum(
                    case(
                        (
                            Transaction.status == "Completed",
                            Transaction.amount
                        ),
                        else_=0
                    )
                ),
                0
            ).label("total_revenue")
        )
        .outerjoin(
            Transaction,
            Customer.id == Transaction.customer_id
        )
        .group_by(Customer.segment)
        .all()
    )

    return [
        {
            "segment": row.segment,
            "total_customers": row.total_customers,
            "completed_orders": row.completed_orders,
            "total_revenue": float(row.total_revenue),
            "average_revenue_per_customer": round(
                float(row.total_revenue) / row.total_customers,
                2
            ) if row.total_customers else 0
        }
        for row in results
    ]

# --------------------------------------------------
# 14. BUSINESS PROFILE
# --------------------------------------------------

@app.get(
    "/api/business-profile",
    response_model=Optional[BusinessProfileResponse]
)
def get_business_profile(db: Session = Depends(get_db)):

    profile = db.query(BusinessProfile).first()

    return profile


@app.put(
    "/api/business-profile",
    response_model=BusinessProfileResponse
)
def save_business_profile(
    profile_data: BusinessProfileCreate,
    db: Session = Depends(get_db)
):

    profile = db.query(BusinessProfile).first()

    if profile:
        # Update existing business profile
        profile.business_name = profile_data.business_name
        profile.email = profile_data.email
        profile.phone = profile_data.phone
        profile.address = profile_data.address

    else:
        # Create a new business profile
        profile = BusinessProfile(**profile_data.model_dump())
        db.add(profile)

    db.commit()
    db.refresh(profile)

    return profile
