import io
import os
import numpy as np
import tensorflow as tf
from PIL import Image
from app.config import MODELS_DIR, AVAILABLE_MODELS, IMAGE_SIZE, CLASS_NAMES, GRADCAM_CONFIG
from app.services.explainability_service import explainability_service


class ModelService:
    """
    Singleton service for managing deep learning model lifecycles and inference.
    Handles model lazy-loading, caching, and preprocessing consistency.
    """

    def __init__(self):
        # In-memory cache to prevent disk I/O on every request
        self._model_cache = {}

    def _get_or_load_model(self, model_key: str):
        """
        Retrieves a model from cache or loads it from disk if necessary.
        """
        if model_key in self._model_cache:
            return self._model_cache[model_key]

        filename = AVAILABLE_MODELS.get(model_key)
        if not filename:
            raise ValueError(f"Architecture '{model_key}' is not defined in the configuration.")

        model_path = os.path.join(MODELS_DIR, filename)

        if not os.path.exists(model_path):
            print(f"[WARN] Model artifact missing at: {model_path}")
            raise FileNotFoundError(f"Model file not found: {filename}")

        try:
            print(f"[SYSTEM] Loading model into memory: {model_key}...")
            model = tf.keras.models.load_model(model_path)
            self._model_cache[model_key] = model
            print(f"[SYSTEM] Successfully loaded {model_key}.")
            return model
        except Exception as e:
            print(f"[ERROR] Critical failure loading model {model_key}: {e}")
            raise e

    def _prepare_image(self, image_bytes: bytes):
        """
        Decodes and resizes the image.
        Returns both the PIL object (for visualization) and the numpy tensor (for inference).
        """
        # Ensure 3-channel RGB (removes Alpha channel if present)
        pil_image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        pil_image = pil_image.resize(IMAGE_SIZE)

        # Convert to batch tensor: (1, 224, 224, 3)
        img_tensor = np.array(pil_image)
        img_tensor = np.expand_dims(img_tensor, axis=0)

        return pil_image, img_tensor

    def infer(self, image_bytes: bytes, architecture: str = "vgg") -> dict:
        """
        Executes the inference pipeline: Preprocessing -> Prediction -> Explainability.
        """
        # 1. Prepare Data
        vis_image, input_tensor = self._prepare_image(image_bytes)

        inference_input = input_tensor.copy()

        prediction_vector = None
        heatmap_b64 = None

        # 2. Run Inference
        if architecture == "ensemble":
            # Soft Voting strategy: Average the probability vectors from all models
            print("[INFO] Executing Ensemble strategy...")
            probs_collection = []

            for key in AVAILABLE_MODELS.keys():
                net = self._get_or_load_model(key)
                # Note: Assuming all models accept the same input shape/distribution
                probs = net.predict(inference_input, verbose=0)
                probs_collection.append(probs[0])

            prediction_vector = np.mean(probs_collection, axis=0)
            # Grad-CAM is skipped for ensemble as there is no single target layer

        else:
            # Single Architecture Strategy
            active_model = self._get_or_load_model(architecture)
            prediction_vector = active_model.predict(inference_input, verbose=0)[0]

            # 3. Generate Explainability (if configured)
            if architecture in GRADCAM_CONFIG:
                print(f"[INFO] Computing Grad-CAM gradients for {architecture}...")
                heatmap_b64 = explainability_service.compute_heatmap(
                    full_model=active_model,
                    input_tensor=inference_input,
                    config=GRADCAM_CONFIG[architecture],
                    reference_image=vis_image
                )

        # 4. Post-processing & Response Formatting
        top_class_idx = np.argmax(prediction_vector)

        return {
            "class": CLASS_NAMES[top_class_idx],
            "confidence": float(prediction_vector[top_class_idx]),
            "model_used": "Ensemble (Fusion)" if architecture == "ensemble" else architecture,
            "heatmap_base64": heatmap_b64,
            "all_predictions": {
                label: float(score)
                for label, score in zip(CLASS_NAMES, prediction_vector)
            }
        }


# Export singleton instance
model_service = ModelService()