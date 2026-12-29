
# Titanic Survival Prediction

## Project Overview
This project predicts passenger survival on the Titanic using Machine Learning classification algorithms.

## Dataset
- Dataset: Titanic.csv
- Records: 891
- Total Columns: 12
- Target Variable: Survived

## Technologies Used
- Python
- Pandas
- NumPy
- Matplotlib
- Scikit-learn
- Joblib

## Machine Learning Models
1. Logistic Regression
2. Decision Tree Classifier
3. K-Nearest Neighbors (KNN)

## Model Accuracy

| Model | Accuracy |
|---|---:|
| Logistic Regression | 80.45% |
| Decision Tree | 81.56% |
| KNN | 81.56% |

## Confusion Matrix
Created confusion matrix for Logistic Regression.

## Decision Tree Tuning
Tested max_depth values:
1, 2, 3, 4, 5, 6, 8, 10, None.

Best test accuracy: 81.56%

## Project Outputs
- confusion_matrix.png
- model_comparison.png
- max_depth_tuning.png
- titanic_logistic_model.pkl

## How to Run

Install dependencies:

```bash
pip install -r requirements.txt
```

Run:

```bash
python train.py
```

## Project Status
All assignment and practice tasks completed successfully.
