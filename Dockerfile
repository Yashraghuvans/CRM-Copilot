# One container: API, work queue page and vector index. Set GEMINI_API_KEY at run time, never at build time.
FROM python:3.12-slim
RUN useradd -m app
WORKDIR /app
COPY requirements.txt .
RUN grep -v '^streamlit' requirements.txt > /tmp/r.txt && pip install --no-cache-dir -r /tmp/r.txt
COPY --chown=app . .
RUN chown app /app
USER app
RUN python scripts/seed_db.py && python scripts/ingest.py
WORKDIR /app/backend
CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
