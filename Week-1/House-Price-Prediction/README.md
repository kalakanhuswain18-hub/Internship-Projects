# 🏠 House Price Prediction

A full-stack Machine Learning application that estimates a house's price from its area in square feet. The project combines a **React + Tailwind CSS** frontend, a **FastAPI** backend, a **Scikit-learn Linear Regression** model, and a **MySQL** database for storing prediction history.

> **Project status:** Core prediction flow and MySQL history API have been tested. The project uses a small sample dataset for learning and demonstration; predictions should not be treated as real-estate valuations.

---

## ✨ Features

- Load and explore house-price data with Pandas.
- Train a Linear Regression model using Scikit-learn.
- Estimate a house price from its area (sq ft).
- Expose prediction functionality through a FastAPI REST API.
- Save each prediction to MySQL.
- Retrieve saved predictions through a history endpoint.
- Provide a React user interface styled with Tailwind CSS.

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Uvicorn |
| Machine Learning | Pandas, NumPy, Scikit-learn |
| Database | MySQL, MySQL Connector/Python |
| Configuration | Python dotenv (`.env`) |

## 📁 Project Structure

```text
House-Price-Prediction/
├── backend/
│   └── main.py
├── dataset/
│   └── house_price_dataset.csv
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
├── .env                  # Local database credentials; do not commit
├── .gitignore
├── README.md
├── requirements.txt
└── train.py              # Standalone model training/evaluation script
```

## 📊 Dataset

The included `dataset/house_price_dataset.csv` is a **sample practice dataset** with 30 records.

| Column | Description |
|---|---|
| `Area_sqft` | House area in square feet |
| `Bedrooms` | Number of bedrooms |
| `Bathrooms` | Number of bathrooms |
| `Stories` | Number of floors/stories |
| `Price_lakhs` | House price in lakhs of rupees |

The current prediction model uses **`Area_sqft` only** as its input feature and predicts **`Price_lakhs`**. The other dataset columns are included for possible future experiments; they are not currently used by the model.

## ⚙️ Setup and Installation

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd House-Price-Prediction
```

Replace the placeholder with your repository URL after creating the GitHub repository.

### 2. Create and activate a Python virtual environment

On Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 3. Install Python dependencies

```powershell
python -m pip install -r requirements.txt
```

If `requirements.txt` has not been created yet, install the packages directly:

```powershell
python -m pip install fastapi uvicorn pandas numpy scikit-learn mysql-connector-python python-dotenv
```

### 4. Create the MySQL database and table

Open MySQL Workbench and execute:

```sql
CREATE DATABASE IF NOT EXISTS house_price_db;

USE house_price_db;

CREATE TABLE IF NOT EXISTS predictions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    area_sqft FLOAT NOT NULL,
    predicted_price_lakhs FLOAT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Configure database credentials

Create a `.env` file in the **project root** (the same level as `backend/`):

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=house_price_db
```

Replace `your_mysql_password` with the password for your local MySQL account. If that MySQL account has no password, leave the value empty:

```env
DB_PASSWORD=
```

Keep `.env` out of Git. The `.gitignore` file should contain:

```gitignore
.venv/
__pycache__/
*.pyc
.env
frontend/node_modules/
frontend/dist/
```

The backend should load these values using `python-dotenv` and read them from environment variables. Never put database passwords directly into committed source code.

### 6. Install frontend dependencies

Open a terminal in the frontend directory:

```powershell
cd frontend
npm install
```

Ensure Tailwind's Vite plugin is configured in `frontend/vite.config.js`, and `frontend/src/index.css` imports Tailwind:

```css
@import "tailwindcss";
```

## ▶️ Run the Application

Start the backend and frontend in **two separate terminals**.

### Terminal 1 — FastAPI backend

From the project root, with `.venv` activated:

```powershell
uvicorn backend.main:app --reload
```

Backend base URL: <http://127.0.0.1:8000>

Interactive API documentation: <http://127.0.0.1:8000/docs>

### Terminal 2 — React frontend

```powershell
cd frontend
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173>.

## 🔌 API Endpoints

### `GET /`

Checks that the API is running.

### `POST /predict`

Accepts the house area and returns the estimated price. The backend also inserts the prediction into MySQL.

**Request body:**

```json
{
  "area_sqft": 3000
}
```

**Example response:**

```json
{
  "area_sqft": 3000,
  "predicted_price_lakhs": 148.37,
  "message": "Prediction saved successfully!"
}
```

The numerical result can vary if the dataset or model changes.

### `GET /history`

Returns saved predictions, newest first.

**Example response:**

```json
{
  "history": [
    {
      "id": 1,
      "area_sqft": 3000.0,
      "predicted_price_lakhs": 148.37,
      "created_at": "2026-12-26T09:32:49"
    }
  ]
}
```

## 🧪 Model Evaluation

The standalone `train.py` script performs a train/test split and reports the **R² score** and **Mean Absolute Error (MAE)**. In the sample run during development, it reported:

- **R² score:** 0.9973
- **MAE:** 1.56 lakhs

These are results from one split of this small sample dataset, not a guarantee of real-world performance. A very small or simplified dataset can produce overly optimistic evaluation scores.

To run the standalone script:

```powershell
python train.py
```

## 🛠️ Troubleshooting

- **`ModuleNotFoundError`:** Activate `.venv`, then install dependencies with `python -m pip install -r requirements.txt`.
- **MySQL access denied:** Check `DB_HOST`, `DB_USER`, and `DB_PASSWORD` in `.env` and confirm the MySQL server is running.
- **Unknown database/table:** Run the SQL setup script above in MySQL Workbench.
- **Frontend cannot reach backend:** Confirm Uvicorn is running at port `8000` and that the FastAPI CORS configuration allows the Vite frontend origin (`http://localhost:5173`).
- **Dataset file not found:** Confirm the CSV exists at `dataset/house_price_dataset.csv` relative to the project root.

## 🔮 Possible Improvements

- Use additional features such as bedrooms, bathrooms, and stories.
- Add stronger data validation and automated tests.
- Compare multiple regression models and evaluate them on a larger, realistic dataset.
- Add charts and filters to the prediction-history view.
- Track experiments with MLflow and containerize the application with Docker.

## ⚠️ Disclaimer

This is an educational project built for Machine Learning practice. The included dataset is a small sample dataset and does not represent verified property-market data. Do not use its predictions for buying, selling, lending, or investment decisions.

---

**Built as a Week 1 Machine Learning project.**
