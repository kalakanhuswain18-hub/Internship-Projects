
from contextlib import asynccontextmanager
from pathlib import Path
from datetime import datetime
from typing import Literal

import joblib
import pandas as pd

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import Column, Integer, String, Float, DateTime

from database.db import engine, SessionLocal, Base


# Load ML Model
ROOT_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT_DIR / "ml" / "model.pkl"

model = joblib.load(MODEL_PATH)


# Database Table
class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    pclass = Column(Integer)
    sex = Column(String(10))
    age = Column(Float, nullable=True)
    sibsp = Column(Integer)
    parch = Column(Integer)
    fare = Column(Float)
    embarked = Column(String(1), nullable=True)
    survived = Column(Integer)
    probability = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)


# Database Connection
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Create Database Table
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


# FastAPI App
app = FastAPI(
    title="Titanic Survival Prediction API",
    description="Predict passenger survival using Machine Learning",
    version="1.0.0",
    lifespan=lifespan
)


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Input Schema
class PassengerInput(BaseModel):
    Pclass: int = Field(ge=1, le=3)
    Sex: Literal["male", "female"]
    Age: float | None = Field(default=None, ge=0, le=100)
    SibSp: int = Field(ge=0)
    Parch: int = Field(ge=0)
    Fare: float = Field(ge=0)
    Embarked: Literal["S", "C", "Q"] | None = None


# Home API
@app.get("/")
def home():
    return {
        "message": "Titanic Survival Prediction API is running!"
    }


# Health API
@app.get("/health")
def health():
    return {"status": "healthy"}


# Prediction API
@app.post("/predict")
def predict_passenger(
    passenger: PassengerInput,
    db: Session = Depends(get_db)
):
    try:
        input_data = pd.DataFrame([passenger.model_dump()])

        prediction = int(model.predict(input_data)[0])

        probability = float(
            model.predict_proba(input_data)[0][1]
        )

        record = PredictionHistory(
            pclass=passenger.Pclass,
            sex=passenger.Sex,
            age=passenger.Age,
            sibsp=passenger.SibSp,
            parch=passenger.Parch,
            fare=passenger.Fare,
            embarked=passenger.Embarked,
            survived=prediction,
            probability=probability
        )

        db.add(record)
        db.commit()
        db.refresh(record)

        return {
            "id": record.id,
            "prediction": prediction,
            "result": (
                "Survived" if prediction == 1
                else "Not Survived"
            ),
            "survival_probability": round(probability * 100, 2)
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# Prediction History API
@app.get("/history")
def get_history(db: Session = Depends(get_db)):

    records = (
        db.query(PredictionHistory)
        .order_by(PredictionHistory.created_at.desc())
        .limit(100)
        .all()
    )

    return [
        {
            "id": item.id,
            "pclass": item.pclass,
            "sex": item.sex,
            "age": item.age,
            "survived": item.survived,
            "result": (
                "Survived" if item.survived == 1
                else "Not Survived"
            ),
            "probability": item.probability,
            "created_at": item.created_at.isoformat()
        }
        for item in records
    ]
@app.get("/stats")
def get_stats(db: Session = Depends(get_db)):

    total = db.query(PredictionHistory).count()

    survived = db.query(PredictionHistory).filter(
        PredictionHistory.survived == 1
    ).count()

    not_survived = total - survived

    survival_rate = (
        round((survived / total) * 100, 2)
        if total > 0 else 0
    )

    return {
        "total_predictions": total,
        "survived": survived,
        "not_survived": not_survived,
        "survival_rate": survival_rate
    }

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "backend.main:app",
        host="127.0.0.1",
        port=8000,
        reload=True
    )    