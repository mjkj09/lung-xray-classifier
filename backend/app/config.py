import os

# Base directory for the application
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Path to the directory containing trained models
MODELS_DIR = os.path.join(BASE_DIR, "..", "models")

# Mapping of available model architectures to their respective filenames.
AVAILABLE_MODELS = {
    "vgg": "model-vgg19_lr-0.00099_do-0.45_rot-0.01_zm-0.08_dns-512.keras",
    "efficientnet": "model-effnet_lr-0.00016_do-0.24_rot-0.02_zm-0.04_dns-512.keras",
    "densenet": "model-densenet_lr-0.00029_do-0.32_rot-0.01_zm-0.13_dns-512.keras"
}

# Configuration for Grad-CAM layer targeting based on model architecture.
# Derived from inspection of Keras Functional API nested structures.
GRADCAM_CONFIG = {
    "vgg": {
        "inner_model_name": "vgg19",
        "target_layer": "block5_conv4"
    },
    "efficientnet": {
        "inner_model_name": "efficientnetb0",
        "target_layer": "top_activation"
    },
    "densenet": {
        "inner_model_name": "densenet121",
        "target_layer": "relu"
    }
}

# Class labels corresponding to the model output indices
CLASS_NAMES = ['COVID', 'Normal', 'Viral Pneumonia']

# Input image dimensions expected by the models
IMAGE_SIZE = (224, 224)
