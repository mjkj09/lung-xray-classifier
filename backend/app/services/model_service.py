import io
import os
import numpy as np
import tensorflow as tf
from PIL import Image
from app.config import MODELS_DIR, AVAILABLE_MODELS, IMAGE_SIZE, CLASS_NAMES


class ModelService:
    """
    Singleton service responsible for loading Deep Learning models
    and performing inference on input images. Supports single-model
    and ensemble inference strategies.
    """

    def __init__(self):
        # Cache for loaded models to avoid reloading from disk on every request
        self.models = {}

    def _load_model(self, model_name: str):
        """
        Loads the specified model into memory if not already cached.

        Args:
            model_name (str): Key matching an entry in AVAILABLE_MODELS.

        Returns:
            tf.keras.Model: The loaded Keras model.
        """
        if model_name in self.models:
            return self.models[model_name]

        filename = AVAILABLE_MODELS.get(model_name)
        if not filename:
            raise ValueError(f"Model architecture '{model_name}' is not defined in configuration.")

        path = os.path.join(MODELS_DIR, filename)
        print(f"[INFO] Loading model: {model_name} from {path}...")

        if not os.path.exists(path):
            raise FileNotFoundError(f"Model file not found at path: {path}")

        try:
            model = tf.keras.models.load_model(path)
            self.models[model_name] = model
            print(f"[INFO] Model {model_name} loaded successfully.")
            return model
        except Exception as e:
            print(f"[ERROR] Failed to load model: {e}")
            raise e

    def _preprocess(self, image_bytes: bytes) -> np.ndarray:
        """
        Converts raw bytes into a preprocessed numpy array suitable for model input.
        """
        # Convert bytes to PIL Image and ensure RGB channels
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        # Resize image to match the model's input layer requirements
        image = image.resize(IMAGE_SIZE)

        # Convert to numpy array and add batch dimension (H, W, C) -> (1, H, W, C)
        image_array = np.array(image)
        image_array = np.expand_dims(image_array, axis=0)

        return image_array

    def infer(self, image_bytes: bytes, model_name: str = "vgg") -> dict:
        """
        Runs inference using the specified strategy.

        Args:
            image_bytes (bytes): Raw image data.
            model_name (str): Specific model key or 'ensemble' for averaging.

        Returns:
            dict: Classification results with class name, confidence, and distribution.
        """
        # 1. Preprocessing (done once for all models)
        image_array = self._preprocess(image_bytes)

        prediction = None

        # 2. Inference Strategy
        if model_name == "ensemble":
            print("[INFO] Running Ensemble inference (averaging all models)...")
            predictions_list = []

            # Iterate through all available models defined in config
            for name in AVAILABLE_MODELS.keys():
                model = self._load_model(name)
                # Predict returns shape (1, 3), we take [0] to get the vector
                pred = model.predict(image_array)
                predictions_list.append(pred[0])

            # Calculate arithmetic mean of probability vectors (Soft Voting)
            prediction = np.mean(predictions_list, axis=0)

        else:
            # Single model inference
            model = self._load_model(model_name)
            prediction = model.predict(image_array)[0]

        # 3. Post-processing
        top_idx = np.argmax(prediction)

        result = {
            "class": CLASS_NAMES[top_idx],
            "confidence": float(prediction[top_idx]),
            "model_used": "Ensemble (Fusion)" if model_name == "ensemble" else model_name,
            "all_predictions": {
                class_name: float(prob)
                for class_name, prob in zip(CLASS_NAMES, prediction)
            }
        }
        return result


# Singleton instance export
model_service = ModelService()