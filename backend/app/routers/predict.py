from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.model_service import model_service

router = APIRouter()


@router.post("/predict")
async def predict_xray(file: UploadFile = File(...), model: str = "vgg19"):
    """
    API Endpoint for classifying X-Ray images.

    Args:
        file (UploadFile): The image file (JPEG/PNG).
        model (str): The architecture to use (default: vgg19).

    Returns:
        JSON object containing classification results and confidence scores.
    """

    # Validate file type
    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid file format. Only JPEG and PNG images are supported."
        )

    # Read file content
    try:
        image_bytes = await file.read()
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to read the uploaded file.")

    # Perform prediction via ModelService
    try:
        result = model_service.predict(image_bytes, model_name=model)
        return result
    except ValueError as ve:
        # Handle invalid model name requests
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        # Handle internal inference errors
        print(f"[ERROR] Inference failed: {e}")
        raise HTTPException(status_code=500, detail="Internal server error during image processing.")