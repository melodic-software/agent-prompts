# Classical ML

## Supervised Modeling, Regularization, and Feature Engineering

- Bias-variance tradeoff and effective capacity in finite-sample regimes
- Regularization (L1 sparsity, L2 shrinkage, elastic net, early stopping)
- Linear and Generalized Linear Models (GLMs — link functions, offsets)
- Support Vector Machines (SVM margin maximization, kernels, hinge loss)
- Bagging and random forests (bootstrap aggregation, feature subsampling)
- Gradient-Boosted Decision Trees (GBDTs — residual fitting, shrinkage)
- GBDT domain biases (monotonic and interaction constraints, missing paths)
- Tabular feature engineering (out-of-fold target, ratio, interaction)
- Cyclical and temporal encodings (sine/cosine, lags, rolling windows)
- Missingness mechanisms (MCAR, MAR, MNAR) and indicator preservation
- Monotonic transforms and robust scaling (Box-Cox, quantile, Winsorize)

## Leakage-Safe Validation, Imbalance, and Calibration

- Leakage-safe pipelines (fitting scalers and encoders inside folds)
- Grouped, stratified, and nested CV separating tuning from evaluation
- Purged and embargoed temporal k-fold CV preventing look-ahead overlap
- Class imbalance (cost-sensitive weights, focal loss, threshold tuning)
- Discrimination metrics (PR-AUC vs. ROC-AUC, F-beta, Matthews MCC)
- Proper scoring rules (log-loss, Brier) and quantile pinball loss
- Probability calibration (Platt scaling, isotonic, reliability diagrams)
- Calibration diagnostics (Expected Calibration Error ECE, Brier split)
- Conformal prediction intervals with finite-sample coverage guarantees

## Unsupervised Structure, Anomaly Detection, and Time Series

- Clustering (k-means++, HDBSCAN variable density, silhouette validation)
- Gaussian Mixture Models (GMM via EM, BIC/AIC component selection)
- Dimensionality reduction (PCA variance, SVD, UMAP/t-SNE topology)
- Anomaly detection (Isolation Forests, Local Outlier Factor, robust PCA)
- Time-series decomposition (trend, multi-seasonality, autocorrelation)
- Stationarity tests (ADF, KPSS), differencing, and ARIMA/ETS vs. GBDT
- Expanding- and sliding-window walk-forward CV for multi-horizon paths
- Scale-free forecast metrics (MASE, WAPE) and quantile scoring (CRPS)

## Recommenders, Ranking, Explainability, and Causal ML

- Collaborative filtering and matrix factorization (alternating least squares)
- Two-tower candidate retrieval, negative-sampling bias, and cold start
- Learning-to-rank (pointwise, pairwise, listwise) and position debiasing
- Explainability (SHAP additive attributions and permutation importance)
- Feature diagnostics (Variance Inflation Factor VIF, partial dependence)
- Causal inference (DAG confounding, propensity matching, IPW weighting)
- Double/Debiased ML (DML) and Conditional Average Treatment Effect (CATE)
- Uplift modeling (two-model, transformed-outcome, causal-forest targeting)
- Distribution drift monitoring (covariate, prior, concept shift, PSI/KS)
