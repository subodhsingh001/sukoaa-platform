Sukoaa FastAPI project — Python 3.10+.
main.py creates the application and includes the health and products routers.
app/routers/ contains endpoint handlers. app/schemas.py defines validation models.
app/store.py keeps temporary records. No database or authentication is included.

In Sukoaa: select main.py as the entry. Open Swagger and click Load / refresh docs.
Expand an operation, choose Try it out and Execute. Requests use real FastAPI in
an isolated browser worker; no public server or localhost port is opened.
GET, POST, PATCH and DELETE change the same in-memory app until you edit files,
change entry, Stop, reload the page or load another project. Save local and Export
save source files, not runtime records. Existing projects are never overwritten:
use Load project starter only after saving/exporting your current work.

Locally:
python -m venv .venv
Windows PowerShell: .venv\Scripts\Activate.ps1
macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python -m unittest -v
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
Open http://127.0.0.1:8000/docs.
