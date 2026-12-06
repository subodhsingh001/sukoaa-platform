// Small, local teaching simulations. No API calls, model keys or runtime downloads.
export type WalkStep = {at: number; title: string; caption: string; state: string};
export type Walkthrough = {id: string; title: string; summary: string; lanes: string[]; steps: WalkStep[]; takeaway: string};
export const walkthroughs: Record<string, Walkthrough> = {
  'http-and-rest': {
    id: 'http', title: 'Watch a note become an HTTP response',
    summary: 'A browser sends JSON. FastAPI validates it before the route creates a note. The response travels back to the browser.',
    lanes: ['Browser / client', 'Request', 'Validation + route', 'Response'],
    steps: [
      {at: 0, title: 'Choose an action', caption: 'You click Save note. The client chooses POST /notes because it wants to create a resource.', state: 'Draft: {"title": "Trip checklist"}'},
      {at: 1, title: 'Send the request', caption: 'The method, path, Content-Type header and JSON body travel together. JSON is text on the network.', state: 'POST /notes\nContent-Type: application/json\n{"title": "Trip checklist"}'},
      {at: 2, title: 'Validate before running the route', caption: 'Pydantic checks that title is present and valid. An invalid body stops here with 422; it does not reach the create logic.', state: 'Valid title → call create_note(note)\nEmpty title → 422 validation error'},
      {at: 2, title: 'Create the note', caption: 'For this successful request, the route saves the note and prepares its ID. A real application commits storage before claiming success.', state: 'Saved note: id=7, title="Trip checklist"'},
      {at: 3, title: 'Return status and JSON', caption: '201 means a new resource was created. The client parses JSON and can display the saved note.', state: '201 Created\n{"id": 7, "title": "Trip checklist"}'},
      {at: 0, title: 'Handle the result', caption: 'The browser shows success. If the network times out, check the API retry contract: a repeated POST can create a duplicate without deduplication.', state: 'UI: Saved\nRetry policy: do not blindly repeat POST'},
    ], takeaway: 'Request → validation → route → response. A status code describes the result; it is separate from the JSON body.',
  },
  'async-python-for-fastapi': {
    id: 'async', title: 'See why await leaves room for another request',
    summary: 'Two fictional requests share one event-loop thread. The timeline shows waiting, not two CPU calculations running at once.',
    lanes: ['Event loop', 'Request A', 'Request B', 'Database / network'],
    steps: [
      {at: 1, title: 'Request A starts', caption: 'A begins on the event-loop thread and starts an asynchronous database operation.', state: 'A: running\nB: ready\nThread: available to A'},
      {at: 3, title: 'A waits for I/O', caption: 'At a non-blocking await, A suspends. The event loop may schedule another ready task while the database works.', state: 'A: awaiting database\nThread: released\nI/O: in progress'},
      {at: 2, title: 'Request B makes progress', caption: 'B can now run. A has not finished, but its waiting time does not occupy the event-loop thread.', state: 'A: waiting\nB: running\nThread: available to B'},
      {at: 0, title: 'Contrast a blocking call', caption: 'If B calls time.sleep or a synchronous network client directly inside async def, that thread is blocked. Other event-loop tasks must wait too.', state: 'Blocking version: thread busy waiting\nUse an async client or an appropriate thread offload'},
      {at: 1, title: 'A resumes', caption: 'When I/O completes, A becomes ready. The event loop resumes A at the await expression and it builds its response.', state: 'Database: result ready\nA: resumes with result'},
      {at: 0, title: 'Choose the right execution model', caption: 'Use async def with non-blocking I/O. FastAPI runs ordinary def endpoints in a thread pool. Heavy CPU work needs a separate strategy.', state: 'Waiting work: concurrency\nCPU-heavy work: workers / processes as appropriate'},
    ], takeaway: 'await can suspend one task so another can run. It does not make blocking calls non-blocking or make CPU work faster.',
  },
  'test-fastapi-with-pytest': {
    id: 'pytest', title: 'Follow a test from setup to a useful failure',
    summary: 'A test calls an app locally with TestClient. No public server is required for this example.',
    lanes: ['Arrange', 'Act', 'Assert', 'Report'],
    steps: [
      {at: 0, title: 'Arrange a known state', caption: 'Create a fresh app or fixture and a test client. Each test should control the data it depends on.', state: 'app = create_app()\nclient = TestClient(app)'},
      {at: 1, title: 'Act: send one request', caption: 'Call the route through TestClient. FastAPI still performs request validation and routing.', state: 'response = client.post("/notes",\n    json={"title": "Trip checklist"})'},
      {at: 2, title: 'Assert the API contract', caption: 'Check both the status and meaningful response fields. A test should catch a wrong behaviour, not merely run the code.', state: 'assert response.status_code == 201\nassert response.json()["title"] == "Trip checklist"'},
      {at: 3, title: 'Read a failure', caption: 'Imagine the route returns 200 by mistake. Pytest shows the expected and actual values so you know which contract changed.', state: 'Illustrative failure:\nassert 200 == 201\nFAILED test_create_note'},
      {at: 0, title: 'Fix behaviour, then repeat', caption: 'Correct the route status code. Re-run the focused test, then the relevant suite. Do not weaken the assertion just to get green.', state: '@app.post("/notes", status_code=201)'},
      {at: 3, title: 'Add an edge case', caption: 'Also send an invalid title and expect 422. Use fresh fixtures and dependency overrides for time, databases and external APIs.', state: 'assert client.post("/notes",\n    json={"title": ""}).status_code == 422'},
    ], takeaway: 'Arrange a known state, act through the API, and assert a contract. Red tests are useful when they identify a real behaviour to fix.',
  },
  'connect-fastapi-to-postgresql': {
    id: 'postgres', title: 'Follow a request through a database transaction',
    summary: 'This teaching simulation shows a successful insert and the rollback branch. The runnable examples below use isolated local schemas.',
    lanes: ['FastAPI request', 'Connection / pool', 'Transaction', 'HTTP result'],
    steps: [
      {at: 0, title: 'Validate the note', caption: 'Check the JSON body before using a database connection. Bad input receives 422 without a write.', state: '{"title": "Trip checklist", "body": "Pack tent"}'},
      {at: 1, title: 'Acquire a connection', caption: 'A connection talks to PostgreSQL. A pool can lend a reusable connection and must get it back even if a request fails.', state: 'Acquire → use → release\nA pool has a bounded number of connections'},
      {at: 2, title: 'Bind values as parameters', caption: 'Send SQL and values separately. Placeholders are for values; schema and table identifiers need proper identifier composition.', state: 'INSERT INTO notes (title, body)\nVALUES (%s, %s) RETURNING id\nparameters: (title, body)'},
      {at: 2, title: 'Commit the success branch', caption: 'If all work succeeds, commit before returning success. A generated ID alone does not prove the transaction committed.', state: 'INSERT succeeds → COMMIT\nSaved row becomes visible to other transactions'},
      {at: 3, title: 'Return a useful result', caption: 'Return 201 and the saved note. Release the connection so another request can use it.', state: '201 Created\n{"id": 7, "title": "Trip checklist", "body": "Pack tent"}'},
      {at: 2, title: 'Understand the failure branch', caption: 'If a unique title already exists, roll back the transaction and return 409. Row changes roll back; consumed sequence numbers may leave gaps.', state: 'UniqueViolation → ROLLBACK → 409 Conflict\nAlways release the connection'},
    ], takeaway: 'Validate → acquire → parameterised SQL → commit or rollback → release. Test with a separate connection setting and a disposable schema.',
  },
};
