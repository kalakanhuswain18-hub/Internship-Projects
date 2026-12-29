
from pathlib import Path
from typing import Literal, Optional

import joblib
import pandas as pd

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# Project paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "outputs" / "titanic_logistic_model.pkl"


# Load trained model
if not MODEL_PATH.exists():
    raise FileNotFoundError("Run train.py first to create the model.")

model = joblib.load(MODEL_PATH)


# FastAPI application
app = FastAPI(
    title="Titanic Survival Prediction API",
    description="Predict Titanic passenger survival using ML",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Input schema
class PassengerData(BaseModel):
    Pclass: Literal[1, 2, 3]
    Sex: Literal["male", "female"]
    Age: Optional[float] = Field(default=None, ge=0)
    SibSp: int = Field(ge=0)
    Parch: int = Field(ge=0)
    Fare: Optional[float] = Field(default=None, ge=0)
    Embarked: Optional[Literal["S", "C", "Q"]] = None


# Home route
@app.get("/")
def home():
    return {
        "message": "Titanic Survival Prediction API is running!"
    }


# Prediction route
@app.post("/predict")
def predict_survival(data: PassengerData):

    try:
        input_data = pd.DataFrame([data.model_dump()])

        prediction = int(model.predict(input_data)[0])

        probability = float(
            model.predict_proba(input_data)[0][1]
        )

        return {
            "success": True,
            "survived": prediction,
            "status": "Survived" if prediction == 1 else "Not Survived",
            "survival_probability": round(probability * 100, 2)
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
