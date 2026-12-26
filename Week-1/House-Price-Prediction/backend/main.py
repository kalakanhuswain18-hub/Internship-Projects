
from pathlib import Path
import pandas as pd
import mysql.connector

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.linear_model import LinearRegression
import os
from dotenv import load_dotenv

load_dotenv(
    Path(__file__).resolve().parent.parent / ".env"
)
app = FastAPI(title="House Price Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MySQL Configuration
DB_CONFIG = {
    "host": os.getenv("DB_HOST"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": os.getenv("DB_NAME")
}

# Database connection
def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)


# Load dataset and train model
DATA_PATH = (
    Path(__file__).resolve().parent.parent
    / "dataset"
    / "house_price_dataset.csv"
)

df = pd.read_csv(DATA_PATH)

X = df[["Area_sqft"]]
y = df["Price_lakhs"]

model = LinearRegression()
model.fit(X, y)


class HouseData(BaseModel):
    area_sqft: float = Field(gt=0)


@app.get("/")
def home():
    return {"message": "House Price API is running!"}


@app.post("/predict")
def predict_price(data: HouseData):

    input_data = pd.DataFrame({
        "Area_sqft": [data.area_sqft]
    })

    prediction = float(model.predict(input_data)[0])
    prediction = round(prediction, 2)

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
        INSERT INTO predictions
        (area_sqft, predicted_price_lakhs)
        VALUES (%s, %s)
        """

        cursor.execute(
            query,
            (data.area_sqft, prediction)
        )

        connection.commit()

        cursor.close()
        connection.close()

    except mysql.connector.Error as e:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(e)}"
        )

    return {
        "area_sqft": data.area_sqft,
        "predicted_price_lakhs": prediction,
        "message": "Prediction saved successfully!"
    }


@app.get("/history")
def prediction_history():

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT * FROM predictions
            ORDER BY id DESC
        """)

        records = cursor.fetchall()

        cursor.close()
        connection.close()

        return {"history": records}

    except mysql.connector.Error as e:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(e)}"
        )
