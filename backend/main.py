from fastapi import FastAPI

app = FastAPI(title="Lung X-Ray Classifier API")


@app.get("/health")
def health_check():
    return {"status": "ok"}
