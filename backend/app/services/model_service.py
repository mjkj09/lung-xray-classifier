import tensorflow as tf
import numpy as np
from PIL import Image
import io
import os
from app.config import MODELS_DIR, AVAILABLE_MODELS, IMAGE_SIZE, CLASS_NAMES


class ModelService:
    """
    Singleton service responsible for loading Deep Learning models
    and performing inference on input images.
    """

    def __init__(self):
        self.models = {}
        self.active_model_name = "vgg19"

        # Attempt to preload the default model during initialization
        # to reduce latency for the first request.
        try:
            self._load_model(self.active_model_name)
        except Exception as e:
            print(f"[WARNING] Default model could not be loaded on startup: {e}")

    def _load_model(self, model_name: str):
        """
        Loads the specified model into memory if not already cached.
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

    def predict(self, image_bytes: bytes, model_name: str = "vgg19") -> dict:
        """
        Preprocesses the input image bytes and runs inference using the specified model.
        Returns a dictionary containing the predicted class, confidence score,
        and probability distribution.
        """
        model = self._load_model(model_name)

        # 1. Preprocessing
        # Convert bytes to PIL Image and ensure RGB channels
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        # Resize image to match the model's input layer requirements
        image = image.resize(IMAGE_SIZE)

        # Convert to numpy array and add batch dimension (H, W, C) -> (1, H, W, C)
        image_array = np.array(image)
        image_array = np.expand_dims(image_array, axis=0)

        # 2. Inference
        prediction = model.predict(image_array)

        # 3. Post-processing
        top_idx = np.argmax(prediction[0])

        result = {
            "class": CLASS_NAMES[top_idx],
            "confidence": float(prediction[0][top_idx]),
            "model_used": model_name,
            "all_predictions": {
                class_name: float(prob)
                for class_name, prob in zip(CLASS_NAMES, prediction[0])
            }
        }
        return result


# Singleton instance export
model_service = ModelService()