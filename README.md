**Polski** | [English](README.en.md)

# Lung AI - klasyfikacja chorób płuc na zdjęciach RTG

> Aplikacja webowa wspomagająca wstępną analizę zdjęć rentgenowskich klatki piersiowej (COVID-19, wirusowe zapalenie płuc, obraz prawidłowy) z wykorzystaniem konwolucyjnych sieci neuronowych, uczenia zespołowego i wyjaśnialnej sztucznej inteligencji. Projekt zrealizowany w ramach **pracy inżynierskiej** na kierunku Informatyka, Politechnika Krakowska.

- **Uruchomienie lokalne:** jedna komenda `docker compose up --build` - patrz sekcja [9](#9-instalacja-i-uruchomienie-lokalne)

> [!WARNING]
> Projekt ma charakter **badawczy i edukacyjny**. Modele wytrenowano na publicznym zbiorze danych, bez walidacji w rzeczywistym środowisku klinicznym. Narzędzie **nie jest wyrobem medycznym** i nie może stanowić podstawy decyzji diagnostycznych ani terapeutycznych.

---

## Spis treści

1. [Opis projektu](#1-opis-projektu)
2. [Uruchomienie i zdjęcia testowe](#2-uruchomienie-i-zdjęcia-testowe)
3. [Screenshoty aplikacji](#3-screenshoty-aplikacji)
4. [Wyniki modeli](#4-wyniki-modeli)
5. [Architektura systemu](#5-architektura-systemu)
6. [Struktura projektu](#6-struktura-projektu)
7. [Technologie i zależności](#7-technologie-i-zależności)
8. [API](#8-api)
9. [Instalacja i uruchomienie lokalne](#9-instalacja-i-uruchomienie-lokalne)
10. [Metodyka badawcza](#10-metodyka-badawcza)
11. [Wyjaśnialność modelu (Grad-CAM)](#11-wyjaśnialność-modelu-grad-cam)
12. [Ograniczenia i kierunki rozwoju](#12-ograniczenia-i-kierunki-rozwoju)
13. [Informacje o projekcie](#13-informacje-o-projekcie)

---

## 1. Opis projektu

**Lung AI** to aplikacja webowa typu Full Stack klasyfikująca zdjęcia rentgenowskie klatki piersiowej do jednej z trzech klas: **COVID**, **Normal** oraz **Viral Pneumonia**.

### Jaki problem rozwiązuje?

Badanie RTG klatki piersiowej jest tanie, szybkie i powszechnie dostępne, ale jego poprawna interpretacja wymaga czasu i doświadczenia radiologicznego. W okresie pandemii COVID-19 ręczna analiza tysięcy obrazów stała się wąskim gardłem procesu wstępnej oceny pacjentów.

Istniejące systemy wspomagania diagnostyki obrazowej (CAD) to zwykle zamknięte platformy zintegrowane z infrastrukturą szpitalną (PACS/RIS), wymagające logowania, trwałego przechowywania danych pacjentów i kosztownych licencji. Projekt przyjmuje odmienną filozofię:

- **architektura bezstanowa** - brak logowania, brak bazy danych, brak trwałego przechowywania obrazów,
- **przetwarzanie wyłącznie w pamięci RAM** - obraz trafia do API, jest klasyfikowany i znika wraz z zakończeniem żądania,
- **wyjaśnialność decyzji** - predykcja pojedynczego modelu jest wizualizowana mapą cieplną Grad-CAM,
- **uczenie zespołowe** - fuzja trzech niezależnych architektur CNN metodą Soft Voting.

### Kluczowe funkcje

- klasyfikacja zdjęcia RTG wraz z rozkładem prawdopodobieństw dla wszystkich klas,
- wybór jednego z czterech trybów: VGG-19, EfficientNet-B0, DenseNet-121 lub Ensemble (Soft Voting),
- wizualizacja obszarów decyzyjnych sieci (Grad-CAM) nakładana na obraz wejściowy,
- dwustopniowa walidacja danych wejściowych (klient i serwer): format, rozmiar, poprawność parametrów,
- pełna konteneryzacja (Docker Compose) zapewniająca powtarzalność środowiska.

---

## 2. Uruchomienie i zdjęcia testowe

Aplikacja uruchamiana jest lokalnie jedną komendą (sekcja [9](#9-instalacja-i-uruchomienie-lokalne)); wagi modeli są dołączone do repozytorium, więc nie wymaga to żadnej dodatkowej konfiguracji.

Do przetestowania aplikacji przygotowano katalog [`samples/`](samples/) zawierający przykładowe zdjęcia RTG pochodzące ze zbioru walidacyjnego, uporządkowane w podkatalogi odpowiadające klasom:

```
samples/
├── COVID/
├── Normal/
└── Viral Pneumonia/
```

Nazwa podkatalogu stanowi etykietę referencyjną, a nazwy plików zachowano zgodnie ze zbiorem źródłowym, co pozwala na ich identyfikację.

> [!NOTE]
> Inferencja wykonywana jest na CPU. Pierwsze żądanie do danej architektury obejmuje wczytanie modelu do pamięci i jest wolniejsze od kolejnych. Tryb **Ensemble** uruchamia trzy sieci, więc jest zauważalnie wolniejszy od modeli pojedynczych.

---

## 3. Screenshoty aplikacji

### Widok główny - konfiguracja i wybór modelu

Panel `Upload & Configure` pozwala wybrać architekturę (z podglądem jej Macro F1-score) oraz wgrać zdjęcie RTG.

![Widok główny aplikacji](docs/app/main-view.png)

### Wynik klasyfikacji

Panel wynikowy prezentuje nazwę wykorzystanego modelu, dominującą klasę, wskaźnik pewności (*Confidence Score*), szczegółowy rozkład prawdopodobieństw oraz notę informującą o wspomagającym charakterze narzędzia.

![Wynik klasyfikacji](docs/app/result.png)

### Wizualizacja Grad-CAM

Funkcja `Show AI Focus` nakłada na zdjęcie mapę aktywacji wskazującą obszary, które w największym stopniu wpłynęły na decyzję sieci.

![Mapa cieplna Grad-CAM](docs/app/gradcam.png)

### Walidacja danych wejściowych

Odrzucenie niewspieranego formatu pliku oraz przekroczenia limitu rozmiaru, obsługiwane niezależnie po stronie frontendu i backendu.

![Walidacja plików](docs/app/validation.png)

---

## 4. Wyniki modeli

Ewaluację przeprowadzono na zbiorze walidacyjnym liczącym **3030 obrazów**. Ze względu na niezbalansowanie klas jako metrykę wiodącą przyjęto **Macro F1-score** zamiast prostej trafności (*Accuracy*).

### Zestawienie zbiorcze

| Model | Macro F1-score | Macro Average AUC | Czas treningu |
| --- | --- | --- | --- |
| **Ensemble (Soft Voting)** | **0.96918** | **0.9969** | - |
| VGG-19 | 0.9521 | 0.9943 | ~11 min 10 s |
| EfficientNet-B0 | 0.9499 | 0.9935 | ~5 min 27 s |
| DenseNet-121 | 0.9127 | 0.9846 | ~9 min 29 s |

### AUC w podziale na klasy (One-vs-Rest)

| Model | COVID | Normal | Viral Pneumonia | Macro Avg |
| --- | --- | --- | --- | --- |
| **Ensemble (Soft Voting)** | **0.9963** | **0.9952** | **0.9993** | **0.9969** |
| VGG-19 | 0.9930 | 0.9912 | 0.9988 | 0.9943 |
| EfficientNet-B0 | 0.9913 | 0.9903 | 0.9988 | 0.9935 |
| DenseNet-121 | 0.9795 | 0.9790 | 0.9952 | 0.9846 |

### Uczenie zespołowe (Soft Voting)

W przeciwieństwie do głosowania twardego (*Hard Voting*), które operuje wyłącznie na końcowych etykietach, **Soft Voting** uśrednia surowe wektory prawdopodobieństw z warstw `Softmax` wszystkich trzech sieci:

```
P_ensemble(c) = (P_VGG19(c) + P_EfficientNetB0(c) + P_DenseNet121(c)) / 3
```

Dzięki temu błędna, ale niepewna predykcja jednego modelu zostaje skorygowana przez zgodne i pewne wskazania pozostałych dwóch. Fuzja trzech odmiennych konstrukcyjnie architektur wygładza błędy specyficzne dla poszczególnych sieci i daje wynik wyższy niż jakikolwiek pojedynczy klasyfikator.

Pełne wyliczenia wraz z zapisanymi wynikami znajdują się w notebookach:

- [`notebooks/Confusion_Matrices.ipynb`](notebooks/Confusion_Matrices.ipynb) - macierze pomyłek, raporty klasyfikacji oraz Macro F1-score dla wszystkich modeli i zespołu,
- [`notebooks/ROC_One_vs_Rest_(OvR).ipynb`](notebooks/ROC_One_vs_Rest_%28OvR%29.ipynb) - krzywe ROC w strategii One-vs-Rest i wartości AUC.

---

## 5. Architektura systemu

Aplikacja działa w architekturze **klient-serwer**, w dwóch kontenerach Docker.

```
┌──────────────────────┐                       ┌────────────────────────────────┐
│      Frontend        │   POST /api/predict   │           Backend              │
│   React 19 + Vite    │  ──── multipart ───▶  │           FastAPI              │
│                      │      ?model=vgg       │                                │
│  - wybór modelu      │                       │  ┌──────────────────────────┐  │
│  - upload i walidacja│  ◀──── JSON ────────   │  │      ModelService        │  │
│  - rozkład predykcji │   + heatmap base64     │  │  cache modeli w pamięci  │  │
│  - podgląd Grad-CAM  │                        │  │  Soft Voting (ensemble)  │  │
└──────────────────────┘                        │  └──────────────────────────┘  │
                                                │  ┌──────────────────────────┐  │
                                                │  │  ExplainabilityService   │  │
                                                │  │        Grad-CAM          │  │
                                                │  └──────────────────────────┘  │
                                                └────────────────────────────────┘
                                                  Brak bazy danych i sesji
                                             Obraz istnieje tylko w czasie żądania
```

### Przepływ inferencji

1. Użytkownik wybiera model i wgrywa zdjęcie; frontend waliduje typ MIME i rozmiar pliku.
2. Obraz trafia do API jako `multipart/form-data`, a identyfikator architektury jako parametr zapytania `model`.
3. Backend przeprowadza niezależną walidację: dopuszcza wyłącznie `image/jpeg` i `image/png` (`400`) oraz pliki do 10 MB (`413`).
4. `ModelService` dekoduje obraz przez Pillow, konwertuje do RGB (usuwając ewentualny kanał alfa), skaluje do **224x224** i rozszerza do tensora wsadowego `(1, 224, 224, 3)`.
5. Wykonywana jest inferencja. Dla trybu `ensemble` pobierane są wektory prawdopodobieństw z trzech sieci i uśredniane arytmetycznie.
6. Dla modeli pojedynczych generowana jest mapa Grad-CAM kodowana do base64.
7. Zwracany jest JSON z predykcją; dane obrazowe znikają z pamięci wraz z zakończeniem żądania.

### Zarządzanie modelami

`ModelService` jest singletonem realizującym **leniwe ładowanie z cache'owaniem**: model wczytywany jest z dysku przy pierwszym żądaniu, po czym pozostaje w pamięci procesu, co eliminuje narzut wczytywania wag przy kolejnych wywołaniach. Pierwsze żądanie do danej architektury jest zatem wolniejsze od następnych.

> [!NOTE]
> **Spójność preprocessingu.** Obrazy podawane są na wejście sieci jako surowe wartości pikseli w zakresie 0-255, dokładnie tak, jak zwracała je funkcja `image_dataset_from_directory` w procesie treningu. Warstwy augmentacji są wbudowane w zapisane modele i pozostają nieaktywne podczas inferencji. Zapewnia to pełną parytetowość między treningiem a wdrożeniem.

---

## 6. Struktura projektu

```
lung-xray-classifier/
├── backend/
│   ├── app/
│   │   ├── main.py                       # Instancja FastAPI, CORS, /health, router /api
│   │   ├── config.py                     # Ścieżki, mapa modeli, konfiguracja Grad-CAM, klasy
│   │   ├── routers/
│   │   │   └── predict.py                # Endpoint /api/predict, walidacja żądania
│   │   └── services/
│   │       ├── model_service.py          # Cache modeli, inferencja, Soft Voting
│   │       └── explainability_service.py # Grad-CAM: rozdzielenie modelu, gradienty, overlay
│   ├── models/                           # Wagi wytrenowanych sieci (.keras)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── features/                 # Strefa uploadu, selektor modelu, karta wyniku
│   │   │   ├── layout/                   # Nagłówek i układ strony
│   │   │   └── ui/                       # Komponenty bazowe systemu designu
│   │   ├── hooks/
│   │   │   └── useImageClassification.js # Logika sterująca procesem klasyfikacji
│   │   ├── services/
│   │   │   └── api.js                    # Klient HTTP (axios)
│   │   ├── constants/
│   │   │   └── models.js                 # Definicje modeli i ich metryk
│   │   └── utils/
│   │       └── helpers.js                # Walidacja plików, formatowanie
│   ├── package.json
│   └── Dockerfile
├── notebooks/
│   ├── Training_VGG19.ipynb              # Sweep W&B, 30 przebiegów
│   ├── Training_EfficientNetB0.ipynb
│   ├── Training_DenseNet121.ipynb
│   ├── Confusion_Matrices.ipynb          # Macierze pomyłek, Macro F1, ewaluacja zespołu
│   └── ROC_One_vs_Rest_(OvR).ipynb       # Krzywe ROC i AUC
├── samples/                              # Przykładowe zdjęcia RTG do testów
├── docs/                                 # Zrzuty ekranu do dokumentacji
├── docker-compose.yml
├── LICENSE
└── README.md
```

> [!NOTE]
> Wagi wytrenowanych modeli są dołączone do repozytorium w katalogu `backend/models/`, dzięki czemu aplikacja jest gotowa do uruchomienia bezpośrednio po sklonowaniu, bez konieczności powtarzania procesu treningu.

---

## 7. Technologie i zależności

### Backend

| Technologia | Rola |
| --- | --- |
| **Python 3.10** | Język warstwy serwerowej |
| **FastAPI** | Framework REST API, walidacja, dokumentacja OpenAPI |
| **Uvicorn** | Serwer ASGI |
| **TensorFlow / Keras** | Wczytywanie modeli, inferencja, obliczanie gradientów |
| **NumPy** | Operacje na tensorach obrazów |
| **Pillow** | Dekodowanie, skalowanie i mieszanie obrazów |
| **Matplotlib** | Mapa kolorów `jet` dla wizualizacji Grad-CAM |

### Frontend

| Technologia | Wersja | Rola |
| --- | --- | --- |
| **React** | 19.2 | Biblioteka UI |
| **Vite** | 7.2 | Bundler i serwer deweloperski |
| **Tailwind CSS** | 4.1 | Stylowanie utility-first |
| **daisyUI** | 5.5 | Warstwa komponentów na Tailwind |
| **axios** | 1.13 | Klient HTTP |
| **motion** | 12.23 | Animacje interfejsu |
| **lucide-react** | 0.562 | Zestaw ikon |
| **class-variance-authority**, **clsx**, **tailwind-merge** | - | Warianty i komponowanie klas CSS |

### Uczenie maszynowe i eksperymenty

| Technologia | Rola |
| --- | --- |
| **TensorFlow / Keras** | Trening sieci konwolucyjnych, Mixed Precision |
| **Weights & Biases** | Śledzenie eksperymentów, Sweeps, checkpointy modeli |
| **scikit-learn** | Metryki: F1-score, macierze pomyłek, ROC, AUC |
| **seaborn**, **matplotlib** | Wizualizacja wyników ewaluacji |
| **Google Colab (NVIDIA L4)** | Środowisko obliczeniowe |

### Infrastruktura

| Technologia | Rola |
| --- | --- |
| **Docker / Docker Compose** | Konteneryzacja i orkiestracja środowiska |

---

## 8. API

Interaktywna dokumentacja OpenAPI dostępna jest pod `http://localhost:8000/docs` (Swagger UI).

### `GET /health`

Sprawdzenie stanu usługi.

```json
{ "status": "ok", "service": "Lung X-Ray Classifier API" }
```

### `POST /api/predict`

Klasyfikuje przesłane zdjęcie RTG.

**Parametry:**

| Parametr | Umiejscowienie | Typ | Domyślnie | Opis |
| --- | --- | --- | --- | --- |
| `file` | `multipart/form-data` | plik | - | Zdjęcie RTG, `image/jpeg` lub `image/png`, maks. 10 MB |
| `model` | query string | string | `vgg` | Identyfikator architektury: `vgg`, `efficientnet`, `densenet`, `ensemble` |

**Przykładowe wywołanie:**

```bash
curl -X POST "http://localhost:8000/api/predict?model=ensemble" \
  -F "file=@samples/COVID/COVID-1.png"
```

**Odpowiedź** (`200 OK`):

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

| Pole | Typ | Opis |
| --- | --- | --- |
| `class` | string | Klasa o najwyższym prawdopodobieństwie |
| `confidence` | float | Prawdopodobieństwo klasy dominującej |
| `model_used` | string | Wykorzystana architektura (`Ensemble (Fusion)` dla zespołu) |
| `heatmap_base64` | string \| null | Mapa Grad-CAM jako data URI; `null` dla trybu `ensemble` |
| `all_predictions` | object | Rozkład prawdopodobieństw dla wszystkich klas |

> [!NOTE]
> Grad-CAM nie jest generowany dla trybu `ensemble`, ponieważ metoda wymaga wskazania jednej konkretnej warstwy konwolucyjnej, a zespół nie posiada wspólnej warstwy docelowej. W tym trybie pole `heatmap_base64` przyjmuje wartość `null`.

**Kody błędów:**

| Kod | Przyczyna |
| --- | --- |
| `400` | Niewspierany format pliku lub nieistniejąca nazwa modelu |
| `413` | Przekroczony maksymalny rozmiar pliku (10 MB) |
| `422` | Brak wymaganego pola `file` w żądaniu |
| `500` | Błąd odczytu strumienia lub awaria potoku inferencji |

---

## 9. Instalacja i uruchomienie lokalne

### Wymagania wstępne

- **Docker** oraz **Docker Compose**
- około 4 GB wolnej pamięci RAM (tryb Ensemble utrzymuje w pamięci trzy modele jednocześnie)

### Uruchomienie przez Docker Compose

Wagi wytrenowanych modeli są dołączone do repozytorium, więc aplikacja jest gotowa do uruchomienia bezpośrednio po sklonowaniu:

```bash
git clone https://github.com/mjkj09/lung-xray-classifier.git
cd lung-xray-classifier
docker compose up --build
```

Pierwsze uruchomienie wymaga zbudowania obrazów (pobranie TensorFlow i zależności npm) i może potrwać kilka minut. Dostarczona konfiguracja `docker-compose.yml` przeznaczona jest do **pracy deweloperskiej**: montuje katalogi źródłowe jako wolumeny i uruchamia oba serwisy z przeładowaniem na gorąco.

Modele wczytywane są do pamięci leniwie, przy pierwszym żądaniu do danej architektury - pierwsza klasyfikacja jest zatem wolniejsza od kolejnych.

Po uruchomieniu:

| Usługa | Adres |
| --- | --- |
| Interfejs aplikacji | `http://localhost:5173` |
| API | `http://localhost:8000` |
| Dokumentacja OpenAPI | `http://localhost:8000/docs` |

### Uruchomienie bez Dockera

```bash
# Backend
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
source venv/bin/activate       # Linux / macOS
pip install -r requirements.txt
uvicorn app.main:app --reload

# Frontend (osobny terminal)
cd frontend
npm install
npm run dev
```

---

## 10. Metodyka badawcza

### 10.1. Zbiór danych

Wykorzystano publiczny zbiór **[COVID-19 Radiography Database](https://www.kaggle.com/datasets/tawsifurrahman/covid19-radiography-database)**, opracowany przez zespół badaczy z Qatar University oraz University of Dhaka.

| Klasa | Liczba obrazów | Udział |
| --- | --- | --- |
| Normal | 10 192 | 67.26% |
| COVID | 3 616 | 23.86% |
| Viral Pneumonia | 1 345 | 8.89% |
| **Razem** | **15 153** | **100%** |

Klasa *Lung Opacity* (6012 obrazów, infekcje nie-COVID) została wyłączona z zakresu pracy w celu precyzyjnego badania różnic między infekcjami wirusowymi a stanem zdrowym. Zrezygnowano również z dostarczonych masek segmentacyjnych na rzecz podejścia end-to-end.

### 10.2. Przygotowanie danych

- skalowanie do **224x224 px** (rozdzielczość natywna dla wag ImageNet),
- kodowanie etykiet w formacie one-hot (`label_mode='categorical'`),
- podział **80:20** z ustalonym ziarnem `seed=123` gwarantującym pełną powtarzalność:
  - zbiór treningowy: 12 123 obrazy (8161 Normal, 2880 COVID, 1082 Viral Pneumonia),
  - zbiór walidacyjny: 3030 obrazów (2031 Normal, 736 COVID, 263 Viral Pneumonia),
- augmentacja zintegrowana z modelem, aktywna wyłącznie podczas treningu: `RandomFlip` w osi poziomej, `RandomRotation` oraz `RandomZoom` o zakresach dobieranych jako hiperparametry,
- optymalizacja potoku danych przez `.cache()` i `.prefetch(AUTOTUNE)`.

### 10.3. Uczenie transferowe

Wszystkie trzy architektury trenowano w paradygmacie **Transfer Learning** według identycznego schematu:

1. inicjalizacja wagami wstępnie wytrenowanymi na zbiorze **ImageNet** (`include_top=False`),
2. zamrożenie modelu bazowego (`trainable = False`) w celu zachowania wyuczonych ekstraktorów cech,
3. własna głowica klasyfikacyjna: `GlobalAveragePooling2D` → `Dense(dense_units, relu)` → `Dropout` → `Dense(3)` → `Activation('softmax', dtype='float32')`.

Rozdzielenie ostatniej warstwy gęstej od funkcji aktywacji z wymuszeniem `float32` jest wymagane dla stabilności numerycznej przy włączonym Mixed Precision.

**Parametry treningu:** optymalizator **Adam**, funkcja straty `categorical_crossentropy`, **Mixed Precision** (`mixed_float16`) pozwalająca na `batch_size = 64`, sprzęt: **NVIDIA L4** (24 GB VRAM) w środowisku Google Colab.

### 10.4. Optymalizacja hiperparametrów

Strojenie zautomatyzowano przy użyciu **Weights & Biases Sweeps** z **optymalizacją Bayesowską**, maksymalizując `val_f1_score`. Przeprowadzono **90 niezależnych przebiegów** (po 30 na architekturę), każdy po 15 epok. Callback `WandbModelCheckpoint` z `save_best_only=True` zapewniał zachowanie optymalnej wersji wag w każdym przebiegu.

| Hiperparametr | Zakres |
| --- | --- |
| `learning_rate` | [5e-5, 1e-3] (rozkład logarytmiczny) |
| `dropout_rate` | [0.2, 0.5] |
| `dense_units` | {64, 128, 256, 512} |
| `rotation_amount` | [0, 0.2] |
| `zoom_amount` | [0, 0.2] |

**Wyłonione konfiguracje:**

| Model | learning_rate | dropout | rotation | zoom | dense_units |
| --- | --- | --- | --- | --- | --- |
| VGG-19 | 0.00099 | 0.45 | 0.01 | 0.08 | 512 |
| EfficientNet-B0 | 0.00016 | 0.24 | 0.02 | 0.04 | 512 |
| DenseNet-121 | 0.00029 | 0.32 | 0.01 | 0.13 | 512 |

Wartości te są zakodowane w nazwach plików wag w katalogu `backend/models/`.

**Kluczowa obserwacja:** dla wszystkich trzech architektur najistotniejszym parametrem okazał się `rotation_amount`, przy czym jego korelacja z wynikiem była **silnie ujemna** - wszystkie wyłonione konfiguracje zbiegły do wartości bliskich zeru. Wynika to z natury danych medycznych: płuca na zdjęciu RTG mają stałą orientację góra-dół, więc agresywne obroty wprowadzały szum niewystępujący w rzeczywistych badaniach.

---

## 11. Wyjaśnialność modelu (Grad-CAM)

Wysoka skuteczność liczbowa nie gwarantuje, że sieć podejmuje decyzje na podstawie cech istotnych medycznie. Do weryfikacji procesu decyzyjnego zastosowano **Grad-CAM** (Gradient-weighted Class Activation Mapping).

### Implementacja

Modele zapisano jako zagnieżdżone struktury Keras Functional API, w których backbone stanowi pojedynczą warstwę modelu nadrzędnego. Wymusiło to rozdzielenie modelu na dwie części:

1. **ekstraktor cech** - od wejścia do docelowej warstwy konwolucyjnej oraz wyjścia backbone'u,
2. **głowicę klasyfikacyjną** - odtworzoną z warstw następujących po backbonie.

Gradienty klasy dominującej względem aktywacji warstwy docelowej są uśredniane przestrzennie (*global average pooling*), co daje wagi istotności kanałów. Ważona suma map aktywacji, po zastosowaniu ReLU i normalizacji, jest kolorowana mapą `jet` i mieszana z obrazem oryginalnym (`alpha = 0.4`).

Warstwy docelowe dobrano indywidualnie dla każdej architektury:

| Architektura | Backbone | Warstwa docelowa |
| --- | --- | --- |
| VGG-19 | `vgg19` | `block5_conv4` |
| EfficientNet-B0 | `efficientnetb0` | `top_activation` |
| DenseNet-121 | `densenet121` | `relu` |

### Wnioski z analizy jakościowej

**Klasy chorobowe (COVID, Viral Pneumonia)** - obie najlepsze architektury koncentrują aktywacje w obrębie pól płucnych, ignorując tło poza ciałem pacjenta. Predykcje można uznać za wiarygodne technicznie.

**Klasa Normal** - analiza ujawniła dwie odmienne strategie:

1. **Strategia anatomiczna** - modele aktywują się w obszarze obojczyków, górnego odcinka kręgosłupa i ramion. Jest to zachowanie logiczne: skoro wnętrze płuc nie zawiera cech patologicznych, sieć szuka potwierdzenia poprawnej anatomii klatki piersiowej.

2. **Shortcut learning** - w części przypadków modele opierały decyzję na narożnikach zdjęcia i znaczniku „L" charakterystycznym dla zbioru danych, mimo bardzo wysokiej pewności klasyfikacji (98.33% dla VGG-19). Sieć znalazła korelację między artefaktami tła a klasą pacjentów zdrowych. Jest to zachowanie skuteczne numerycznie, lecz ryzykowne wdrożeniowo, ponieważ decyzja nie opiera się na stanie klinicznym pacjenta.

Zidentyfikowanie tego zjawiska stanowi istotny wniosek badawczy i bezpośrednio wyznacza kierunek dalszych prac.

---

## 12. Ograniczenia i kierunki rozwoju

### Ograniczenia

- modele wytrenowano wyłącznie na jednym publicznym zbiorze danych, bez walidacji zewnętrznej na danych z innych ośrodków,
- brak walidacji klinicznej i oceny przez radiologów,
- zakres diagnostyczny ograniczony do trzech klas,
- udokumentowane zjawisko *shortcut learning* dla części przypadków klasy Normal,
- brak wyjaśnialności dla trybu zespołowego,
- brak obsługi standardu DICOM (aplikacja przyjmuje wyłącznie JPEG i PNG),
- konfiguracja CORS dopuszcza wszystkie źródła, co wymaga zawężenia przed wdrożeniem produkcyjnym.

### Kierunki rozwoju

- **segmentacja płuc (ROI)** - wstępne wycinanie obszaru płuc w celu wyeliminowania shortcut learningu,
- **rozszerzenie zakresu diagnostycznego** o zapalenia bakteryjne i gruźlicę, co ma znaczenie przy doborze terapii antybiotykowej,
- **Active Learning** - mechanizm korygowania błędnych predykcji przez radiologów i cyklicznego douczania modelu,
- **integracja ze standardem DICOM** umożliwiająca wymianę danych z systemami szpitalnymi,
- **natywna aplikacja mobilna** zwiększająca dostępność narzędzia.

---

## 13. Informacje o projekcie

- **Typ:** praca inżynierska
- **Kierunek:** Informatyka
- **Uczelnia:** Politechnika Krakowska im. Tadeusza Kościuszki
- **Autor:** Mikołaj Munik
- **Promotor:** dr Radosław Kycia
- **Licencja:** [MIT](LICENSE)

### Wykorzystane zbiory danych i publikacje

- T. Rahman, M. Chowdhury, A. Khandakar, *COVID-19 Radiography Database*, Kaggle, 2021
- M. Chowdhury i in., *Can AI help in screening Viral and COVID-19 pneumonia?*, IEEE Access, vol. 8, 2020
- T. Rahman i in., *Exploring the Effect of Image Enhancement Techniques on COVID-19 Detection using Chest X-ray Images*, Computers in Biology and Medicine, vol. 132, 2020
- K. Simonyan, A. Zisserman, *Very Deep Convolutional Networks for Large-Scale Image Recognition*, arXiv:1409.1556, 2014
- G. Huang i in., *Densely Connected Convolutional Networks*, CVPR, 2017
- M. Tan, Q. Le, *EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks*, ICML, 2019
- R. R. Selvaraju i in., *Grad-CAM: Visual Explanations from Deep Networks via Gradient-based Localization*, ICCV, 2017

---

> Projekt przygotowany w celach edukacyjnych i badawczych. Nie stanowi wyrobu medycznego w rozumieniu obowiązujących przepisów i nie może być wykorzystywany do podejmowania decyzji diagnostycznych lub terapeutycznych. Każdy wynik wymaga weryfikacji przez wykwalifikowanego specjalistę.
