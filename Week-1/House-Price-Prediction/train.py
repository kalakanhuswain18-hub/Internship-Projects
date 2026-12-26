from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

DATA_PATH = Path(__file__).resolve().parent / "dataset" / "house_price_dataset.csv"


def load_or_create_dataset(path: Path) -> pd.DataFrame:
    if path.exists():
        return pd.read_csv(path)

    path.parent.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(42)
    area = rng.integers(600, 3500, size=120)
    price = area * 3500 + rng.normal(0, 400000, size=120)
    df = pd.DataFrame({"area_sqft": area, "price": np.round(price, 0)})
    df.to_csv(path, index=False)
    print(f"Sample dataset created at: {path}")
    return df


def main():
    df = load_or_create_dataset(DATA_PATH)

    print("\n--- First 10 rows ---")
    print(df.head(10))

    X = df[["Area_sqft"]]
    y = df["Price_lakhs"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = LinearRegression()
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    r2 = r2_score(y_test, y_pred)
    mae = mean_absolute_error(y_test, y_pred)

    print(f"\nR2 Score: {r2:.4f}")
    print(f"MAE: {mae:,.2f}")

    user_area = float(input("\nHouse area (sq ft) enter karo: "))

    predicted_price = model.predict(
    pd.DataFrame({"Area_sqft": [user_area]})
    )[0]

    print(f"Predicted House Price: ₹{predicted_price:.2f} Lakhs")


if __name__ == "__main__":
    main()