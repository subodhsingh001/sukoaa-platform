"""Every code example used in the four lessons. build_lessons.py runs each one and records the real output."""

EXAMPLES = {}

def ex(key, files, command=None, setup=None, language='python'):
    EXAMPLES[key] = {"files": files, "command": command, "setup": setup or []}

# ---------------- Lesson 1: HTTP and REST ----------------
ex("http-raw", [
    ("request.http", "http", """POST /orders HTTP/1.1
Host: api.example.com
Content-Type: application/json

{"sku": "tent", "quantity": 1}"""),
    ("response.http", "http", """HTTP/1.1 201 Created
Content-Type: application/json

{"id": 41, "sku": "tent", "quantity": 1}"""),
])

ex("methods", [("methods.py", "python", '''from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()
orders: dict[int, dict] = {}
next_id = 1


@app.post("/orders", status_code=201)
def create_order(item: dict):
    global next_id
    order_id, next_id = next_id, next_id + 1
    orders[order_id] = item
    return {"id": order_id, **item}


@app.put("/orders/{order_id}")
def replace_order(order_id: int, item: dict):
    orders[order_id] = item
    return {"id": order_id, **item}


client = TestClient(app)

for _ in range(2):
    client.post("/orders", json={"sku": "tent"})
print("after sending the same POST twice:", len(orders), "orders")

orders.clear()
for _ in range(2):
    client.put("/orders/7", json={"sku": "tent"})
print("after sending the same PUT twice: ", len(orders), "order")
''')], command="python methods.py")

ex("status-codes", [("status_codes.py", "python", '''from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

app = FastAPI()
items: dict[str, "Item"] = {}


class Item(BaseModel):
    name: str = Field(min_length=1)
    price: float = Field(gt=0)


@app.post("/items", status_code=201)
def add_item(item: Item):
    items[item.name] = item
    return item


@app.get("/items/{name}")
def get_item(name: str):
    if name not in items:
        raise HTTPException(status_code=404, detail="Item not found")
    return items[name]


client = TestClient(app)
print("create a valid item:", client.post("/items", json={"name": "tent", "price": 199.0}).status_code)
print("read it back:       ", client.get("/items/tent").status_code)
missing = client.get("/items/boots")
print("read a missing item:", missing.status_code, missing.json())
print("send an invalid body:", client.post("/items", json={"name": "", "price": -1}).status_code)
''')], command="python status_codes.py")

ex("pagination", [("pagination.py", "python", '''from fastapi import FastAPI, Query
from fastapi.testclient import TestClient

app = FastAPI()
ITEMS = [f"item-{n}" for n in range(1, 8)]


@app.get("/items")
def list_items(limit: int = Query(3, ge=1, le=5), offset: int = Query(0, ge=0)):
    page = ITEMS[offset : offset + limit]
    return {"items": page, "limit": limit, "offset": offset, "total": len(ITEMS)}


client = TestClient(app)
print(client.get("/items").json()["items"])
print(client.get("/items?limit=3&offset=3").json()["items"])
print("asking for 50 at once:", client.get("/items?limit=50").status_code)
''')], command="python pagination.py")

# ---------------- Lesson 2: async ----------------
ex("gather", [("gather.py", "python", '''import asyncio
import time


async def fetch(name: str, seconds: float) -> str:
    await asyncio.sleep(seconds)  # pretend to wait for a network reply
    return f"{name} done"


async def main():
    start = time.perf_counter()
    await fetch("a", 0.2)
    await fetch("b", 0.2)
    print("one after the other:", round(time.perf_counter() - start, 1), "seconds")

    start = time.perf_counter()
    results = await asyncio.gather(fetch("a", 0.2), fetch("b", 0.2))
    print("together:           ", round(time.perf_counter() - start, 1), "seconds")
    print(results)


asyncio.run(main())
''')], command="python gather.py")

