import numpy as np
import tensorflow as tf
import matplotlib.cm as cm
from PIL import Image
import io
import base64


class ExplainabilityService:
    """
    Utility service for Model Interpretability.
    Currently implements Grad-CAM (Gradient-weighted Class Activation Mapping)
    to visualize regions of interest in CNNs.
    """

    def compute_heatmap(self, full_model, input_tensor, config, reference_image):
        """
        Performs gradient surgery to generate a class activation heatmap.

        Technique involves splitting the model into two parts:
        1. Feature Extractor: Input -> Conv Layer + Latent Features
        2. Classifier Head: Latent Features -> Final Prediction
        """
        try:
            inner_name = config.get("inner_model_name")
            target_conv_layer = config.get("target_layer")

            # --- Step 1: Model Surgery ---

            # Access the nested backbone model (e.g., VGG19, DenseNet121)
            try:
                backbone = full_model.get_layer(inner_name)
            except ValueError:
                print(f"[WARN] Backbone '{inner_name}' not found. Aborting Grad-CAM.")
                return None

            # Access the target layer for activation mapping
            try:
                conv_layer = backbone.get_layer(target_conv_layer)
            except ValueError:
                print(f"[WARN] Layer '{target_conv_layer}' not found in backbone.")
                return None

            # Handle Keras Functional API behavior where output might be a list
            backbone_out = backbone.output
            if isinstance(backbone_out, list):
                backbone_out = backbone_out[0]

            # Construct the Feature Extractor
            # Inputs: Image
            # Outputs: [Target Conv Activations, Latent Feature Vector]
            feature_extractor = tf.keras.Model(
                inputs=backbone.inputs,
                outputs=[conv_layer.output, backbone_out]
            )

            # Construct the Classifier Head
            # Rebuilds the layers following the backbone (Flatten, Dense, Softmax, etc.)
            classifier_input = tf.keras.Input(shape=backbone_out.shape[1:])
            x = classifier_input

            # Traverse the main model to append top layers
            capture_mode = False
            for layer in full_model.layers:
                if layer.name == inner_name:
                    capture_mode = True
                    continue
                if capture_mode:
                    x = layer(x)

            classifier_head = tf.keras.Model(inputs=classifier_input, outputs=x)

            # --- Step 2: Gradient Computation ---

            with tf.GradientTape() as tape:
                # Forward pass part 1: Get maps and features
                conv_activations, latent_features = feature_extractor(input_tensor)

                if isinstance(latent_features, list):
                    latent_features = latent_features[0]

                # Watch the activations to compute derivatives later
                tape.watch(conv_activations)

                # Forward pass part 2: Get final class probability
                predictions = classifier_head(latent_features)
                top_pred_index = tf.argmax(predictions[0])
                class_channel = predictions[:, top_pred_index]

            # Calculate gradients of the winning class w.r.t. the feature maps
            grads = tape.gradient(class_channel, conv_activations)

            # Global Average Pooling of gradients to get neuron importance weights
            pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

            # --- Step 3: Heatmap Generation ---

            # Weighted sum of feature maps
            conv_activations = conv_activations[0]
            heatmap = conv_activations @ pooled_grads[..., tf.newaxis]
            heatmap = tf.squeeze(heatmap)

            # Apply ReLU: We are only interested in features that have a positive influence
            heatmap = tf.maximum(heatmap, 0)

            # Normalize to [0, 1] for visualization
            if tf.math.reduce_max(heatmap) == 0:
                return None  # Avoid division by zero on dead neurons

            heatmap /= tf.math.reduce_max(heatmap)

            return self._render_overlay(heatmap.numpy(), reference_image)

        except Exception as e:
            print(f"[ERROR] Grad-CAM computation failed: {e}")
            return None

    @staticmethod
    def _render_overlay(heatmap, original_img, alpha=0.4):
        """
        Applies 'jet' colormap to the raw heatmap and blends it with the original image.
        Returns the result as a Base64 encoded string.
        """
        # Rescale to 0-255 uint8
        heatmap_uint8 = np.uint8(255 * heatmap)

        # Apply ColorMap
        jet = cm.get_cmap("jet")
        jet_colors = jet(np.arange(256))[:, :3]
        heatmap_colored = jet_colors[heatmap_uint8]

        # Convert to PIL for easy resizing and blending
        heatmap_img = Image.fromarray(np.uint8(heatmap_colored * 255))
        heatmap_img = heatmap_img.resize(original_img.size, resample=Image.Resampling.BICUBIC)

        # Superimpose
        original_rgb = original_img.convert("RGB")
        blended = Image.blend(original_rgb, heatmap_img, alpha)

        # Export to Base64
        buffer = io.BytesIO()
        blended.save(buffer, format="JPEG")
        img_str = base64.b64encode(buffer.getvalue()).decode("utf-8")

        return f"data:image/jpeg;base64,{img_str}"


# Singleton export
explainability_service = ExplainabilityService()