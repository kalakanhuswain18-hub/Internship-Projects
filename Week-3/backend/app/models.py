
from sqlalchemy import Column, Integer, Float, DateTime, func

from app.database import Base


# Prediction History Table

class PredictionHistory(Base):

    __tablename__ = "prediction_history"

    # Primary Key
    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    # Flower Measurements
    sepal_length = Column(Float, nullable=False)

    sepal_width = Column(Float, nullable=False)

    petal_length = Column(Float, nullable=False)

    petal_width = Column(Float, nullable=False)

    # ML Prediction
    predicted_cluster = Column(
        Integer,
        nullable=False
    )

    # Prediction Timestamp
    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.current_timestamp()
    )
