# CampusFix Single-Container Production Dockerfile (Hugging Face Spaces / Render)
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=7860

WORKDIR /app

# Install backend Python dependencies
COPY backend/requirements.txt /app/backend/requirements.txt
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

# Copy application source, docs & reproducible eval JSONs (never copy .env or local DBs!)
COPY backend /app/backend
COPY docs /app/docs
COPY eval /app/eval

# Strip any accidental local SQLite/bytecode artifacts and ensure writable data dir (HF Spaces UID 1000)
RUN rm -rf /app/backend/data/*.db /app/backend/data/*.db-* \
    && find /app/backend -type d -name "__pycache__" -exec rm -rf {} + \
    && mkdir -p /app/backend/data \
    && chmod -R 777 /app/backend/data

EXPOSE 7860

CMD ["sh", "-c", "uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-7860}"]
