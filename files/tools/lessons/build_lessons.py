import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parent
E = json.loads((ROOT / "examples.json").read_text())

def ex(key, title, note=None):
    e = E[key]
    out = e["output"]
    if out:
        out = re.sub(r", \d+ warnings?", "", out)
    d = {"title": title, "files": e["files"]}
    if e["command"]: d["command"] = e["command"]
    if out: d["output"] = out
    if key.startswith("pg-"):
        setup = "Local PostgreSQL example. Copy every listed file into one folder. Set LESSON_DATABASE_URL to a dedicated local learning database. The helper owns a disposable schema. Output below is expected for this revised code; native PostgreSQL execution remains to be verified. Timings can vary."
        note = (note + " " if note else "") + setup
    if note: d["note"] = note
    return d

NO_SERVER = "Install the tools once with: pip install fastapi httpx pytest"
lessons = []

# ------------------------------------------------------------------ 1
lessons.append({
 "id": "http-and-rest", "title": "HTTP and REST for API builders", "stageId": "fastapi", "minutes": 30,
 "seoTitle": "HTTP and REST for API Builders",
 "description": "Learn HTTP methods, status codes, idempotency and pagination with runnable FastAPI examples, so your APIs behave predictably and retry safely.",
 "intro": "Every conversation with an API is a request and a response. If you know what each method promises and which status code to send, your API is predictable for clients, easy to debug and safe to retry.",
 "goals": ["Read and write an HTTP request and response.", "Choose the right method and status code.", "Explain idempotency and why it matters for retries.", "Add validated pagination to a list endpoint."],
 "sections": [
  {"title": "A request and a response", "paragraphs": [
    "A request has a method (what to do), a path (which resource), headers (extra information) and sometimes a body. A response has a status code (what happened), headers and usually a body, often JSON.",
    "Here is one exchange written out as plain text. A framework such as FastAPI reads the request for you, validates it, runs your function and writes the response."],
   "examples": [ex("http-raw", "One request and its response")]},
  {"title": "What each method promises", "paragraphs": [
    "A method is a promise about what a request will do. Two ideas matter. A safe method requests a read-only operation; logging and similar incidental side effects may still happen. An idempotent method has the same intended effect when the same request is repeated, though responses and incidental effects can differ."],
   "bullets": ["GET reads data. It is safe and idempotent.", "POST creates something or triggers an action. It is not idempotent.", "PUT replaces a resource at a known address. It is idempotent.", "PATCH changes part of a resource. It is not guaranteed to be idempotent.", "DELETE removes a resource. It is idempotent: deleting twice leaves it deleted."],
   "examples": [ex("methods", "The same request sent twice", "Run it with python methods.py. FastAPI and httpx must be installed. " + NO_SERVER + ".")]},
  {"title": "Why idempotency matters", "paragraphs": [
    "Networks fail. When a client times out, it cannot know whether the server finished the work, so it retries. A correctly implemented PUT is idempotent, but retries still need timeouts, bounded attempts and care with concurrent updates, such as conditional requests. Retrying a POST can create a duplicate unless you design for it.",
    "The capstone project handles this by making document ingestion idempotent: sending the same document version twice changes nothing and reports that nothing changed."]},
  {"title": "Status codes you will use", "paragraphs": [
    "The status code tells the client what happened without reading the body. Codes in the 400s mean the client made a mistake. Codes in the 500s mean the server had a problem. Do not return 200 with an error message inside, because clients and tools rely on the code."],
   "bullets": ["200 OK: the request worked.", "201 Created: something new was created.", "204 No Content: it worked and there is nothing to return.", "400 Bad Request: the request is malformed or missing something required.", "401 Unauthorized: the caller has not proved who they are.", "403 Forbidden: the caller is known but not allowed.", "404 Not Found: there is no such resource.", "409 Conflict: the request clashes with the current state, such as a duplicate.", "422 Unprocessable Content: the body is well formed but invalid. FastAPI uses this for validation errors.", "429 Too Many Requests: slow down. A Retry-After header can say when to try again.", "500 Internal Server Error: a bug on the server.", "503 Service Unavailable: the server cannot handle the request right now."],
   "examples": [ex("status-codes", "Four status codes from one small API")]},
  {"title": "Pagination", "paragraphs": [
    "Never return an unbounded list. Let the caller ask for a page, and cap the page size so one request cannot ask for everything. Limit and offset are the simplest approach. For data that changes quickly, cursor-based pagination avoids skipped or repeated items, but start simple."],
   "examples": [ex("pagination", "Validated limit and offset")]},
  {"title": "Try it", "paragraphs": [
    "Run each example after installing the tools. Then open the free demo API on this site, send a GET and a POST, change the method on the same address and watch how the status code changes."],
   "links": [{"label": "Free demo API", "href": "/demo-api"}, {"label": "FastAPI lab", "href": "/labs/fastapi"}]},
 ],
 "mistakes": ["Using GET for an action that changes data.", "Returning 200 with an error message in the body.", "Using 500 for a mistake the client made.", "Retrying POST requests automatically without a way to detect duplicates.", "Putting internal details such as stack traces in error responses."],
 "check": [
  {"q": "Which status code best fits a request that successfully created a new resource?", "options": ["200", "201", "204", "302"], "answer": 1, "explanation": "201 Created tells the client something new now exists. 200 means success without saying anything was created."},
  {"q": "A client times out and does not know whether the server finished. Which request is safest to retry automatically?", "options": ["POST /orders", "PUT /orders/7 with the full order", "PATCH /orders/7 with an increment", "Any of them"], "answer": 1, "explanation": "PUT is idempotent: sending it again leaves the same result. POST can create a duplicate and a PATCH that increments would apply twice."},
  {"q": "A request body fails validation in a FastAPI endpoint. Which status code does FastAPI return by default?", "options": ["400", "404", "422", "500"], "answer": 2, "explanation": "FastAPI returns 422 for bodies, queries and paths that fail validation, with a list of what was wrong."},
 ],
 "recap": ["A request has a method, path, headers and body. A response has a status, headers and body.", "GET, PUT and DELETE are idempotent. POST and PATCH are not guaranteed to be.", "Use 4xx for client mistakes and 5xx for server problems.", "Cap page sizes and validate limit and offset."],
 "references": [
  {"label": "MDN: HTTP request methods", "href": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods"},
  {"label": "MDN: HTTP response status codes", "href": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Status"},
  {"label": "RFC 9110: HTTP semantics", "href": "https://www.rfc-editor.org/rfc/rfc9110"},
  {"label": "FastAPI: handling errors", "href": "https://fastapi.tiangolo.com/tutorial/handling-errors/"},
  {"label": "FastAPI: query parameter validation", "href": "https://fastapi.tiangolo.com/tutorial/query-params-str-validations/"}],
})

# ------------------------------------------------------------------ 2
lessons.append({
 "id": "async-python-for-fastapi", "title": "Async Python for FastAPI", "stageId": "fastapi", "minutes": 30,
 "seoTitle": "Async Python for FastAPI",
 "description": "Understand async and await, asyncio.gather and blocking calls, and learn when a FastAPI endpoint should be def or async def, with runnable examples.",
 "intro": "Most API work is waiting for a database, another service or a disk. Async code lets one Python thread start other work while it waits. Used correctly, FastAPI handles many requests at once. Used incorrectly, one slow call can freeze everything.",
 "goals": ["Explain what await does.", "Run work concurrently with asyncio.gather.", "Spot a blocking call inside async code.", "Choose between def and async def in a FastAPI endpoint."],
 "sections": [
  {"title": "Waiting is the problem", "paragraphs": [
    "A function that waits for a network reply does nothing useful while it waits. In ordinary code the whole thread is stuck. Async code hands control back at every await, so an event loop can run something else in the meantime. This is concurrency: several tasks make progress by taking turns on one thread.",
    "It is not parallelism. Two tasks do not run at the same instant. Async helps when tasks mostly wait. It does not make heavy calculations faster."]},
  {"title": "async, await and gather", "paragraphs": [
    "An async def function returns a coroutine. The await keyword pauses it until the awaited thing finishes, and asyncio.run starts the event loop. asyncio.gather runs several coroutines concurrently. The timings below are rounded, so yours may differ slightly."],
   "examples": [ex("gather", "Two waits, one after the other and together")]},
  {"title": "Blocking calls break it", "paragraphs": [
    "A blocking call holds the whole event loop. time.sleep, a synchronous database driver and a long calculation all block. While one runs, nothing else on that loop can move.",
    "asyncio.to_thread runs a blocking function in a worker thread so the loop stays free."],
   "examples": [ex("blocking", "A blocking call against an awaitable one")]},
  {"title": "def or async def in FastAPI", "paragraphs": ["FastAPI accepts both, and the choice matters."],
   "bullets": ["Use async def when everything inside awaits async libraries, such as an async database driver or httpx.AsyncClient.", "Use plain def when you call blocking code, such as the synchronous psycopg driver. FastAPI runs plain def endpoints in a worker thread, so they do not block the event loop.", "When unsure, plain def is the safer choice. Never call blocking functions inside async def."],
   "examples": [ex("fastapi-async", "The same API written both ways")]},
  {"title": "CPU-heavy work", "paragraphs": ["Async does not speed up calculations. For heavy computation, use a process pool or a background worker and keep each request short."]},
 ],
 "mistakes": ["Calling time.sleep or a synchronous client inside async def.", "Forgetting await, which leaves you holding a coroutine instead of a result.", "Using async def everywhere without async libraries.", "Expecting async to speed up CPU-bound code.", "Calling asyncio.run from code that is already running inside an event loop."],
 "check": [
  {"q": "What does await do inside an async function?", "options": ["Starts a new thread", "Pauses that function until the awaited work finishes, letting other tasks run", "Runs the function faster", "Blocks the whole program"], "answer": 1, "explanation": "await suspends the current coroutine and returns control to the event loop, which can run other tasks while the awaited work finishes."},
  {"q": "Your endpoint calls the synchronous psycopg driver. Which is the safer way to write it in FastAPI?", "options": ["async def, calling the driver directly", "Plain def, so FastAPI runs it in a worker thread", "async def with time.sleep added", "Either is identical"], "answer": 1, "explanation": "A blocking call inside async def freezes the event loop. A plain def endpoint runs in a thread pool, so the blocking call only blocks that thread."},
  {"q": "What does asyncio.gather(a(), b()) give you when both mostly wait?", "options": ["Both run at the same instant on two CPU cores", "Both wait at the same time on one thread, so the total is about the longer wait", "a() always finishes before b() starts", "A faster calculation"], "answer": 1, "explanation": "gather runs the coroutines concurrently. While one waits, the other makes progress, so two 0.2 second waits take about 0.2 seconds in total."},
 ],
 "recap": ["await hands control back to the event loop while work finishes.", "asyncio.gather overlaps waits. It does not add CPU power.", "A blocking call inside async def stalls everything on that loop.", "Use plain def for blocking code in FastAPI and async def only with async libraries."],
 "references": [
  {"label": "Python docs: asyncio", "href": "https://docs.python.org/3/library/asyncio.html"},
  {"label": "Python docs: asyncio.to_thread", "href": "https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread"},
  {"label": "FastAPI: concurrency and async/await", "href": "https://fastapi.tiangolo.com/async/"}],
})

# ------------------------------------------------------------------ 3
lessons.append({
 "id": "test-fastapi-with-pytest", "title": "Test a FastAPI app with pytest", "stageId": "fastapi", "minutes": 30,
 "seoTitle": "Test a FastAPI App with pytest",
 "description": "Write fast FastAPI tests with TestClient and pytest: success and error paths, parametrized cases, dependency overrides and a test-first workflow.",
 "intro": "Tests turn \"it seems to work\" into evidence. FastAPI's TestClient calls your app in the same process, with no server to start, so tests are fast and run anywhere.",
 "goals": ["Write tests with TestClient and pytest.", "Test success and error paths.", "Cover many cases with parametrization.", "Replace dependencies such as the clock in a test.", "Work test-first."],
 "sections": [
  {"title": "A first test", "paragraphs": [
    NO_SERVER + ". Put the two files below in one folder and run pytest there. A test is a function whose name starts with test_, and it passes when none of its assertions fail.",
    "Most tests follow the same shape: arrange the situation, act by making the request, then assert on the result. Your timing and any extra warnings from library versions will differ from the output shown."],
   "examples": [ex("first-tests", "An app and two tests")]},
  {"title": "Cover many cases", "paragraphs": ["Most bugs live in the error paths: missing items, invalid input and unexpected states. pytest.mark.parametrize runs one test body for many inputs, and each case is reported separately."],
   "examples": [ex("parametrize", "One test, four cases")]},
  {"title": "Control what you cannot control", "paragraphs": [
    "Time, randomness and external services make tests flaky. FastAPI lets you swap a dependency with app.dependency_overrides. The capstone uses the same idea when it passes a fake clock into the rate limiter.",
    "Always clear the overrides afterwards. A fixture that uses yield does it even when the test fails."],
   "examples": [ex("overrides", "Testing a date-dependent endpoint without waiting for November")]},
  {"title": "Work test-first", "paragraphs": ["Writing the test before the code keeps you honest."],
   "bullets": ["Write one small test for behaviour that does not exist yet.", "Run it and read the failure. It must fail for the reason you expect.", "Write the smallest code that makes it pass.", "Run all the tests, then tidy the code."]},
  {"title": "What to test", "paragraphs": ["A test you have never seen fail may not be testing anything. Aim your tests where mistakes are expensive."],
   "bullets": ["Every status code an endpoint can return.", "Validation: one bad input for each rule.", "Permission and tenant boundaries.", "Edge cases such as empty, missing and very large input."]},
 ],
 "mistakes": ["Testing only the happy path.", "Leaving dependency overrides in place and breaking later tests.", "Tests that depend on the current date, random numbers or the network.", "Tests that depend on running in a particular order.", "Never watching a new test fail first."],
 "check": [
  {"q": "How does FastAPI's TestClient send requests?", "options": ["To a server you must start first", "Directly to your app inside the test process", "Through the internet", "Only to a database"], "answer": 1, "explanation": "TestClient calls the ASGI app in-process, so there is no network and no server to start."},
  {"q": "What is app.dependency_overrides for in tests?", "options": ["Making the app faster", "Replacing a dependency, such as the clock or a database, with a controlled version", "Skipping validation", "Hiding errors"], "answer": 1, "explanation": "Overrides let a test supply a fixed date, a fake service or a test database in place of the real dependency."},
  {"q": "In a test-first workflow, what do you do right after writing a new test?", "options": ["Commit it", "Run it and confirm it fails for the right reason", "Delete the old tests", "Write all the code"], "answer": 1, "explanation": "Seeing the test fail proves it can detect the missing behaviour. A test that has never failed may not test anything."},
 ],
 "recap": ["TestClient plus pytest gives fast in-process API tests.", "Test failures and validation, not only success.", "Override dependencies to control time and external services, and clear the overrides afterwards.", "Watch a test fail before you make it pass."],
 "references": [
  {"label": "FastAPI: testing", "href": "https://fastapi.tiangolo.com/tutorial/testing/"},
  {"label": "FastAPI: testing dependencies with overrides", "href": "https://fastapi.tiangolo.com/advanced/testing-dependencies/"},
  {"label": "pytest documentation", "href": "https://docs.pytest.org/en/stable/"},
  {"label": "pytest: parametrize", "href": "https://docs.pytest.org/en/stable/how-to/parametrize.html"}],
})

# ------------------------------------------------------------------ 4
lessons.append({
 "id": "connect-fastapi-to-postgresql", "title": "Connect FastAPI to PostgreSQL", "stageId": "sql-postgresql", "minutes": 35,
 "seoTitle": "Connect FastAPI to PostgreSQL",
 "description": "Connect a FastAPI service to PostgreSQL with psycopg 3: safe parameters, transactions, one connection per request, error mapping and database tests.",
 "intro": "The SQL course taught you to design and query a database. This lesson connects one to a FastAPI service from Python, using the psycopg 3 driver. The examples need a real PostgreSQL server, so they run on your computer, not in the browser.",
 "goals": ["Connect to PostgreSQL from Python and run parameterized queries.", "Use a transaction so related changes succeed or fail together.", "Give each request its own connection with a FastAPI dependency.", "Turn database errors into clear HTTP responses.", "Test database code against a scratch database."],
 "sections": [
  {"title": "What you need", "paragraphs": [
    "Install the tools with: pip install fastapi httpx pytest \"psycopg[binary,pool]\". You also need a PostgreSQL database you can write to. Set LESSON_DATABASE_URL to a dedicated local learning database. The provided lesson_db.py helper creates a unique schema for each run and removes only that schema when it finishes. It never drops or truncates public tables. Your role needs permission to create schemas.",
    "Keep the connection string out of your code. Put it in an environment variable named LESSON_DATABASE_URL, for example postgresql://user:password@localhost:5432/scratch, and read it with os.environ."]},
  {"title": "Connect and run a query", "paragraphs": [
    "Using the connection as a context manager commits the work when the block succeeds, rolls it back if an error is raised, and closes the connection. Put values into a query with %s placeholders and pass them as a separate tuple."],
   "examples": [ex("pg-connect", "Create a table, insert a row and read it back")]},
  {"title": "Never join values into SQL", "paragraphs": [
    "When you pass values as parameters, the driver sends them separately from the SQL, so input can never change the meaning of the query. Building SQL with string formatting is how SQL injection happens. Each example includes the same helper and starts with its own fresh data."],
   "examples": [ex("pg-injection", "Hostile text is just text")]},
  {"title": "Transactions", "paragraphs": [
    "A transaction groups statements so they all succeed or none do. In this example the second insert breaks the unique rule on title. The error undoes the first insert as well. Note that serial ids are not rolled back, so a sequence can skip numbers after a failed insert."],
   "examples": [ex("pg-transaction", "Two inserts, one transaction")]},
  {"title": "Use it from FastAPI", "paragraphs": [
    "A dependency that yields a connection gives each request its own connection and closes it afterwards. Plain def endpoints suit the synchronous driver, because FastAPI runs them in a worker thread.",
    "Write inside conn.transaction() so the change is committed before the endpoint returns. Then the client never sees success for data that was not saved. Map a unique violation to 409 and a missing row to 404, and nothing else leaks to the client."],
   "examples": [ex("pg-api", "An API for notes", "Copy main.py, try_api.py and lesson_db.py together. The helper seeds a fresh notes table for this run.")]},
  {"title": "Connection pools", "paragraphs": ["Opening a connection for every request is fine for learning. Under real load, a pool reuses a small set of connections. psycopg_pool provides one, and you create it once when the app starts."],
   "examples": [ex("pg-pool", "Borrow a connection from a pool")]},
  {"title": "Test it", "paragraphs": ["Tests that touch the database need a known starting state. This fixture creates a separate UUID schema for each test and cleans it up afterwards. Set LESSON_DATABASE_URL to a dedicated local learning database; no existing notes table is emptied."],
   "examples": [ex("pg-tests", "Database-backed tests")]},
 ],
 "mistakes": ["Building SQL with f-strings or string concatenation.", "Forgetting to commit, so changes vanish when the connection closes.", "Calling a synchronous driver inside async def.", "Hard-coding credentials instead of reading an environment variable.", "Running tests against a database that holds real data."],
 "check": [
  {"q": "How should user input go into a SQL query with psycopg?", "options": ["Inside an f-string", "As parameters: placeholders in the SQL and a separate tuple of values", "By removing quotes from the input", "It does not matter"], "answer": 1, "explanation": "Parameters keep values separate from the SQL text, which prevents SQL injection."},
  {"q": "An error is raised inside a with conn.transaction() block. What happens to the statements in that block?", "options": ["They are all committed", "Only the last one is undone", "They are all rolled back", "The connection is deleted"], "answer": 2, "explanation": "A transaction is all or nothing. When an error leaves the block, the transactional row changes made inside it are rolled back; sequence values and external actions are not generally undone."},
  {"q": "Why is a plain def endpoint a good fit for the synchronous psycopg driver in FastAPI?", "options": ["FastAPI runs plain def endpoints in a worker thread, so blocking calls do not freeze the event loop", "Plain def is always faster", "psycopg does not work with async def at all", "It avoids needing a database"], "answer": 0, "explanation": "A blocking call inside async def would stall the event loop. FastAPI runs plain def endpoints in a thread pool, so the blocking driver call only occupies a worker thread."},
 ],
 "recap": ["Read LESSON_DATABASE_URL from the environment for these isolated examples and pass every value as a parameter.", "A transaction makes related changes succeed or fail together.", "Give each request a connection through a dependency, and commit before returning.", "Map database errors to clear status codes and test against a scratch database."],
 "references": [
  {"label": "psycopg 3: basic usage", "href": "https://www.psycopg.org/psycopg3/docs/basic/usage.html"},
  {"label": "psycopg 3: transactions", "href": "https://www.psycopg.org/psycopg3/docs/basic/transactions.html"},
  {"label": "psycopg 3: connection pools", "href": "https://www.psycopg.org/psycopg3/docs/advanced/pool.html"},
  {"label": "FastAPI: dependencies with yield", "href": "https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/"}],
})

(ROOT.parent.parent / "lib/learning-path/lessons.json").write_text(json.dumps(lessons, indent=1, ensure_ascii=False) + "\n")
print(len(lessons), "lessons;", sum(len(json.dumps(l)) for l in lessons) // 1024, "KB")
for l in lessons:
    words = len(re.findall(r"\w+", json.dumps([l["intro"], [s["paragraphs"] for s in l["sections"]]])))
    print(l["id"], "title chars:", len(l["seoTitle"]), "desc chars:", len(l["description"]), "prose words ~", words, "examples:", sum(len(s.get("examples", [])) for s in l["sections"]))
