from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.model_service import model_service

router = APIRouter()

MAX_FILE_SIZE = 10 * 1024 * 1024

@router.post("/predict")
async def predict_xray(file: UploadFile = File(...), model: str = "vgg"):
    """
    Endpoint for Chest X-Ray image classification.

    Accepts an image file and a model architecture key.
    Delegates processing to the ModelService singleton.

    Args:
        file (UploadFile): Multipart encoded image file (JPEG/PNG).
        model (str): Architecture identifier (e.g., 'vgg', 'densenet', 'ensemble').
                     Defaults to 'vgg'.

    Returns:
        dict: JSON response containing class prediction, confidence score,
              and optional explainability heatmap (Base64).
    """

    # 1. Validation: Enforce strict file type checking
    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(
            status_code=400,
            detail="Unsupported media type. Only JPEG and PNG formats are accepted."
        )

    # 2. I/O Operation: Read file stream into memory
    try:
        image_bytes = await file.read()
    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Stream read failure. Unable to process the uploaded file."
        )

    # 3. Validation: Ensure the file size does not exceed 10MB
    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413, # 413 Payload Too Large
            detail="File too large. File size exceeds maximum 10MB limit."
        )

    # 4. Inference Execution
    try:
        result = model_service.infer(image_bytes, architecture=model)
        return result

    except ValueError as ve:
        # Handle configuration errors (e.g., requesting a non-existent model)
        raise HTTPException(status_code=400, detail=str(ve))

    except Exception as e:
        # Catch-all for internal inference pipeline failures
        print(f"[ERROR] Inference pipeline failure: {e}")
        raise HTTPException(
            status_code=500,
            detail="Internal processing error during neural network inference."
        )