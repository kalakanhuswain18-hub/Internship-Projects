
import os

from pathlib import Path
from dotenv import load_dotenv

from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker, declarative_base


# Load environment variables

BASE_DIR = Path(__file__).resolve().parents[1]

ENV_PATH = BASE_DIR / ".env"

load_dotenv(ENV_PATH)


# MySQL Configuration

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "3306"))
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "iris_clustering_db")


if not DB_USER:
    raise ValueError("DB_USER is missing in .env file")


# Database URL

DATABASE_URL = URL.create(
    drivername="mysql+pymysql",
    username=DB_USER,
    password=DB_PASSWORD,
    host=DB_HOST,
    port=DB_PORT,
    database=DB_NAME
)


# SQLAlchemy Engine

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    echo=False
)


# Database Session

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# Declarative Base

Base = declarative_base()


# Database Dependency

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()
