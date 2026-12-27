FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    AGROVISION_DEVICE=cpu \
    AGROVISION_DATA_DIR=/app/backend/data \
    AGROVISION_DATASET_ROOT=/app/backend/catalog_samples

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends libgomp1 \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt ./backend/requirements.txt

RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir torch torchvision --index-url https://download.pytorch.org/whl/cpu \
    && pip install --no-cache-dir -r backend/requirements.txt

COPY backend ./backend
COPY efficientnet_b0 ./efficientnet_b0
COPY mobilenetv2 ./mobilenetv2
COPY evaluation ./evaluation
COPY class_mapping.csv experiment_config.json ./

WORKDIR /app/backend

EXPOSE 8000

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
