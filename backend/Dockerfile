FROM python:3.10-slim

WORKDIR /app

# Step 1: Copy requirements file
COPY requirements.txt .

# Step 2: Install dependencies (TensorFlow CPU version)
RUN pip install --no-cache-dir -r requirements.txt

# Step 3: Copy the rest of the application code
COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]