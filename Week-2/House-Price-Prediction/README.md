
# House Price Prediction

## Project Overview
This project uses Machine Learning to predict house prices based on different property features using Linear Regression.

## Dataset
- Dataset: Housing.csv
- Total Records: 545
- Total Columns: 13
- Target Variable: price

## Technologies Used
- Python
- Pandas
- NumPy
- Matplotlib
- Scikit-learn
- Joblib

## Machine Learning Model
Linear Regression

## Data Preprocessing
- Handled missing values.
- Encoded categorical features using OneHotEncoder.
- Split dataset into training and testing sets.

## Model Evaluation
- Mean Squared Error: 1754318687330.66
- R² Score: 0.6529

## Project Outputs
- predicted_vs_actual.png
- house_price_model.pkl

## How to Run

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the project:

```bash
python train.py
```

## Project Status
Machine Learning model trained successfully.


## Frontend
- React.js
- Tailwind CSS
- Vite

## Backend
- Python
- FastAPI
- Uvicorn

## Run Backend

```bash
pip install -r requirements.txt
python train.py
uvicorn app:app --reload
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

## API Documentation

http://127.0.0.1:8000/docs

## Application Features
- House details input form
- Real-time price prediction through API
- Prediction result dashboard
- Linear Regression model evaluation
