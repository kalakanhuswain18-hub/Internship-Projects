
import pandas as pd
import matplotlib.pyplot as plt
import joblib

from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier

from sklearn.metrics import accuracy_score, ConfusionMatrixDisplay


# Project paths
BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "Titanic.csv"
OUTPUT_DIR = BASE_DIR / "outputs"

OUTPUT_DIR.mkdir(exist_ok=True)


# Load dataset
df = pd.read_csv(DATA_PATH)

print("Titanic dataset loaded successfully!")
print("Dataset shape:", df.shape)
print(df.head())


# Select features and target
features = [
    "Pclass",
    "Sex",
    "Age",
    "SibSp",
    "Parch",
    "Fare",
    "Embarked"
]

target = "Survived"

missing_columns = [
    col for col in features + [target]
    if col not in df.columns
]

if missing_columns:
    raise ValueError(
        f"Missing columns in dataset: {missing_columns}"
    )

X = df[features]
y = df[target].astype(int)


# Identify feature types
numeric_features = [
    "Pclass", "Age", "SibSp", "Parch", "Fare"
]

categorical_features = [
    "Sex", "Embarked"
]


# Numeric preprocessing
numeric_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler())
])


# Categorical preprocessing
categorical_pipeline = Pipeline([
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("encoder", OneHotEncoder(handle_unknown="ignore"))
])


# Combine preprocessing
preprocessor = ColumnTransformer([
    ("numeric", numeric_pipeline, numeric_features),
    ("categorical", categorical_pipeline, categorical_features)
])


# Function to create classification pipeline
def create_model(classifier):

    return Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", classifier)
    ])


# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)


# QUESTION 1: LOGISTIC REGRESSION


print("\n--- Logistic Regression ---")

logistic_model = create_model(
    LogisticRegression(max_iter=1000, random_state=42)
)

logistic_model.fit(X_train, y_train)

logistic_predictions = logistic_model.predict(X_test)

logistic_accuracy = accuracy_score(
    y_test,
    logistic_predictions
)

print("Logistic Regression Accuracy:",
      round(logistic_accuracy, 4))


# QUESTION 2: CONFUSION MATRIX

print("\n--- Confusion Matrix ---")

ConfusionMatrixDisplay.from_predictions(
    y_test,
    logistic_predictions,
    display_labels=["Not Survived", "Survived"],
    cmap="Blues"
)

plt.title("Logistic Regression Confusion Matrix")
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "confusion_matrix.png"
)

plt.show()


# QUESTION 3: DECISION TREE VS KNN

print("\n--- Model Comparison ---")

decision_tree = create_model(
    DecisionTreeClassifier(random_state=42)
)

knn_model = create_model(
    KNeighborsClassifier(n_neighbors=5)
)

decision_tree.fit(X_train, y_train)
knn_model.fit(X_train, y_train)

tree_predictions = decision_tree.predict(X_test)
knn_predictions = knn_model.predict(X_test)

tree_accuracy = accuracy_score(y_test, tree_predictions)
knn_accuracy = accuracy_score(y_test, knn_predictions)

print("Decision Tree Accuracy:",
      round(tree_accuracy, 4))

print("KNN Accuracy:",
      round(knn_accuracy, 4))

model_names = [
    "Logistic Regression",
    "Decision Tree",
    "KNN"
]

accuracies = [
    logistic_accuracy,
    tree_accuracy,
    knn_accuracy
]

plt.figure(figsize=(9, 5))

plt.bar(model_names, accuracies)

plt.ylabel("Accuracy")
plt.title("Classification Model Comparison")
plt.ylim(0, 1)

plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "model_comparison.png"
)

plt.show()


# QUESTION 4: DECISION TREE MAX_DEPTH

print("\n--- Decision Tree Max Depth Tuning ---")

depth_values = [1, 2, 3, 4, 5, 6, 8, 10, None]

train_scores = []
test_scores = []

for depth in depth_values:

    model = create_model(
        DecisionTreeClassifier(
            max_depth=depth,
            random_state=42
        )
    )

    model.fit(X_train, y_train)

    train_predictions = model.predict(X_train)
    test_predictions = model.predict(X_test)

    train_accuracy = accuracy_score(
        y_train,
        train_predictions
    )

    test_accuracy = accuracy_score(
        y_test,
        test_predictions
    )

    train_scores.append(train_accuracy)
    test_scores.append(test_accuracy)

    print(
        f"Max Depth: {depth} | "
        f"Train Accuracy: {train_accuracy:.4f} | "
        f"Test Accuracy: {test_accuracy:.4f}"
    )


# Plot max_depth results
depth_labels = [
    str(depth) if depth is not None else "None"
    for depth in depth_values
]

plt.figure(figsize=(9, 5))

plt.plot(
    depth_labels,
    train_scores,
    marker="o",
    label="Training Accuracy"
)

plt.plot(
    depth_labels,
    test_scores,
    marker="o",
    label="Testing Accuracy"
)

plt.xlabel("Decision Tree Max Depth")
plt.ylabel("Accuracy")
plt.title("Decision Tree Max Depth Tuning")

plt.legend()
plt.grid(True, alpha=0.3)
plt.tight_layout()

plt.savefig(
    OUTPUT_DIR / "max_depth_tuning.png"
)

plt.show()


# SAVE TRAINED MODEL

joblib.dump(
    logistic_model,
    OUTPUT_DIR / "titanic_logistic_model.pkl"
)

print("\nLogistic Regression model saved successfully!")

print("\nAll tasks completed successfully!")
print("Check your outputs folder.")
