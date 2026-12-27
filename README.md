<h1 align="center">🐛 AgroVision AI (PestScan)</h1>
<h3 align="center">Deep Learning-Based Pest Classification on IP102</h3>

<p align="center">
  <a href="https://insect-pest-recognition.vercel.app/">
    <img src="https://img.shields.io/badge/Live_Demo-insect--pest--recognition.vercel.app-1F5C43?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo">
  </a>
</p>

<div align="center">
  <a href="https://www.python.org/downloads/"><img src="https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white" alt="Python 3.11+"></a>
  <a href="https://pytorch.org/"><img src="https://img.shields.io/badge/PyTorch-2.5%2B-EE4C2C?logo=pytorch&logoColor=white" alt="PyTorch 2.5+"></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs&logoColor=white" alt="Next.js 16"></a>
  <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi&logoColor=white" alt="FastAPI"></a>
</div>

<div align="center">
  <img src="https://img.shields.io/badge/Test_Accuracy-47.17%25-yellow" alt="Test Accuracy">
  <img src="https://img.shields.io/badge/Models-2-blue" alt="Models">
  <img src="https://img.shields.io/badge/Classes-102-purple" alt="Classes">
  <img src="https://img.shields.io/badge/Dataset-7,945-orange" alt="Dataset">
</div>

---

