
"""
IRIS FLOWER CLUSTERING PROJECT
FastAPI + K-Means + MySQL

Features:
1. K-Means Prediction
2. Cluster to Species Mapping
3. MySQL Prediction History
4. Model Information
5. Health Check
"""

# ==========================================
# 1. IMPORT LIBRARIES
# ==========================================

from pathlib import Path
from collections import Counter

import joblib

from sklearn.datasets import load_iris

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel, Field

from sqlalchemy.orm import Session
from sqlalchemy import text

from app.database import Base, engine, get_db
from app.models import PredictionHistory


# ==========================================
# 2. LOAD TRAINED ML MODEL
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]

MODEL_PATH = BASE_DIR / "models" / "iris_kmeans_model.joblib"

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"ML model not found: {MODEL_PATH}"
    )

model = joblib.load(MODEL_PATH)

scaler = model.named_steps["scaler"]

kmeans = model.named_steps["kmeans"]

# Convert cluster centers into original measurements

original_centers = scaler.inverse_transform(
    kmeans.cluster_centers_
)


# ==========================================
# 3. CLUSTER TO SPECIES MAPPING
# ==========================================

# Load reference Iris dataset

iris_reference = load_iris(as_frame=True)

reference_features = iris_reference.data

reference_labels = iris_reference.target.to_numpy()

# Predict clusters for reference data

reference_clusters = model.predict(reference_features)

# Create cluster species mapping

cluster_species_map = {}

for cluster_id in range(kmeans.n_clusters):

    # Get actual labels belonging to this cluster

    labels_in_cluster = reference_labels[
        reference_clusters == cluster_id
    ]

    # Count species

    species_counts = Counter(
        str(iris_reference.target_names[int(label)])
        for label in labels_in_cluster
    )

    # Handle an empty cluster safely

    if not species_counts:

        cluster_species_map[cluster_id] = {
            "likely_species": "Unknown",
            "majority_species_share_percent": 0.0,
            "species_distribution": {}
        }

        continue

    # Find majority species

    majority_species, majority_count = (
        species_counts.most_common(1)[0]
    )

    total_samples = len(labels_in_cluster)

    majority_share = round(
        (majority_count / total_samples) * 100,
        2
    )

    cluster_species_map[cluster_id] = {

        "likely_species": (
            "Iris " + majority_species.title()
        ),

        "majority_species_share_percent": majority_share,

        "species_distribution": dict(species_counts)

    }


# ==========================================
# 4. CREATE DATABASE TABLES
# ==========================================

Base.metadata.create_all(bind=engine)


# ==========================================
# 5. CREATE FASTAPI APPLICATION
# ==========================================

app = FastAPI(

    title="Iris Flower Clustering API",

    description=(
        "Iris Flower Clustering using "
        "K-Means, PCA and MySQL"
    ),

    version="3.0.0"

)


# ==========================================
# 6. CONFIGURE CORS
# ==========================================

app.add_middleware(

    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],

    allow_credentials=False,

    allow_methods=["*"],

    allow_headers=["*"]

)


# ==========================================
# 7. INPUT VALIDATION
# ==========================================

class IrisInput(BaseModel):

    sepal_length: float = Field(gt=0)

    sepal_width: float = Field(gt=0)

    petal_length: float = Field(gt=0)

    petal_width: float = Field(gt=0)


# ==========================================
# 8. ROOT API
# ==========================================

@app.get("/")
def home():

    return {

        "message": "Welcome to Iris Flower Clustering API",

        "status": "Running"

    }


# ==========================================
# 9. HEALTH CHECK API
# ==========================================

@app.get("/health")
def health_check(db: Session = Depends(get_db)):

    try:

        db.execute(text("SELECT 1"))

        return {

            "status": "Healthy",

            "model_loaded": True,

            "database": "Connected"

        }

    except Exception as error:

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        ) from error


# ==========================================
# 10. MODEL INFORMATION API
# ==========================================

@app.get("/model-info")
def model_info():

    return {

        "algorithm": "K-Means",

        "clusters": kmeans.n_clusters,

        "features": [
            "sepal_length",
            "sepal_width",
            "petal_length",
            "petal_width"
        ],

        "species_mapping": cluster_species_map

    }


