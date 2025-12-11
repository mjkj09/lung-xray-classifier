# 1. Base Image
# Using python:3.10-slim to minimize image size and reduce attack surface.
FROM python:3.10-slim

# 2. System Dependencies
# Install system-level libraries required for image processing (OpenCV/Pillow).
# 'libgl1-mesa-glx' is explicitly needed for CV operations in a headless environment.
# We clean up the apt cache afterwards to keep the layer small.
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    && rm -rf /var/lib/apt/lists/*

# 3. Working Directory
# Set the working directory inside the container to /app.
WORKDIR /app

# 4. Dependency Installation (Layer Caching Strategy)
# We copy requirements.txt first and install dependencies *before* copying the application code.
# This leverages Docker's layer caching: if code changes but requirements don't,
# Docker will skip this step during rebuilds, significantly speeding up the process.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 5. Application Code
# Copy the source code (app logic) and trained models into the container.
COPY app ./app
COPY models ./models

# 6. Runtime Command
# Initialize Uvicorn ASGI server.
# Host is set to 0.0.0.0 to allow access from outside the container.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]