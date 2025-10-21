FROM python:3.12.10-bookworm

WORKDIR /app

RUN pip install poetry

COPY pyproject.toml poetry.lock ./

RUN poetry install --no-interaction --no-ansi

COPY . .

WORKDIR /app/backend

ENTRYPOINT ["poetry", "run", "python", "app.py"]