# ==========================================
# 11. PREDICTION API
# ==========================================

@app.post("/predict")
def predict_flower(

    data: IrisInput,

    db: Session = Depends(get_db)

):

    # Prepare input data

    input_data = [[

        data.sepal_length,

        data.sepal_width,

        data.petal_length,

        data.petal_width

    ]]

    # Predict cluster

    predicted_cluster = int(
        model.predict(input_data)[0]
    )

    # Get corresponding cluster center

    center = original_centers[predicted_cluster]

    center_data = {

        "sepal_length": round(float(center[0]), 4),

        "sepal_width": round(float(center[1]), 4),

        "petal_length": round(float(center[2]), 4),

        "petal_width": round(float(center[3]), 4)

    }

    # Get likely species information

    species_info = cluster_species_map[predicted_cluster]

    # Create database record

    new_prediction = PredictionHistory(

        sepal_length=data.sepal_length,

        sepal_width=data.sepal_width,

        petal_length=data.petal_length,

        petal_width=data.petal_width,

        predicted_cluster=predicted_cluster

    )

    # Save prediction in MySQL

    try:

        db.add(new_prediction)

        db.commit()

        db.refresh(new_prediction)

    except Exception as error:

        db.rollback()

        raise HTTPException(

            status_code=500,

            detail="Database save failed"

        ) from error

    # Return complete prediction

    return {

        "success": True,

        "history_id": new_prediction.id,

        "predicted_cluster": predicted_cluster,

        "likely_species": species_info["likely_species"],

        "majority_species_share_percent": (
            species_info["majority_species_share_percent"]
        ),

        "species_distribution": (
            species_info["species_distribution"]
        ),

        "message": (
            f"Likely flower species: "
            f"{species_info['likely_species']}"
        ),

        "input": data.model_dump(),

        "cluster_center": center_data,

        "created_at": new_prediction.created_at.isoformat()

    }


# ==========================================
# 12. GET PREDICTION HISTORY
# ==========================================

@app.get("/history")
def get_prediction_history(

    db: Session = Depends(get_db)

):

    records = (

        db.query(PredictionHistory)

        .order_by(
            PredictionHistory.created_at.desc()
        )

        .limit(100)

        .all()

    )

    history = []

    for record in records:

        species_info = cluster_species_map[
            record.predicted_cluster
        ]

        history.append({

            "id": record.id,

            "sepal_length": record.sepal_length,

            "sepal_width": record.sepal_width,

            "petal_length": record.petal_length,

            "petal_width": record.petal_width,

            "predicted_cluster": record.predicted_cluster,

            "likely_species": (
                species_info["likely_species"]
            ),

            "majority_species_share_percent": (
                species_info["majority_species_share_percent"]
            ),

            "created_at": record.created_at.isoformat()

        })

    return {

        "success": True,

        "total_records": len(history),

        "history": history

    }


# ==========================================
# 13. GET SINGLE PREDICTION
# ==========================================

@app.get("/history/{prediction_id}")
def get_single_prediction(

    prediction_id: int,

    db: Session = Depends(get_db)

):

    record = (

        db.query(PredictionHistory)

        .filter(
            PredictionHistory.id == prediction_id
        )

        .first()

    )

    if record is None:

        raise HTTPException(

            status_code=404,

            detail="Prediction not found"

        )

    species_info = cluster_species_map[
        record.predicted_cluster
    ]

    return {

        "id": record.id,

        "sepal_length": record.sepal_length,

        "sepal_width": record.sepal_width,

        "petal_length": record.petal_length,

        "petal_width": record.petal_width,

        "predicted_cluster": record.predicted_cluster,

        "likely_species": species_info["likely_species"],

        "majority_species_share_percent": (
            species_info["majority_species_share_percent"]
        ),

        "created_at": record.created_at.isoformat()

    }


# ==========================================
# 14. PROJECT INFORMATION
# ==========================================

@app.get("/project-info")
def project_info():

    return {

        "project": "Iris Flower Clustering",

        "algorithm": "K-Means Clustering",

        "dimensionality_reduction": "PCA",

        "number_of_clusters": 3,

        "dataset_records": 150,

        "dataset_features": 4,

        "database": "MySQL",

        "frontend": "React + Tailwind CSS"

    }