ex("blocking", [("blocking.py", "python", '''import asyncio
import time


async def blocks_the_loop():
    time.sleep(0.2)  # a blocking call: nothing else can run meanwhile


async def lets_others_run():
    await asyncio.sleep(0.2)


async def timed(label, make_task):
    start = time.perf_counter()
    await asyncio.gather(make_task(), make_task())
    print(f"{label}: {round(time.perf_counter() - start, 1)} seconds")


async def main():
    await timed("two time.sleep calls     ", blocks_the_loop)
    await timed("two asyncio.sleep calls  ", lets_others_run)
    start = time.perf_counter()
    await asyncio.gather(asyncio.to_thread(time.sleep, 0.2), asyncio.to_thread(time.sleep, 0.2))
    print(f"two time.sleep in threads : {round(time.perf_counter() - start, 1)} seconds")


asyncio.run(main())
''')], command="python blocking.py")

ex("fastapi-async", [("two_styles.py", "python", '''import asyncio
import time

from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()


@app.get("/blocking-is-fine-here")
def with_def():
    # A plain def endpoint runs in a worker thread, so a blocking call only blocks that thread.
    time.sleep(0.1)
    return {"style": "def"}


@app.get("/only-await-here")
async def with_async_def():
    # An async def endpoint runs on the event loop, so use await-able calls only.
    await asyncio.sleep(0.1)
    return {"style": "async def"}


client = TestClient(app)
print(client.get("/blocking-is-fine-here").json())
print(client.get("/only-await-here").json())
''')], command="python two_styles.py")

# ---------------- Lesson 3: pytest ----------------
APP_PY = '''from fastapi import FastAPI, HTTPException

app = FastAPI()
PRICES = {"tent": 199, "boots": 120}


@app.get("/price/{item}")
def price(item: str):
    if item not in PRICES:
        raise HTTPException(status_code=404, detail="Unknown item")
    return {"item": item, "price": PRICES[item]}
'''
ex("first-tests", [("app.py", "python", APP_PY), ("test_app.py", "python", '''from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


def test_known_item_returns_its_price():
    response = client.get("/price/tent")
    assert response.status_code == 200
    assert response.json() == {"item": "tent", "price": 199}


def test_unknown_item_is_a_404():
    response = client.get("/price/canoe")
    assert response.status_code == 404
    assert response.json() == {"detail": "Unknown item"}
''')], command="python -m pytest -q")

ex("parametrize", [("app.py", "python", APP_PY), ("test_app.py", "python", '''import pytest
from fastapi.testclient import TestClient

from app import app

client = TestClient(app)


@pytest.mark.parametrize(
    "item, status",
    [("tent", 200), ("boots", 200), ("canoe", 404), ("", 404)],
)
def test_price_status_codes(item, status):
    assert client.get(f"/price/{item}").status_code == status
''')], command="python -m pytest -q")

ex("overrides", [("sale.py", "python", '''from datetime import date

from fastapi import Depends, FastAPI

app = FastAPI()


def today() -> date:
    return date.today()


@app.get("/sale")
def sale(day: date = Depends(today)):
    # The sale runs from 24 November to the end of the month.
    return {"on_sale": day.month == 11 and day.day >= 24}
'''), ("test_sale.py", "python", '''from datetime import date

import pytest
from fastapi.testclient import TestClient

from sale import app, today


@pytest.fixture
def client_on():
    def make(day):
        app.dependency_overrides[today] = lambda: day
        return TestClient(app)

    yield make
    app.dependency_overrides.clear()  # always undo the override after the test


def test_sale_is_on_late_in_november(client_on):
    assert client_on(date(2026, 11, 27)).get("/sale").json() == {"on_sale": True}


def test_sale_is_off_in_march(client_on):
    assert client_on(date(2026, 3, 2)).get("/sale").json() == {"on_sale": False}
''')], command="python -m pytest -q")

