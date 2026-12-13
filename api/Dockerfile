FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY main.py create_admin.py ./
COPY admin ./admin
RUN useradd -u 10001 -m app
USER app
ENV SITE_DIR=/site
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
