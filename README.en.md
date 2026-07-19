[Polski](README.md) | **English**

# Lung AI - Chest X-Ray Lung Disease Classification

> A web application supporting preliminary analysis of chest X-ray images (COVID-19, viral pneumonia, normal) using convolutional neural networks, ensemble learning, and explainable AI. Developed as an **engineering thesis project** in Computer Science at Cracow University of Technology.

- **Local setup:** a single `docker compose up --build` - see section [9](#9-installation-and-local-setup)

> [!WARNING]
> This is a **research and educational project**. The models were trained on a public dataset without validation in a real clinical environment. This tool **is not a medical device** and must not be used as a basis for diagnostic or therapeutic decisions.

---

## Table of contents

1. [Overview](#1-overview)
2. [Running the application and test images](#2-running-the-application-and-test-images)
3. [Screenshots](#3-screenshots)
4. [Model results](#4-model-results)
5. [System architecture](#5-system-architecture)
6. [Project structure](#6-project-structure)
7. [Tech stack](#7-tech-stack)
8. [API](#8-api)
9. [Installation and local setup](#9-installation-and-local-setup)
10. [Research methodology](#10-research-methodology)
11. [Model explainability (Grad-CAM)](#11-model-explainability-grad-cam)
12. [Limitations and future work](#12-limitations-and-future-work)
13. [Project information](#13-project-information)

---

## 1. Overview

**Lung AI** is a full stack web application that classifies chest X-ray images into one of three classes: **COVID**, **Normal**, and **Viral Pneumonia**.

### The problem

Chest X-ray imaging is cheap, fast, and widely available, but correct interpretation requires time and radiological experience. During the COVID-19 pandemic, manual analysis of thousands of images became a bottleneck in patient triage.

Existing computer-aided diagnosis (CAD) systems are typically closed platforms integrated with hospital infrastructure (PACS/RIS), requiring authentication, persistent storage of patient data, and expensive licensing. This project takes a different approach:

- **stateless architecture** - no authentication, no database, no persistent image storage,
- **in-memory processing only** - the image reaches the API, is classified, and disappears when the request ends,
- **decision explainability** - single-model predictions are visualized with Grad-CAM heatmaps,
- **ensemble learning** - fusion of three independent CNN architectures via Soft Voting.

### Key features

- X-ray classification with a full probability distribution across all classes,
- four inference modes: VGG-19, EfficientNet-B0, DenseNet-121, or Ensemble (Soft Voting),
- Grad-CAM activation maps overlaid on the input image,
- two-tier input validation (client and server): format, size, parameter correctness,
- full containerization (Docker Compose) for reproducible environments.

---

## 2. Running the application and test images

The application runs locally with a single command (section [9](#9-installation-and-local-setup)); model weights are included in the repository, so no additional configuration is required.

The [`samples/`](samples/) directory contains example X-ray images drawn from the validation set, organized into class subdirectories:

```
samples/
├── COVID/
├── Normal/
└── Viral Pneumonia/
```

The subdirectory name serves as the ground-truth label, and original filenames are preserved for traceability against the source dataset.

> [!NOTE]
> Inference runs on CPU. The first request to a given architecture includes loading the model into memory and is slower than subsequent ones. **Ensemble** mode runs three networks and is noticeably slower than single models.

---

## 3. Screenshots

### Main view - configuration and model selection

The `Upload & Configure` panel allows selecting an architecture (with its Macro F1-score displayed) and uploading an X-ray image.

![Main application view](docs/app/main-view.png)

### Classification result

The result panel shows the model used, the dominant class, a confidence score, a detailed probability distribution, and a disclaimer about the tool's supporting role.

![Classification result](docs/app/result.png)

### Grad-CAM visualization

The `Show AI Focus` toggle overlays an activation map highlighting the regions that most influenced the network's decision.

![Grad-CAM heatmap](docs/app/gradcam.png)

### Input validation

Rejection of unsupported file formats and oversized payloads, handled independently on the frontend and backend.

![File validation](docs/app/validation.png)

---

## 4. Model results

Evaluation was performed on a validation set of **3,030 images**. Due to class imbalance, **Macro F1-score** was chosen as the primary metric instead of plain accuracy.

### Summary

| Model | Macro F1-score | Macro Average AUC | Training time |
| --- | --- | --- | --- |
| **Ensemble (Soft Voting)** | **0.96918** | **0.9969** | - |
| VGG-19 | 0.9521 | 0.9943 | ~11 min 10 s |
| EfficientNet-B0 | 0.9499 | 0.9935 | ~5 min 27 s |
| DenseNet-121 | 0.9127 | 0.9846 | ~9 min 29 s |

### Per-class AUC (One-vs-Rest)

| Model | COVID | Normal | Viral Pneumonia | Macro Avg |
| --- | --- | --- | --- | --- |
| **Ensemble (Soft Voting)** | **0.9963** | **0.9952** | **0.9993** | **0.9969** |
| VGG-19 | 0.9930 | 0.9912 | 0.9988 | 0.9943 |
| EfficientNet-B0 | 0.9913 | 0.9903 | 0.9988 | 0.9935 |
| DenseNet-121 | 0.9795 | 0.9790 | 0.9952 | 0.9846 |

### Ensemble learning (Soft Voting)

Unlike hard voting, which operates only on final labels, **Soft Voting** averages the raw probability vectors from the `Softmax` layers of all three networks:

```
P_ensemble(c) = (P_VGG19(c) + P_EfficientNetB0(c) + P_DenseNet121(c)) / 3
```

An incorrect but low-confidence prediction from one model is therefore corrected by consistent, high-confidence predictions from the other two. Fusing three structurally different architectures smooths out model-specific errors and yields a result higher than any individual classifier.

Full computations with saved outputs are available in the notebooks:

- [`notebooks/Confusion_Matrices.ipynb`](notebooks/Confusion_Matrices.ipynb) - confusion matrices, classification reports, and Macro F1-score for all models and the ensemble,
- [`notebooks/ROC_One_vs_Rest_(OvR).ipynb`](notebooks/ROC_One_vs_Rest_%28OvR%29.ipynb) - One-vs-Rest ROC curves and AUC values.

---

## 5. System architecture

The application follows a **client-server** architecture across two Docker containers.

```
┌──────────────────────┐                       ┌────────────────────────────────┐
│      Frontend        │   POST /api/predict   │           Backend              │
│   React 19 + Vite    │  ──── multipart ───▶  │           FastAPI              │
│                      │      ?model=vgg       │                                │
│  - model selection   │                       │  ┌──────────────────────────┐  │
│  - upload + validate │  ◀──── JSON ────────   │  │      ModelService        │  │
│  - probability view  │   + base64 heatmap     │  │   in-memory model cache  │  │
│  - Grad-CAM overlay  │                        │  │  Soft Voting (ensemble)  │  │
└──────────────────────┘                        │  └──────────────────────────┘  │
                                                │  ┌──────────────────────────┐  │
                                                │  │  ExplainabilityService   │  │
                                                │  │        Grad-CAM          │  │
                                                │  └──────────────────────────┘  │
                                                └────────────────────────────────┘
                                                   No database, no sessions
                                             Image exists only for the request duration
```

### Inference flow

1. The user selects a model and uploads an image; the frontend validates MIME type and file size.
2. The image is sent as `multipart/form-data`, with the architecture identifier passed as the `model` query parameter.
3. The backend performs independent validation: only `image/jpeg` and `image/png` are accepted (`400`), with a 10 MB size limit (`413`).
4. `ModelService` decodes the image via Pillow, converts it to RGB (stripping any alpha channel), resizes it to **224x224**, and expands it into a `(1, 224, 224, 3)` batch tensor.
5. Inference is executed. In `ensemble` mode, probability vectors from three networks are collected and averaged.
6. For single models, a Grad-CAM heatmap is generated and base64-encoded.
7. A JSON response is returned; image data leaves memory when the request completes.

### Model lifecycle

`ModelService` is a singleton implementing **lazy loading with caching**: a model is read from disk on the first request for that architecture and then kept in process memory, eliminating disk I/O on subsequent calls. The first request to a given architecture is therefore slower than the ones that follow.

> [!NOTE]
> **Preprocessing consistency.** Images are fed to the networks as raw pixel values in the 0-255 range, exactly as produced by `image_dataset_from_directory` during training. Augmentation layers are baked into the saved models and remain inactive during inference. This guarantees full training-inference parity.

---

## 6. Project structure

```
lung-xray-classifier/
├── backend/
│   ├── app/
│   │   ├── main.py                       # FastAPI instance, CORS, /health, /api router
│   │   ├── config.py                     # Paths, model map, Grad-CAM config, class names
│   │   ├── routers/
│   │   │   └── predict.py                # /api/predict endpoint, request validation
│   │   └── services/
│   │       ├── model_service.py          # Model cache, inference, Soft Voting
│   │       └── explainability_service.py # Grad-CAM: model surgery, gradients, overlay
│   ├── models/                           # Trained network weights (.keras)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── features/                 # Upload zone, model selector, result card
│   │   │   ├── layout/                   # Header and page layout
│   │   │   └── ui/                       # Design system primitives
│   │   ├── hooks/
│   │   │   └── useImageClassification.js # Classification flow logic
│   │   ├── services/
│   │   │   └── api.js                    # HTTP client (axios)
│   │   ├── constants/
│   │   │   └── models.js                 # Model definitions and metrics
│   │   └── utils/
│   │       └── helpers.js                # File validation, formatting
│   ├── package.json
│   └── Dockerfile
├── notebooks/
│   ├── Training_VGG19.ipynb              # W&B sweep, 30 runs
│   ├── Training_EfficientNetB0.ipynb
│   ├── Training_DenseNet121.ipynb
│   ├── Confusion_Matrices.ipynb          # Confusion matrices, Macro F1, ensemble evaluation
│   └── ROC_One_vs_Rest_(OvR).ipynb       # ROC curves and AUC
├── samples/                              # Example X-ray images for testing
├── docs/                                 # Documentation screenshots
├── docker-compose.yml
├── LICENSE
└── README.md
```

> [!NOTE]
> Trained model weights are included in the repository under `backend/models/`, so the application is ready to run immediately after cloning, without repeating the training process.

---

## 7. Tech stack

### Backend

| Technology | Role |
| --- | --- |
| **Python 3.10** | Server-side language |
| **FastAPI** | REST API framework, validation, OpenAPI docs |
| **Uvicorn** | ASGI server |
| **TensorFlow / Keras** | Model loading, inference, gradient computation |
| **NumPy** | Image tensor operations |
| **Pillow** | Image decoding, resizing, blending |
| **Matplotlib** | `jet` colormap for Grad-CAM visualization |

### Frontend

| Technology | Version | Role |
| --- | --- | --- |
| **React** | 19.2 | UI library |
| **Vite** | 7.2 | Bundler and dev server |
| **Tailwind CSS** | 4.1 | Utility-first styling |
| **daisyUI** | 5.5 | Component layer on top of Tailwind |
| **axios** | 1.13 | HTTP client |
| **motion** | 12.23 | UI animations |
| **lucide-react** | 0.562 | Icon set |
| **class-variance-authority**, **clsx**, **tailwind-merge** | - | CSS class variants and composition |

### Machine learning and experiments

| Technology | Role |
| --- | --- |
| **TensorFlow / Keras** | CNN training, Mixed Precision |
| **Weights & Biases** | Experiment tracking, Sweeps, model checkpoints |
| **scikit-learn** | Metrics: F1-score, confusion matrices, ROC, AUC |
| **seaborn**, **matplotlib** | Evaluation result visualization |
| **Google Colab (NVIDIA L4)** | Compute environment |

### Infrastructure

| Technology | Role |
| --- | --- |
| **Docker / Docker Compose** | Containerization and orchestration |

---

## 8. API

Interactive OpenAPI documentation is available at `http://localhost:8000/docs` (Swagger UI).

### `GET /health`

Service health check.

```json
{ "status": "ok", "service": "Lung X-Ray Classifier API" }
```

### `POST /api/predict`

Classifies an uploaded chest X-ray image.

**Parameters:**

| Parameter | Location | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `file` | `multipart/form-data` | file | - | X-ray image, `image/jpeg` or `image/png`, max 10 MB |
| `model` | query string | string | `vgg` | Architecture identifier: `vgg`, `efficientnet`, `densenet`, `ensemble` |

**Example request:**

```bash
curl -X POST "http://localhost:8000/api/predict?model=ensemble" \
  -F "file=@samples/COVID/COVID-1.png"
```

**Response** (`200 OK`):

```json
{
  "class": "Viral Pneumonia",
  "confidence": 0.9851,
  "model_used": "Ensemble (Fusion)",
  "heatmap_base64": "data:image/jpeg;base64,...",
  "all_predictions": {
    "COVID": 0.0079,
    "Normal": 0.0070,
    "Viral Pneumonia": 0.9851
  }
}
```

| Field | Type | Description |
| --- | --- | --- |
| `class` | string | Class with the highest probability |
| `confidence` | float | Probability of the dominant class |
| `model_used` | string | Architecture used (`Ensemble (Fusion)` for the ensemble) |
| `heatmap_base64` | string \| null | Grad-CAM heatmap as a data URI; `null` in `ensemble` mode |
| `all_predictions` | object | Probability distribution across all classes |

> [!NOTE]
> Grad-CAM is not generated in `ensemble` mode, since the method requires a single target convolutional layer and the ensemble has no shared target layer. In this mode `heatmap_base64` is `null`.

**Error codes:**

| Code | Cause |
| --- | --- |
| `400` | Unsupported file format or unknown model identifier |
| `413` | File exceeds the 10 MB size limit |
| `422` | Missing required `file` field |
| `500` | Stream read failure or inference pipeline error |

---

## 9. Installation and local setup

### Prerequisites

- **Docker** and **Docker Compose**
- roughly 4 GB of free RAM (ensemble mode keeps three models in memory simultaneously)

### Running with Docker Compose

Trained model weights are included in the repository, so the application is ready to run straight after cloning:

```bash
git clone https://github.com/mjkj09/lung-xray-classifier.git
cd lung-xray-classifier
docker compose up --build
```

The first run builds the images (downloading TensorFlow and npm dependencies) and may take several minutes. The provided `docker-compose.yml` is intended for **development**: it mounts source directories as volumes and runs both services with hot reload.

Models are loaded lazily on the first request to a given architecture, so the first classification is slower than subsequent ones.

Once running:

| Service | Address |
| --- | --- |
| Application UI | `http://localhost:5173` |
| API | `http://localhost:8000` |
| OpenAPI docs | `http://localhost:8000/docs` |

### Running without Docker

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # Linux / macOS
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

---

## 10. Research methodology

### 10.1. Dataset

The project uses the public **[COVID-19 Radiography Database](https://www.kaggle.com/datasets/tawsifurrahman/covid19-radiography-database)**, compiled by researchers from Qatar University and the University of Dhaka.

| Class | Images | Share |
| --- | --- | --- |
| Normal | 10,192 | 67.26% |
| COVID | 3,616 | 23.86% |
| Viral Pneumonia | 1,345 | 8.89% |
| **Total** | **15,153** | **100%** |

The *Lung Opacity* class (6,012 images, non-COVID infections) was excluded to isolate the distinction between viral infections and healthy lungs. The provided lung segmentation masks were also intentionally omitted in favor of an end-to-end approach.

### 10.2. Data preparation

- resizing to **224x224 px** (native resolution for ImageNet weights),
- one-hot label encoding (`label_mode='categorical'`),
- an **80:20** split with a fixed `seed=123` guaranteeing full reproducibility:
  - training set: 12,123 images (8,161 Normal, 2,880 COVID, 1,082 Viral Pneumonia),
  - validation set: 3,030 images (2,031 Normal, 736 COVID, 263 Viral Pneumonia),
- augmentation baked into the model and active only during training: horizontal `RandomFlip`, `RandomRotation`, and `RandomZoom` with ranges treated as hyperparameters,
- input pipeline optimization via `.cache()` and `.prefetch(AUTOTUNE)`.

### 10.3. Transfer learning

All three architectures were trained using **transfer learning** following an identical procedure:

1. initialization with **ImageNet** pretrained weights (`include_top=False`),
2. freezing the base model (`trainable = False`) to preserve learned feature extractors,
3. a custom classification head: `GlobalAveragePooling2D` → `Dense(dense_units, relu)` → `Dropout` → `Dense(3)` → `Activation('softmax', dtype='float32')`.

Separating the final dense layer from the activation and forcing `float32` output is required for numerical stability under Mixed Precision.

**Training parameters:** **Adam** optimizer, `categorical_crossentropy` loss, **Mixed Precision** (`mixed_float16`) enabling `batch_size = 64`, hardware: **NVIDIA L4** (24 GB VRAM) on Google Colab.

### 10.4. Hyperparameter optimization

Tuning was automated with **Weights & Biases Sweeps** using **Bayesian optimization**, maximizing `val_f1_score`. A total of **90 independent runs** were executed (30 per architecture), each lasting 15 epochs. The `WandbModelCheckpoint` callback with `save_best_only=True` preserved the optimal weights from each run.

| Hyperparameter | Range |
| --- | --- |
| `learning_rate` | [5e-5, 1e-3] (log-uniform) |
| `dropout_rate` | [0.2, 0.5] |
| `dense_units` | {64, 128, 256, 512} |
| `rotation_amount` | [0, 0.2] |
| `zoom_amount` | [0, 0.2] |

**Selected configurations:**

| Model | learning_rate | dropout | rotation | zoom | dense_units |
| --- | --- | --- | --- | --- | --- |
| VGG-19 | 0.00099 | 0.45 | 0.01 | 0.08 | 512 |
| EfficientNet-B0 | 0.00016 | 0.24 | 0.02 | 0.04 | 512 |
| DenseNet-121 | 0.00029 | 0.32 | 0.01 | 0.13 | 512 |

These values are encoded in the weight filenames under `backend/models/`.

**Key finding:** across all three architectures, `rotation_amount` proved the most important parameter, with a **strongly negative** correlation to performance - every selected configuration converged toward values close to zero. This follows from the nature of medical imaging: lungs in a chest X-ray have a fixed top-down orientation, so aggressive rotation introduced noise absent from real examinations.

---

## 11. Model explainability (Grad-CAM)

High numerical performance does not guarantee that a network bases its decisions on medically meaningful features. **Grad-CAM** (Gradient-weighted Class Activation Mapping) was implemented to inspect the decision process.

### Implementation

The models are saved as nested Keras Functional API structures, where the backbone is a single layer of the parent model. This required splitting the model into two parts:

1. a **feature extractor** - from input to the target convolutional layer and the backbone output,
2. a **classifier head** - rebuilt from the layers following the backbone.

Gradients of the winning class with respect to the target layer activations are spatially averaged (global average pooling), producing channel importance weights. The weighted sum of feature maps, after ReLU and normalization, is colored with the `jet` colormap and blended with the original image (`alpha = 0.4`).

Target layers were selected individually per architecture:

| Architecture | Backbone | Target layer |
| --- | --- | --- |
| VGG-19 | `vgg19` | `block5_conv4` |
| EfficientNet-B0 | `efficientnetb0` | `top_activation` |
| DenseNet-121 | `densenet121` | `relu` |

### Qualitative findings

**Disease classes (COVID, Viral Pneumonia)** - both top architectures concentrate activations within the lung fields, ignoring background outside the patient's body. Predictions can be considered technically credible.

**Normal class** - analysis revealed two distinct strategies:

1. **Anatomical strategy** - models activate around the clavicles, upper spine, and shoulders. This is algorithmically sensible: with no pathological features inside the lungs, the network seeks confirmation of correct chest anatomy.

2. **Shortcut learning** - in some cases models based their decision on image corners and the "L" marker characteristic of the dataset, despite very high classification confidence (98.33% for VGG-19). The network found a correlation between background artifacts and the healthy patient class. This behavior is numerically effective but risky for deployment, since the decision is not grounded in the patient's clinical state.

Identifying this phenomenon is a substantive research finding and directly informs the direction of future work.

---

## 12. Limitations and future work

### Limitations

- models trained on a single public dataset, without external validation on data from other institutions,
- no clinical validation or radiologist review,
- diagnostic scope limited to three classes,
- documented *shortcut learning* in some Normal class cases,
- no explainability available in ensemble mode,
- no DICOM support (the application accepts only JPEG and PNG),
- CORS configuration allows all origins and must be restricted before any production deployment.

### Future work

- **lung segmentation (ROI)** - cropping the lung region beforehand to eliminate shortcut learning,
- **broader diagnostic scope** covering bacterial pneumonia and tuberculosis, which matters for antibiotic therapy selection,
- **Active Learning** - allowing radiologists to correct erroneous predictions and periodically retrain the model,
- **DICOM integration** enabling data exchange with hospital systems,
- **native mobile application** to increase accessibility.

---

## 13. Project information

- **Type:** engineering thesis (B.Eng.)
- **Field:** Computer Science
- **University:** Cracow University of Technology
- **Author:** Mikołaj Munik
- **Supervisor:** Radosław Kycia, PhD
- **License:** [MIT](LICENSE)

### Datasets and references

- T. Rahman, M. Chowdhury, A. Khandakar, *COVID-19 Radiography Database*, Kaggle, 2021
- M. Chowdhury et al., *Can AI help in screening Viral and COVID-19 pneumonia?*, IEEE Access, vol. 8, 2020
- T. Rahman et al., *Exploring the Effect of Image Enhancement Techniques on COVID-19 Detection using Chest X-ray Images*, Computers in Biology and Medicine, vol. 132, 2020
- K. Simonyan, A. Zisserman, *Very Deep Convolutional Networks for Large-Scale Image Recognition*, arXiv:1409.1556, 2014
- G. Huang et al., *Densely Connected Convolutional Networks*, CVPR, 2017
- M. Tan, Q. Le, *EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks*, ICML, 2019
- R. R. Selvaraju et al., *Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization*, ICCV, 2017

---

> This project was prepared for educational and research purposes. It is not a medical device under applicable regulations and must not be used to make diagnostic or therapeutic decisions. Every result requires verification by a qualified specialist.
