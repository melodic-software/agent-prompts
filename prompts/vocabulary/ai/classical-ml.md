# Classical ML

## Supervised Modeling

- Bias-variance tradeoff and effective capacity in finite-sample regimes
- Regularization (L1 sparsity, L2 shrinkage, elastic net, early stopping)
- Linear and Generalized Linear Models (GLMs — link functions, offsets)
- Support Vector Machines (SVM margin maximization, kernels, hinge loss)
- Bagging and random forests (bootstrap aggregation, feature subsampling)
- Gradient-Boosted Decision Trees (GBDTs — residual fitting, shrinkage)
- GBDT domain biases (monotonic and interaction constraints, missing paths)

## Feature Engineering

- Tabular feature engineering (out-of-fold target, ratio, interaction)
- Cyclical and temporal encodings (sine/cosine, lags, rolling windows)
- Missingness mechanisms and indicator preservation (MCAR, MAR, MNAR)
- Monotonic transforms and robust scaling (Box-Cox, quantile, Winsorize)

## Validation Discipline

- Leakage-safe pipelines (fitting scalers and encoders inside folds)
- Grouped, stratified, and nested CV separating tuning from evaluation
- Purged and embargoed temporal k-fold CV preventing look-ahead overlap
- Class imbalance (cost-sensitive weights, focal loss, threshold tuning)
- Prediction vs. decision rule (a model gives a score or forecast vs. a separate plain rule turns it into an action; kept apart, the rule can change without retraining)
- Decision threshold / confidence threshold (the lowest score that counts as a yes; lowering it means fewer misses but usually more false alarms, so set it by which mistake costs more)
- Discrimination metrics (PR-AUC vs. ROC-AUC, F-beta, Matthews MCC)

## Probability Calibration

- Quantile pinball loss and proper scoring rules (log-loss, Brier)
- Probability calibration (Platt scaling, isotonic, reliability diagrams)
- Calibration diagnostics (Expected Calibration Error ECE, Brier split)
- Conformal prediction intervals with finite-sample coverage guarantees

## Unsupervised Modeling

- Clustering (k-means++, HDBSCAN variable density, silhouette validation)
- Gaussian Mixture Models (GMM via EM, BIC/AIC component selection)
- Dimensionality reduction (PCA variance, SVD, UMAP/t-SNE topology)
- Anomaly detection (Isolation Forests, Local Outlier Factor, robust PCA)

## Time-Series Forecasting

- Time-series decomposition (trend, multi-seasonality, autocorrelation)
- ADF/KPSS stationarity tests, differencing, and ARIMA/ETS vs. GBDT
- Expanding- and sliding-window walk-forward CV for multi-horizon paths
- Scale-free forecast metrics and quantile scoring (MASE, WAPE, CRPS)

## Ranking Systems

- Collaborative filtering and matrix factorization (alternating least squares)
- Two-tower candidate retrieval, negative-sampling bias, and cold start
- Learning-to-rank and position debiasing (pointwise, pairwise, listwise)

## Causal Inference

- Causal inference (DAG confounding, propensity matching, IPW weighting)
- Double/Debiased ML and Conditional Average Treatment Effect (DML, CATE)
- Uplift modeling (two-model, transformed-outcome, causal-forest targeting)

## Model Diagnostics

- Explainability (SHAP additive attributions and permutation importance)
- Feature diagnostics (Variance Inflation Factor VIF, partial dependence)
- Distribution drift monitoring (covariate, prior, concept shift, PSI/KS)
