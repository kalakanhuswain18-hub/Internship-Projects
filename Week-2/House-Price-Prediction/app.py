
from pathlib import Path

import joblib
import pandas as pd

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Literal

# Project paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "outputs" / "house_price_model.pkl"

# Load trained ML model
if not MODEL_PATH.exists():
    raise FileNotFoundError(
        "Trained model not found. Run train.py first."
    )

model = joblib.load(MODEL_PATH)

# FastAPI application
app = FastAPI(
    title="House Price Prediction API",
    description="Predict house prices using Machine Learning",
    version="1.0.0"
)

# CORS configuration for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Input data validation
class HouseFeatures(BaseModel):
    area: float
    bedrooms: int
    bathrooms: int
    stories: int
    mainroad: Literal["yes", "no"]
    guestroom: Literal["yes", "no"]
    basement: Literal["yes", "no"]
    hotwaterheating: Literal["yes", "no"]
    airconditioning: Literal["yes", "no"]
    parking: int
    prefarea: Literal["yes", "no"]
    furnishingstatus: Literal[
        "furnished",
        "semi-furnished",
        "unfurnished"
    ]

# Home route
@app.get("/")
def home():
    return {
        "message": "House Price Prediction API is running!"
    }

# Prediction route
@app.post("/predict")
def predict_price(data: HouseFeatures):

    try:
        input_data = pd.DataFrame([data.model_dump()])

        prediction = model.predict(input_data)[0]

        return {
            "success": True,
            "predicted_price": round(float(prediction), 2)
        }

    except Exception as error:
        return {
            "success": False,
            "error": str(error)
        }
