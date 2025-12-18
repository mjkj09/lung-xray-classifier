from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import predict

# Initialize FastAPI application with metadata
app = FastAPI(
    title="Lung X-Ray Classifier API",
    description="REST API for automated classification of chest X-ray images using deep learning models.",
    version="2.0.0"
)

# Configure CORS (Cross-Origin Resource Sharing)
# Allowing all origins for development; restrict in production.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(predict.router, prefix="/api", tags=["Prediction"])


@app.get("/health")
def health_check():
    """
    Health check endpoint to verify system status.
    """
    return {"status": "ok", "service": "Lung X-Ray Classifier API"}
