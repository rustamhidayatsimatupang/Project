# Dibangun dari AKAR proyek (docker-compose.yml sudah mengaturnya): image butuh backend/ dan admin/.
FROM python:3.12-slim
WORKDIR /srv/backend
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ .
COPY admin /srv/admin
RUN useradd -u 10001 -m app
USER app
# frontend (website) tidak ada di image: dipasang baca-saja dari luar (lihat docker-compose.yml)
ENV SITE_DIR=/srv/frontend ADMIN_DIR=/srv/admin
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