## 📋 Table of Contents
- [Overview](#-overview)
- [Dataset](#-dataset)
- [Models Architecture](#-models-architecture)
- [Performance Comparison](#-performance-comparison)
- [Detailed Per-Class Performance](#-detailed-per-class-performance)
- [Error Analysis](#-error-analysis)
- [Comprehensive Model Comparison](#-comprehensive-model-comparison)
- [Key Features](#-key-features)
- [Installation](#-installation)
- [Usage](#-usage)
- [Local Demo](#-local-demo)
- [Project Structure](#-project-structure)
- [Technologies Used](#-technologies-used)
- [Future Improvements](#-future-improvements)
- [References](#-references)

---

## 🎯 Overview

AgroVision AI (PestScan) is a **web-based pest classification system** that identifies **102 agricultural pest classes** from the IP102 dataset using deep learning. The system compares two convolutional neural networks — **EfficientNet-B0** and **MobileNetV2** — and combines them in a dual-model workflow with explainability, human-in-the-loop verification, and handling guidance.

## Access the live demo at https://insect-pest-recognition.vercel.app/

### 🎓 Academic Context
- **Course**: Machine Learning — Semester 7
- **Project Type**: Final Assignment (UAP)
- **Task**: Multi-class image classification (102 classes)
- **Dataset**: IP102 — Large-Scale Benchmark Dataset for Insect Pest Recognition

### 🌟 Project Highlights
- ✅ Dual-model classification: EfficientNet-B0 (precision) and MobileNetV2 (speed)
- ✅ Consensus logic: **Terverifikasi**, **Perlu Cek Ahli**, and **Beda Prediksi**
- ✅ Grad-CAM heatmaps for visual explanation of model attention
- ✅ Human-in-the-loop label confirmation with audit notes
- ✅ 102-class catalog with real test-set samples and handling guidance
- ✅ Analytics dashboard, model comparison, and searchable scan history
- ✅ Responsive UI with Next.js App Router, Tailwind CSS v4, and a custom botanical palette

---

## 📊 Dataset

### Dataset Information
- **Source**: [IP102 — A Large-Scale Benchmark Dataset for Insect Pest Recognition](https://arxiv.org/abs/1904.02743)
- **Total Images**: 7,945 images (verified splits)
- **Classes**: 102 pest classes
- **Input Size**: 224 × 224 RGB
- **Annotation Format**: `<filename> <label_id>` (0-based target index)
- **Label Mapping**: `class_mapping.csv` (class ID ↔ class name ↔ target index)

### Split Distribution

| Split | Samples | Share | Classes Present |
|-------|---------|-------|-----------------|
| **Train** | 5,502 | 69.3% | 102 |
| **Validation** | 1,222 | 15.4% | 102 |
| **Test** | 1,221 | 15.4% | 102 |
| **Total** | **7,945** | **100%** | **102** |

### 📈 Data Distribution Visualization
```
Train (69.3%)      ████████████████████████████████████████
Validation (15.4%) █████████
Test (15.4%)       █████████
```

### ✅ Dataset Validation
Validation report (`dataset_validation.json`): **passed**

- All 102 classes are present in every split.
- 0 missing images, 0 duplicate annotation entries, 0 unannotated images.
- Test set support: 100 classes × 12 images, 1 class × 11 images, 1 class × 10 images (total 1,221).

### 🖼️ EDA Visualizations
![Class distribution per split](eda/class_distribution_per_split.png)

![Sample training images](eda/sample_images_train.png)

---

## 🏗️ Models Architecture

Both models use ImageNet-pretrained backbones and the same two-stage transfer-learning protocol. The classification head maps features to 102 logits; the best checkpoint is selected by highest validation accuracy (tie-break: lower validation loss).

### 1️⃣ EfficientNet-B0 — Mode Presisi

**Pipeline Overview:**
```
Input (224×224×3, RGB)
    ↓
ImageNet-pretrained EfficientNet-B0 backbone
    ↓
102-class classification head
    ↓
Softmax probabilities + Grad-CAM
```

**Training Configuration:**
- **Stage 1 (Feature Extraction)**: Train head with backbone frozen — 5 epochs, LR 1e-3
- **Stage 2 (Fine-Tuning)**: Unfrozen fine-tuning — LR 1e-4, max 30 epochs, early stopping patience 5
- **Optimizer / Loss**: Adam / CrossEntropyLoss
- **Batch Size**: 32
- **Preprocessing**: Resize 224×224, ImageNet mean `[0.485, 0.456, 0.406]`, std `[0.229, 0.224, 0.225]`
- **Augmentation**: None
- **Random Seed**: 42

**Checkpoint Summary:**
- Best epoch: 16 (fine-tuning stage) · Epochs run: 21
- Best validation accuracy: **48.94%** · Best validation loss: 2.363
- Parameters: 4,138,210 (≈4.14M)
- Checkpoint size: 16.08 MB
- Training duration: 1,439.7 s (≈24.0 min)

---

### 2️⃣ MobileNetV2 — Mode Cepat

**Pipeline Overview:**
```
Input (224×224×3, RGB)
    ↓
ImageNet-pretrained MobileNetV2 (inverted residual blocks)
    ↓
102-class classification head
    ↓
Softmax probabilities + Grad-CAM
```

**Training Configuration:**
- **Stage 1 (Feature Extraction)**: Train head with backbone frozen — 5 epochs, LR 1e-3
- **Stage 2 (Fine-Tuning)**: Unfrozen fine-tuning — LR 1e-4, max 30 epochs, early stopping patience 5
- **Optimizer / Loss**: Adam / CrossEntropyLoss
- **Batch Size**: 32
- **Preprocessing**: Resize 224×224, ImageNet mean/std (same as EfficientNet-B0)
- **Augmentation**: None
- **Random Seed**: 42

**Checkpoint Summary:**
- Best epoch: 12 (fine-tuning stage) · Epochs run: 17
- Best validation accuracy: **48.04%** · Best validation loss: 2.296
- Parameters: 2,354,534 (≈2.35M)
- Checkpoint size: 9.23 MB
- Training duration: 992.0 s (≈16.5 min)

**Evaluation Environment:** Python 3.13.7 · PyTorch 2.11.0+cu126 · torchvision 0.26.0 · NVIDIA GeForce RTX 2050 (CUDA) · inference measured with batch size 32 and 5 warm-up batches (preprocessing excluded).

---

## 📊 Performance Comparison

### 🏆 Overall Test-Set Performance

| Model | Accuracy | Precision (Macro) | Recall (Macro) | F1-Score (Macro) | Parameters | Model Size | Training Time | Inference |
|-------|----------|-------------------|----------------|------------------|------------|------------|---------------|-----------|
| **EfficientNet-B0** | **47.17%** | 47.61% | **47.25%** | **46.48%** | 4.14M | 16.08 MB | 1,439.7 s (~24.0 min) | 2.07 ms/img |
| **MobileNetV2** | 46.52% | **48.14%** | 46.57% | 45.95% | **2.35M** | **9.23 MB** | **992.0 s (~16.5 min)** | **2.01 ms/img** |

> All metrics are read directly from `evaluation/comparison_results.csv` and `experiment_config.json`. No performance numbers are fabricated.

### 📈 Accuracy Comparison
```
EfficientNet-B0  ███████████████████████ 47.17%
MobileNetV2      ██████████████████████  46.52%
```

- Accuracy gap: **0.66 percentage points** in favor of EfficientNet-B0.
- Best validation accuracy: EfficientNet-B0 **48.94%** (epoch 16) vs MobileNetV2 **48.04%** (epoch 12).
- MobileNetV2 is **42.6% smaller** (9.23 vs 16.08 MB) and trains **31.1% faster** (~16.5 vs ~24.0 min), with a slightly faster forward pass.

### 📉 Training & Evaluation Visualizations
![Training comparison](evaluation/training_comparison.png)

Per-epoch histories: `efficientnet_b0/training_history.csv` and `mobilenetv2/training_history.csv`.

---

## 🎯 Detailed Per-Class Performance

Each class is evaluated on 10–12 test images (mostly 12). The tables below highlight the strongest classes by F1-score; full numbers are available in:

- [EfficientNet-B0 classification report](evaluation/classification_report_efficientnet.csv)
- [MobileNetV2 classification report](evaluation/classification_report_mobilenet.csv)

### 🏅 Top 5 Classes by F1-Score

**EfficientNet-B0**

| Class | Precision | Recall | F1-Score |
|-------|-----------|--------|----------|
| oides decempunctata (#63) | 0.86 | 1.00 | **0.92** |
| Papilio xuthus (#74) | 1.00 | 0.83 | **0.91** |
| Pieris canidia (#57) | 0.85 | 0.92 | **0.88** |
| mole cricket (#16) | 0.91 | 0.83 | **0.87** |
| parathrene regalis (#66) | 0.83 | 0.83 | **0.83** |

**MobileNetV2**

| Class | Precision | Recall | F1-Score |
|-------|-----------|--------|----------|
| oides decempunctata (#63) | 1.00 | 1.00 | **1.00** |
| Papilio xuthus (#74) | 1.00 | 0.83 | **0.91** |
| Pieris canidia (#57) | 0.91 | 0.83 | **0.87** |
| Chrysomphalus aonidum (#80) | 0.91 | 0.83 | **0.87** |
| mole cricket (#16) | 0.91 | 0.83 | **0.87** |

### ⚠️ Hardest Classes by F1-Score

**EfficientNet-B0**

| Class | Precision | Recall | F1-Score |
|-------|-----------|--------|----------|
| white backed plant hopper (#9) | 0.00 | 0.00 | **0.00** |
| Thrips (#55) | 0.00 | 0.00 | **0.00** |
| army worm (#24) | 0.07 | 0.08 | **0.08** |
| beet army worm (#40) | 0.08 | 0.08 | **0.08** |
| yellow cutworm (#21) | 0.09 | 0.08 | **0.09** |

**MobileNetV2**

| Class | Precision | Recall | F1-Score |
|-------|-----------|--------|----------|
| Thrips (#55) | 0.00 | 0.00 | **0.00** |
| white backed plant hopper (#9) | 0.00 | 0.00 | **0.00** |
| therioaphis maculata Buckton (#53) | 0.00 | 0.00 | **0.00** |
| beet army worm (#40) | 0.08 | 0.08 | **0.08** |
| flax budworm (#46) | 0.11 | 0.08 | **0.10** |

- Classes with F1 ≥ 0.70: **11** (EfficientNet-B0) vs **16** (MobileNetV2).
- Classes with F1 = 0.00: **2** (EfficientNet-B0) vs **3** (MobileNetV2).

---

## 🔍 Error Analysis

### 📉 Confusion Matrices

**EfficientNet-B0**

![EfficientNet-B0 confusion matrix](evaluation/confusion_matrix_efficientnet.png)

**MobileNetV2**

![MobileNetV2 confusion matrix](evaluation/confusion_matrix_mobilenet.png)

### 🔎 Key Findings

1. **Above-chance but limited accuracy**: Both models reach ~46–47% top-1 accuracy on 102-way classification — far above random guessing (~1%) yet still insufficient for autonomous field decisions.
2. **Large per-class variance**: F1 ranges from 0.00 to 0.92 (EfficientNet-B0) and 0.00 to 1.00 (MobileNetV2). Several difficult classes (e.g., Thrips, white backed plant hopper) are never correctly predicted.
3. **Small test support**: With only 10–12 test images per class, a single image shifts per-class metrics by ~8–10 percentage points; treat per-class comparisons as indicative rather than definitive.
4. **Model trade-off**: EfficientNet-B0 leads on accuracy, recall, and macro F1, while MobileNetV2 has slightly higher macro precision and more classes above F1 0.70 despite lower overall accuracy.
5. **Human-in-the-loop safety net**: The dashboard surfaces uncertainty via consensus status (Terverifikasi / Perlu Cek Ahli / Beda Prediksi), Grad-CAM heatmaps, and manual label confirmation with notes.

> ⚠️ **Disclaimer**: Classification results are decision-support only and are not a substitute for consultation with agricultural extension experts.

---

## 📊 Comprehensive Model Comparison

### Strengths & Weaknesses

| Model | ✅ Strengths | ⚠️ Weaknesses | 💡 Best Use Case |
|-------|-------------|---------------|------------------|
| **EfficientNet-B0** | • Highest test accuracy (47.17%)<br>• Highest recall (47.25%) & macro F1 (46.48%)<br>• Best validation accuracy (48.94%)<br>• Good Grad-CAM localization | • Larger checkpoint (16.08 MB, 4.14M params)<br>• Longer training (~24 min)<br>• Slightly slower inference (2.07 ms/img)<br>• Fewer classes with F1 ≥ 0.70 (11) | Accuracy-oriented validation and "Mode Presisi" |
| **MobileNetV2** | • Compact (9.23 MB, 2.35M params — 42.6% smaller)<br>• Faster training (~16.5 min) and inference (2.01 ms/img)<br>• Highest macro precision (48.14%)<br>• More classes with F1 ≥ 0.70 (16) | • Lower accuracy (46.52%) and macro F1 (45.95%)<br>• Three classes with F1 = 0.00<br>• Lower recall (46.57%) | Resource-constrained, mobile, and "Mode Cepat" field use |

### Consensus Workflow in the App

- **Dual mode**: if both models agree and average top-1 confidence ≥ threshold (default 0.60) → **Terverifikasi**; agree but below threshold → **Perlu Cek Ahli**; top-1 differs → **Beda Prediksi**.
- **Single mode**: top-1 ≥ threshold → **Terverifikasi**, otherwise → **Perlu Cek Ahli**.
- **Manual confirmation**: users can select/confirm the true class with an optional note; the effective status becomes **Terverifikasi** while the original system status is preserved.
- The threshold and defaults can be adjusted in the **Pengaturan** tab.

---

## 🎨 Key Features

### 🖼️ Live Scan
- Upload an image (drag & drop, file picker, or camera capture) up to 10 MB
- Choose **Cepat** (MobileNetV2), **Presisi** (EfficientNet-B0), or **Dual** (both models)
- Top-K predictions with confidence bars and handling guidance
- Toggleable Grad-CAM heatmaps alongside the input image

### 🤝 Human-in-the-Loop
- Manual label confirmation from the 102-class catalog with an optional note
- Searchable scan history with status filters and ⌘K/Ctrl-K shortcut
- Consensus badges: Terverifikasi, Perlu Cek Ahli, Beda Prediksi

### 🔬 Model Comparison & Analytics
- Side-by-side model metrics, training curves, confusion matrices, and per-class F1 gaps
- Analytics summary: scan totals, status distribution, top detected classes, inference latency, dataset validation

### 📚 102-Class Catalog
- Every IP102 class with real test-set sample images, per-model metrics, and general handling guidance
- Global search by class name, ID, or label

### ⚙️ Settings
- Default mode, Top-K, confidence threshold, Grad-CAM default, auto-save history
- Backend/model health status panel

### 🎨 Interface
- Responsive layout for desktop and mobile
- Custom **Botanical Field** palette (forest green, lime accent, sage paper) with layered topographic/grain background assets

---

## 🚀 Installation

### Prerequisites
- Python 3.11 or higher
- Node.js 20.9 or higher (tested with Node 24)
- Trained checkpoints are already included:
  - `efficientnet_b0/best_model.pth`
  - `mobilenetv2/best_model.pth`

### Step 1: Set Up the Backend
```powershell
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Alternative with FastAPI CLI (requires `pip install "fastapi[standard]"`):
```powershell
cd backend
fastapi dev app/main.py --port 8000
```
- Models are loaded at startup (GPU is used automatically when available).

### Step 2: Set Up the Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:3000 in your browser. No `.env.local` is required; the Next.js app proxies service requests to the backend automatically.

### Optional Backend Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `AGROVISION_DEVICE` | `auto` | `auto`, `cpu`, or `cuda` |
| `AGROVISION_DATA_DIR` | `backend/data` | SQLite and upload storage location |
| `AGROVISION_DATASET_ROOT` | from `experiment_config.json` | Catalog sample image source |
| `AGROVISION_CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed frontend origins |
| `AGROVISION_EFFICIENTNET_CHECKPOINT` | `efficientnet_b0/best_model.pth` | Override EfficientNet checkpoint path |
| `AGROVISION_MOBILENET_CHECKPOINT` | `mobilenetv2/best_model.pth` | Override MobileNet checkpoint path |
| `AGROVISION_MAX_UPLOAD_BYTES` | `10485760` (10 MB) | Upload size limit |

---

## 💻 Usage

### Running Locally

1. Start the backend on port 8000 (see Installation).
2. Start the frontend dev server.
3. Open **http://localhost:3000**.

Other frontend commands:
```powershell
npm run build
npm run start
npm run typecheck
```

### Using the Dashboard

1. **Live Scan** — upload/drop a pest photo or use the camera, choose **Cepat**, **Presisi**, or **Dual**, then run the analysis.
2. **Review results** — inspect the consensus badge, top-K predictions, Grad-CAM heatmaps, and handling guidance.
3. **Confirm label** — click **Konfirmasi Label** to choose the true class and add an optional note.
4. **Compare models** — open **Bandingkan Model** for metrics, training curves, confusion matrices, and per-class F1 gaps.
5. **Explore catalog** — browse or search all 102 classes with real test-set samples.
6. **Analytics & Settings** — review scan statistics and adjust default mode, Top-K, confidence threshold, and history behavior.

### Access from Other Devices (Local Network)

`next dev` binds to `0.0.0.0`, so you can open `http://<PC-IP>:3000` from a phone or laptop on the same network. Keep the backend running on port 8000 and allow Node.js through Windows Firewall if prompted.

---

## 🌐 Local Demo

This project runs locally (no public deployment is bundled):

- Landing page: `http://localhost:3000`
- Dashboard: `http://localhost:3000/dashboard`

### Demo Features
- ✅ All three modes (Cepat, Presisi, Dual) available
- ✅ Live upload / camera scanning
- ✅ Grad-CAM visual explanation
- ✅ 102-class catalog and model comparison
- ✅ No installation beyond the backend + frontend steps above

---

## 📁 Project Structure

```
IP102-Pest-Classification/
│
├── backend/                        # FastAPI + PyTorch inference service
│   ├── app/
│   │   ├── main.py                 # App setup, CORS, lifespan, static media
│   │   ├── api/routes/             # Route modules (catalog, predictions, scans, analytics, models, settings, health)
│   │   ├── core/                   # Config & SQLite storage
│   │   ├── schemas/                # Pydantic models
│   │   └── services/               # model, catalog, scan, analytics, guidance, settings services
│   ├── data/                       # Auto-created: scans.db, uploads, heatmap PNGs
│   ├── pyproject.toml
│   └── requirements.txt
│
├── frontend/                       # Next.js App Router + Tailwind CSS v4
│   ├── public/
│   │   ├── samples/                # Real test-set sample images
│   │   └── backgrounds/            # Botanical theme SVG backgrounds + palette preview
│   ├── src/
│   │   ├── app/                    # Landing (/) and dashboard (/dashboard)
│   │   ├── components/
│   │   │   ├── landing/            # Navbar, hero, bento, footer
│   │   │   └── dashboard/          # Shell, sidebar, feed, live scan, panels, compare, catalog, analytics, settings
│   │   ├── data/                   # Static landing metrics snapshot
│   │   └── lib/                    # Service client, types, formatting, constants
│   ├── next.config.ts
│   └── package.json
│
├── efficientnet_b0/                # EfficientNet-B0 checkpoint + training history
│   ├── best_model.pth
│   └── training_history.csv
├── mobilenetv2/                    # MobileNetV2 checkpoint + training history
│   ├── best_model.pth
│   └── training_history.csv
├── evaluation/                     # Comparison CSV, classification reports, confusion matrices, training chart
├── eda/                            # Dataset distribution and sample visualizations
├── experiment_config.json          # Full training/evaluation protocol & metrics
├── dataset_validation.json         # Split validation report
├── class_mapping.csv               # Class ID ↔ class name ↔ target index
└── README.md
```

---

## 🛠️ Technologies Used

### Deep Learning & Data
- ![PyTorch](https://img.shields.io/badge/PyTorch-2.5%2B-EE4C2C?logo=pytorch&logoColor=white)
- ![torchvision](https://img.shields.io/badge/torchvision-0.20%2B-EE4C2C)
- ![NumPy](https://img.shields.io/badge/NumPy-2.0%2B-013243?logo=numpy&logoColor=white)
- ![Pillow](https://img.shields.io/badge/Pillow-10.4%2B-3776AB)
- ![Matplotlib](https://img.shields.io/badge/Matplotlib-3.10%2B-11557C?logo=matplotlib&logoColor=white)

### Backend
- ![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi&logoColor=white)
- ![Uvicorn](https://img.shields.io/badge/Uvicorn-0.30%2B-499848)
- ![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)

### Frontend
- ![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs&logoColor=white)
- ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
- ![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
- ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
- ![Phosphor Icons](https://img.shields.io/badge/Phosphor_Icons-2-1F5C43)

### Environment
- ![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python&logoColor=white)
- ![Node.js](https://img.shields.io/badge/Node.js-20.9%2B-5FA04E?logo=nodedotjs&logoColor=white)
- ![CUDA](https://img.shields.io/badge/CUDA-12.6-76B900?logo=nvidia&logoColor=white)

---

## 📈 Future Improvements

### 🔮 Planned Features
1. **Data Augmentation & Balancing**: add augmentation, class-balanced sampling, and weighted loss to improve minority and hard-class F1.
2. **Calibrated Ensemble**: combine EfficientNet-B0 + MobileNetV2 probabilities with confidence calibration instead of a simple consensus threshold.
3. **More Explainability**: compare Grad-CAM with Grad-CAM++ and Score-CAM.
4. **Edge Deployment**: quantize/export models (ONNX or TorchScript) for low-resource devices.
5. **Offline Field Mode**: PWA support for scanning without continuous connectivity.
6. **Expanded Guidance**: expert-curated handling guidance per pest group instead of name-based heuristics.

### 🔬 Research Directions
- Longer training, higher input resolution, and alternative fine-tuning schedules
- Robustness to field conditions (blur, occlusion, varying lighting)
- Cross-dataset generalization and long-tail learning

---

## 📚 References

### Dataset
- Wu, X., Zhan, C., Lai, Y.-K., Cheng, M.-M., & Yang, J. (2019). *IP102: A Large-Scale Benchmark Dataset for Insect Pest Recognition*. CVPR 2019. [arXiv:1904.02743](https://arxiv.org/abs/1904.02743)

### Model Architectures
- Tan, M., & Le, Q. V. (2019). *EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks*. ICML 2019.
- Sandler, M., Howard, A., Zhu, M., Zhmoginov, A., & Chen, L.-C. (2018). *MobileNetV2: Inverted Residuals and Linear Bottlenecks*. CVPR 2018.
- Selvaraju, R. R., Cogswell, M., Das, A., Vedantam, R., Parikh, D., & Batra, D. (2017). *Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization*. ICCV 2017.
- Deng, J., Dong, W., Socher, R., Li, L.-J., Li, K., & Fei-Fei, L. (2009). *ImageNet: A Large-Scale Hierarchical Image Database*. CVPR 2009.

### Tools & Frameworks
- Paszke, A., et al. (2019). *PyTorch: An Imperative Style, High-Performance Deep Learning Library*. NeurIPS 2019. [Link](https://pytorch.org/)
- FastAPI Documentation. [Link](https://fastapi.tiangolo.com/)
- Next.js Documentation. [Link](https://nextjs.org/docs)
- Tailwind CSS Documentation. [Link](https://tailwindcss.com/docs)
