import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
_tmp = tempfile.mkdtemp()
os.environ["DATABASE_PATH"] = os.path.join(_tmp, "test.sqlite3")
os.environ["SECRET_KEY"] = "test-secret"

import pytest  # noqa: E402

from app import create_app  # noqa: E402
from expert_system.knowledge_base import QUESTIONS  # noqa: E402
from models import db  # noqa: E402


@pytest.fixture
def app():
    app = create_app({"TESTING": True})
    with app.app_context():
        db.drop_all()
        db.create_all()
    yield app


@pytest.fixture
def client(app):
    return app.test_client()


def make_answers(fn):
    return {q["id"]: fn(q) for q in QUESTIONS}


SAFE = make_answers(lambda q: "no" if q["polarity"] == "risk" else "yes")
RISKY = make_answers(lambda q: "yes" if q["polarity"] == "risk" else "no")
