FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app

# Build the small native C++ extension once at image-build time.
RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY native/ ./native/
RUN pip install --no-cache-dir ./native
COPY server.py .
EXPOSE 8088
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8088", "--workers", "1"]
