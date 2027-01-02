
"""
Iris Flower Clustering Project
Week 3 - Unsupervised Machine Learning

Algorithms:
1. K-Means Clustering
2. Elbow Method
3. PCA (Dimensionality Reduction)

Additional:
4. Cluster Visualization
5. Comparison with Actual Labels
6. Model Saving using Joblib
"""

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import joblib

from pathlib import Path

from sklearn.datasets import load_iris
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.pipeline import Pipeline
from sklearn.metrics import adjusted_rand_score, silhouette_score


# ==========================================
# 2. PROJECT PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parents[1]

MODEL_DIR = BASE_DIR / "models"
OUTPUT_DIR = BASE_DIR / "outputs"

MODEL_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


# ==========================================
# 3. LOAD IRIS DATASET
# ==========================================

print("\n========== IRIS DATASET ==========")

iris = load_iris(as_frame=True)

X = iris.data
y = iris.target

feature_names = list(X.columns)
species_names = [str(name) for name in iris.target_names]

print("Dataset Shape:", X.shape)
print("\nFeature Names:", feature_names)
print("\nSpecies Names:", species_names)

print("\nFirst 5 Records:")
print(X.head())


# ==========================================
# 4. FEATURE SCALING
# ==========================================

print("\n========== FEATURE SCALING ==========")

scaler = StandardScaler()

X_scaled = scaler.fit_transform(X)

print("Scaled Dataset Shape:", X_scaled.shape)
print("\nFirst 5 Scaled Records:")
print(X_scaled[:5])


# ==========================================
# 5. ELBOW METHOD
# ==========================================

print("\n========== ELBOW METHOD ==========")

inertia_values = []
k_values = range(1, 11)

for k in k_values:

    model = KMeans(
        n_clusters=k,
        random_state=42,
        n_init=10
    )

    model.fit(X_scaled)

    inertia_values.append(model.inertia_)

    print(f"K = {k}, Inertia = {model.inertia_:.4f}")


# Plot Elbow Curve

plt.figure(figsize=(8, 5))

plt.plot(
    list(k_values),
    inertia_values,
    marker="o"
)

plt.title("Elbow Method - Optimal K")
plt.xlabel("Number of Clusters (K)")
plt.ylabel("Inertia")
plt.xticks(list(k_values))
plt.grid(True)

plt.tight_layout()

plt.savefig(OUTPUT_DIR / "elbow_method.png")


# ==========================================
# 6. APPLY K-MEANS CLUSTERING
# ==========================================

print("\n========== K-MEANS CLUSTERING ==========")

K = 3

kmeans = KMeans(
    n_clusters=K,
    random_state=42,
    n_init=10
)

predicted_clusters = kmeans.fit_predict(X_scaled)

print("Number of Clusters:", K)

print("\nPredicted Cluster Labels:")
print(predicted_clusters)

print("\nCluster Centers (Scaled):")
print(kmeans.cluster_centers_)


# Convert cluster centers into original units

original_centers = scaler.inverse_transform(
    kmeans.cluster_centers_
)

centers_df = pd.DataFrame(
    original_centers,
    columns=feature_names
)

print("\nCluster Centers (Original Units):")
print(centers_df)


# ==========================================
# 7. MODEL EVALUATION
# ==========================================

print("\n========== MODEL EVALUATION ==========")

print("Inertia:", kmeans.inertia_)

ari_score = adjusted_rand_score(
    y,
    predicted_clusters
)

silhouette = silhouette_score(
    X_scaled,
    predicted_clusters
)

print("Adjusted Rand Index:", ari_score)
print("Silhouette Score:", silhouette)


# 8. PCA - DIMENSIONALITY REDUCTION

print("\n========== PCA ==========")

pca = PCA(n_components=2)

X_pca = pca.fit_transform(X_scaled)

print("Original Shape:", X_scaled.shape)
print("Reduced Shape:", X_pca.shape)

print("\nExplained Variance Ratio:")

print(pca.explained_variance_ratio_)

print(
    "\nTotal Explained Variance:",
    pca.explained_variance_ratio_.sum()
)


# 9. PROJECT CLUSTER CENTERS INTO PCA SPACE

centers_pca = pca.transform(
    kmeans.cluster_centers_
)


# 10. VISUALIZE PREDICTED AND ACTUAL CLUSTERS

print("\n========== CLUSTER VISUALIZATION ==========")

fig, axes = plt.subplots(1, 2, figsize=(14, 6))

# Predicted Clusters

scatter1 = axes[0].scatter(
    X_pca[:, 0],
    X_pca[:, 1],
    c=predicted_clusters,
    cmap="viridis",
    s=50
)

axes[0].scatter(
    centers_pca[:, 0],
    centers_pca[:, 1],
    marker="X",
    s=200,
    edgecolors="black",
    label="Centroids"
)

axes[0].set_title("K-Means Predicted Clusters")
axes[0].set_xlabel("Principal Component 1")
axes[0].set_ylabel("Principal Component 2")
axes[0].legend()

fig.colorbar(scatter1, ax=axes[0], label="Cluster")


# Actual Flower Species

scatter2 = axes[1].scatter(
    X_pca[:, 0],
    X_pca[:, 1],
    c=y,
    cmap="viridis",
    s=50
)

axes[1].set_title("Actual Iris Species")
axes[1].set_xlabel("Principal Component 1")
axes[1].set_ylabel("Principal Component 2")

fig.colorbar(
    scatter2,
    ax=axes[1],
    ticks=[0, 1, 2],
    label="Actual Species"
)

fig.tight_layout()

fig.savefig(
    OUTPUT_DIR / "cluster_visualization.png"
)


# 11. COMPARE PREDICTED CLUSTERS WITH ACTUAL LABELS

print("\n========== CLUSTER COMPARISON ==========")

comparison_df = pd.DataFrame({
    "Actual Species": [
        species_names[label] for label in y
    ],
    "Predicted Cluster": predicted_clusters
})

print("\nFirst 15 Comparisons:")
print(comparison_df.head(15))

print("\nCluster vs Actual Species Table:")

comparison_table = pd.crosstab(
    comparison_df["Predicted Cluster"],
    comparison_df["Actual Species"]
)

print(comparison_table)


# 12. SAVE TRAINED MODEL

print("\n========== MODEL SAVING ==========")

# Pipeline includes scaling and K-Means
model_pipeline = Pipeline([
    ("scaler", scaler),
    ("kmeans", kmeans)
])

model_path = MODEL_DIR / "iris_kmeans_model.joblib"

joblib.dump(model_pipeline, model_path)

# Save PCA and additional project information

pca_path = MODEL_DIR / "iris_pca_model.joblib"

joblib.dump(pca, pca_path)

print("K-Means Model Saved:", model_path)
print("PCA Model Saved:", pca_path)


# 13. LOAD SAVED MODEL

print("\n========== MODEL LOADING ==========")

loaded_model = joblib.load(model_path)

sample_prediction = loaded_model.predict(X.iloc[:5])

print("Predictions Using Loaded Model:")
print(sample_prediction)


# 14. FINAL OUTPUT


print("\n===================================")
print("IRIS CLUSTERING PROJECT COMPLETED")
print("===================================")

print("Total Records:", len(X))
print("Total Features:", X.shape[1])
print("Number of Clusters:", K)
print("PCA Components:", X_pca.shape[1])

print("\nGenerated Files:")
print("- elbow_method.png")
print("- cluster_visualization.png")
print("- iris_kmeans_model.joblib")
print("- iris_pca_model.joblib")

print("\nAll Tasks Completed Successfully!")

# Display plots

plt.show()