# ---------------- Lesson 4: PostgreSQL ----------------
ex('pg-connect', [('connect.py', 'python', 'import psycopg\nfrom lesson_db import lesson_database\n\nwith lesson_database() as DATABASE_URL:\n    with psycopg.connect(DATABASE_URL) as conn:\n        row = conn.execute("SELECT id, title FROM notes WHERE title = %s", ("Tent checklist",)).fetchone()\n        print(row)\n'), ('lesson_db.py', 'python', '"""Local lesson helper: own one disposable schema, never public tables."""\nimport os\nfrom contextlib import contextmanager\nfrom uuid import uuid4\n\nimport psycopg\nfrom psycopg import sql\nfrom psycopg.conninfo import make_conninfo\n\n\n@contextmanager\ndef lesson_database():\n    base = os.environ.get("LESSON_DATABASE_URL")\n    if not base:\n        raise RuntimeError("Set LESSON_DATABASE_URL to a dedicated local learning database.")\n    schema = "sukoaa_lesson_" + uuid4().hex\n    with psycopg.connect(base, autocommit=True) as admin:\n        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))\n        try:\n            dsn = make_conninfo(base, options="-csearch_path=" + schema)\n            with psycopg.connect(dsn) as conn:\n                conn.execute("CREATE TABLE notes (id serial PRIMARY KEY, title text NOT NULL UNIQUE, body text NOT NULL)")\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)",\n                             ("Tent checklist", "Poles, pegs, fly sheet"))\n            yield dsn\n        finally:\n            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))\n')], command='python connect.py')
ex('pg-injection', [('hostile.py', 'python', 'import psycopg\nfrom lesson_db import lesson_database\n\nhostile = "x\'; DROP TABLE notes; --"\n\nwith lesson_database() as DATABASE_URL:\n    with psycopg.connect(DATABASE_URL) as conn:\n        found = conn.execute("SELECT count(*) FROM notes WHERE title = %s", (hostile,)).fetchone()[0]\n        print("rows matching the hostile text:", found)\n        exists = conn.execute("SELECT to_regclass(\'notes\') IS NOT NULL").fetchone()[0]\n        print("the table still exists:", exists)\n'), ('lesson_db.py', 'python', '"""Local lesson helper: own one disposable schema, never public tables."""\nimport os\nfrom contextlib import contextmanager\nfrom uuid import uuid4\n\nimport psycopg\nfrom psycopg import sql\nfrom psycopg.conninfo import make_conninfo\n\n\n@contextmanager\ndef lesson_database():\n    base = os.environ.get("LESSON_DATABASE_URL")\n    if not base:\n        raise RuntimeError("Set LESSON_DATABASE_URL to a dedicated local learning database.")\n    schema = "sukoaa_lesson_" + uuid4().hex\n    with psycopg.connect(base, autocommit=True) as admin:\n        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))\n        try:\n            dsn = make_conninfo(base, options="-csearch_path=" + schema)\n            with psycopg.connect(dsn) as conn:\n                conn.execute("CREATE TABLE notes (id serial PRIMARY KEY, title text NOT NULL UNIQUE, body text NOT NULL)")\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)",\n                             ("Tent checklist", "Poles, pegs, fly sheet"))\n            yield dsn\n        finally:\n            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))\n')], command='python hostile.py')
ex('pg-transaction', [('transaction.py', 'python', 'import psycopg\nfrom lesson_db import lesson_database\n\nwith lesson_database() as DATABASE_URL:\n    with psycopg.connect(DATABASE_URL) as conn:\n        try:\n            with conn.transaction():  # both inserts succeed together or neither does\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)", ("Stove", "Check the fuel"))\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)", ("Stove", "Duplicate title"))\n        except psycopg.errors.UniqueViolation:\n            print("the second insert failed, so the first one was undone too")\n        count = conn.execute("SELECT count(*) FROM notes WHERE title = %s", ("Stove",)).fetchone()[0]\n        print("rows titled Stove:", count)\n'), ('lesson_db.py', 'python', '"""Local lesson helper: own one disposable schema, never public tables."""\nimport os\nfrom contextlib import contextmanager\nfrom uuid import uuid4\n\nimport psycopg\nfrom psycopg import sql\nfrom psycopg.conninfo import make_conninfo\n\n\n@contextmanager\ndef lesson_database():\n    base = os.environ.get("LESSON_DATABASE_URL")\n    if not base:\n        raise RuntimeError("Set LESSON_DATABASE_URL to a dedicated local learning database.")\n    schema = "sukoaa_lesson_" + uuid4().hex\n    with psycopg.connect(base, autocommit=True) as admin:\n        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))\n        try:\n            dsn = make_conninfo(base, options="-csearch_path=" + schema)\n            with psycopg.connect(dsn) as conn:\n                conn.execute("CREATE TABLE notes (id serial PRIMARY KEY, title text NOT NULL UNIQUE, body text NOT NULL)")\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)",\n                             ("Tent checklist", "Poles, pegs, fly sheet"))\n            yield dsn\n        finally:\n            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))\n')], command='python transaction.py')
ex('pg-api', [('main.py', 'python', 'from typing import Iterator\n\nimport psycopg\nfrom fastapi import Depends, FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\n\n\nclass NoteIn(BaseModel):\n    title: str = Field(min_length=1, max_length=100)\n    body: str = Field(min_length=1)\n\n\ndef create_app(dsn: str) -> FastAPI:\n    app = FastAPI()\n\n    def get_conn() -> Iterator[psycopg.Connection]:\n        with psycopg.connect(dsn) as conn:\n            yield conn\n\n    @app.post("/notes", status_code=201)\n    def create_note(note: NoteIn, conn: psycopg.Connection = Depends(get_conn)):\n        try:\n            with conn.transaction():\n                row = conn.execute(\n                    "INSERT INTO notes (title, body) VALUES (%s, %s) RETURNING id",\n                    (note.title, note.body),\n                ).fetchone()\n        except psycopg.errors.UniqueViolation:\n            raise HTTPException(status_code=409, detail="A note with this title already exists")\n        return {"id": row[0], **note.model_dump()}\n\n    @app.get("/notes/{note_id}")\n    def read_note(note_id: int, conn: psycopg.Connection = Depends(get_conn)):\n        row = conn.execute("SELECT id, title, body FROM notes WHERE id = %s", (note_id,)).fetchone()\n        if row is None:\n            raise HTTPException(status_code=404, detail="Note not found")\n        return {"id": row[0], "title": row[1], "body": row[2]}\n\n    return app\n'), ('try_api.py', 'python', 'from fastapi.testclient import TestClient\n\nfrom main import create_app\nfrom lesson_db import lesson_database\n\nwith lesson_database() as dsn:\n    client = TestClient(create_app(dsn))\n    first = {"title": "Fly sheet", "body": "Seam-seal before the trip"}\n    print("create:        ", client.post("/notes", json=first).status_code)\n    print("create again:  ", client.post("/notes", json=first).status_code)\n    created = client.post("/notes", json={"title": "Pegs", "body": "Count them"}).json()\n    print("read it back:  ", client.get(f"/notes/{created[\'id\']}").json()["title"])\n    print("missing note:  ", client.get("/notes/999999").status_code)\n'), ('lesson_db.py', 'python', '"""Local lesson helper: own one disposable schema, never public tables."""\nimport os\nfrom contextlib import contextmanager\nfrom uuid import uuid4\n\nimport psycopg\nfrom psycopg import sql\nfrom psycopg.conninfo import make_conninfo\n\n\n@contextmanager\ndef lesson_database():\n    base = os.environ.get("LESSON_DATABASE_URL")\n    if not base:\n        raise RuntimeError("Set LESSON_DATABASE_URL to a dedicated local learning database.")\n    schema = "sukoaa_lesson_" + uuid4().hex\n    with psycopg.connect(base, autocommit=True) as admin:\n        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))\n        try:\n            dsn = make_conninfo(base, options="-csearch_path=" + schema)\n            with psycopg.connect(dsn) as conn:\n                conn.execute("CREATE TABLE notes (id serial PRIMARY KEY, title text NOT NULL UNIQUE, body text NOT NULL)")\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)",\n                             ("Tent checklist", "Poles, pegs, fly sheet"))\n            yield dsn\n        finally:\n            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))\n')], command='python try_api.py')
ex('pg-pool', [('pool.py', 'python', 'from psycopg_pool import ConnectionPool\nfrom lesson_db import lesson_database\n\nwith lesson_database() as dsn:\n    with ConnectionPool(dsn, min_size=1, max_size=4, open=True) as pool:\n        with pool.connection() as conn:\n            print(conn.execute("SELECT 1").fetchone())\n'), ('lesson_db.py', 'python', '"""Local lesson helper: own one disposable schema, never public tables."""\nimport os\nfrom contextlib import contextmanager\nfrom uuid import uuid4\n\nimport psycopg\nfrom psycopg import sql\nfrom psycopg.conninfo import make_conninfo\n\n\n@contextmanager\ndef lesson_database():\n    base = os.environ.get("LESSON_DATABASE_URL")\n    if not base:\n        raise RuntimeError("Set LESSON_DATABASE_URL to a dedicated local learning database.")\n    schema = "sukoaa_lesson_" + uuid4().hex\n    with psycopg.connect(base, autocommit=True) as admin:\n        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))\n        try:\n            dsn = make_conninfo(base, options="-csearch_path=" + schema)\n            with psycopg.connect(dsn) as conn:\n                conn.execute("CREATE TABLE notes (id serial PRIMARY KEY, title text NOT NULL UNIQUE, body text NOT NULL)")\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)",\n                             ("Tent checklist", "Poles, pegs, fly sheet"))\n            yield dsn\n        finally:\n            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))\n')], command='python pool.py')
ex('pg-tests', [('main.py', 'python', 'from typing import Iterator\n\nimport psycopg\nfrom fastapi import Depends, FastAPI, HTTPException\nfrom pydantic import BaseModel, Field\n\n\nclass NoteIn(BaseModel):\n    title: str = Field(min_length=1, max_length=100)\n    body: str = Field(min_length=1)\n\n\ndef create_app(dsn: str) -> FastAPI:\n    app = FastAPI()\n\n    def get_conn() -> Iterator[psycopg.Connection]:\n        with psycopg.connect(dsn) as conn:\n            yield conn\n\n    @app.post("/notes", status_code=201)\n    def create_note(note: NoteIn, conn: psycopg.Connection = Depends(get_conn)):\n        try:\n            with conn.transaction():\n                row = conn.execute(\n                    "INSERT INTO notes (title, body) VALUES (%s, %s) RETURNING id",\n                    (note.title, note.body),\n                ).fetchone()\n        except psycopg.errors.UniqueViolation:\n            raise HTTPException(status_code=409, detail="A note with this title already exists")\n        return {"id": row[0], **note.model_dump()}\n\n    @app.get("/notes/{note_id}")\n    def read_note(note_id: int, conn: psycopg.Connection = Depends(get_conn)):\n        row = conn.execute("SELECT id, title, body FROM notes WHERE id = %s", (note_id,)).fetchone()\n        if row is None:\n            raise HTTPException(status_code=404, detail="Note not found")\n        return {"id": row[0], "title": row[1], "body": row[2]}\n\n    return app\n'), ('test_notes.py', 'python', 'import pytest\nfrom fastapi.testclient import TestClient\nfrom main import create_app\nfrom lesson_db import lesson_database\n\n@pytest.fixture\ndef client():\n    with lesson_database() as dsn:\n        with TestClient(create_app(dsn)) as client:\n            yield client\n\n\ndef test_duplicate_titles_are_a_conflict(client):\n    body = {"title": "Stove", "body": "Check the fuel"}\n    assert client.post("/notes", json=body).status_code == 201\n    assert client.post("/notes", json=body).status_code == 409\n\n\ndef test_a_saved_note_can_be_read_back(client):\n    created = client.post("/notes", json={"title": "Pegs", "body": "Count them"}).json()\n    assert client.get(f"/notes/{created[\'id\']}").json() == created\n\n\ndef test_missing_note_is_a_404(client):\n    assert client.get("/notes/999999").status_code == 404\n'), ('lesson_db.py', 'python', '"""Local lesson helper: own one disposable schema, never public tables."""\nimport os\nfrom contextlib import contextmanager\nfrom uuid import uuid4\n\nimport psycopg\nfrom psycopg import sql\nfrom psycopg.conninfo import make_conninfo\n\n\n@contextmanager\ndef lesson_database():\n    base = os.environ.get("LESSON_DATABASE_URL")\n    if not base:\n        raise RuntimeError("Set LESSON_DATABASE_URL to a dedicated local learning database.")\n    schema = "sukoaa_lesson_" + uuid4().hex\n    with psycopg.connect(base, autocommit=True) as admin:\n        admin.execute(sql.SQL("CREATE SCHEMA {}").format(sql.Identifier(schema)))\n        try:\n            dsn = make_conninfo(base, options="-csearch_path=" + schema)\n            with psycopg.connect(dsn) as conn:\n                conn.execute("CREATE TABLE notes (id serial PRIMARY KEY, title text NOT NULL UNIQUE, body text NOT NULL)")\n                conn.execute("INSERT INTO notes (title, body) VALUES (%s, %s)",\n                             ("Tent checklist", "Poles, pegs, fly sheet"))\n            yield dsn\n        finally:\n            admin.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(sql.Identifier(schema)))\n')], command='python -m pytest -q')
