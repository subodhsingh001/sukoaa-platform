# Sukoaa learning path: corrected implementation

Built from the latest supplied project on 6 December 2026. The accompanying v2 upload was identical to the patch reviewed earlier. Its useful additions were merged selectively; the earlier CSS and progress fixes were retained.

## What changed

- Nine-stage, 90-lesson path, optional ten-question placement self-check, Continue button and cross-course banners.
- Four published prerequisite lessons: HTTP/REST, async Python, FastAPI with pytest and FastAPI with PostgreSQL.
- Four interactive visual walkthroughs, each with six explained steps. Play/pause, previous/next, adjustable timing, complete text transcript, keyboard controls, reduced-motion handling and pause when the tab is hidden. They are local teaching simulations, not video recordings or live database requests.
- Natural-height content heroes and contained code scrolling. Existing course pages and newer source files are preserved.
- Course-specific progress validation remains intact. Compatible extra progress fields survive toggles; malformed and future-format data are not overwritten.
- Capstone database tests use TEST_DATABASE_URL and a UUID schema per fixture, with cleanup. They no longer truncate an existing public documents table.
- PostgreSQL lesson examples use LESSON_DATABASE_URL and a disposable schema per run/test. Every example includes its helper file. No old notes table is dropped or emptied.
- The capstone explicitly teaches trusted tenant filtering without authentication. It must not be hosted as a protected multi-customer service until verified authentication supplies tenant identity.
- Evaluation checks extractive answer support, current document/citation provenance, and consistent abstention. Three adversarial tests cover answer-text leakage, stale citation versions and unsupported additions. Fixture scores are not a production security or accuracy guarantee.
- Fixed HTTP safety/idempotency and rollback explanations, local setup claims, retained content dates, and the example runner's hard-coded database setting. The runner no longer executes through a shell or rewrites test durations.
- Added pretest preparation so npm test regenerates the existing runtime workers and RAG/agent downloads. The uploaded archive's stale FastAPI worker and missing generated downloads are repaired by that preparation and in this delivery.

## Checks completed

| Check | Result |
| --- | --- |
| Full website suite, after runtime preparation | 520 passed; zero failures |
| TypeScript project check | Passed |
| Production build and source-completeness prebuild | Passed; 435 generated HTML pages |
| Responsive checks | 36 cases: nine pages at 320, 375, 768 and 1280 px; no page overflow or content-hero overlap |
| Browser interactions | All four walkthroughs advance/reverse; play/pause and transcript tested; keyboard Enter tested; placement required-answer notice, 10/10 recommendation and reset tested; lesson completion/undo tested |
| Executable non-PostgreSQL examples | Nine passed |
| Static HTTP exchange | Inspected |
| Python example syntax | All 26 Python file occurrences parsed |
| Reference capstone | 58 passed; five native PostgreSQL tests skipped |
| Learner starter | Expected 55 failures, three passes, five skips before implementing learner steps |

The native PostgreSQL server was blocked by this environment's socket restriction during review. No workaround was used. The six revised PostgreSQL examples and five native database contract tests remain unverified against a real server. Their displayed outputs are labelled as expected, not newly verified recordings. The browser-based PostgreSQL tests in the website suite passed, but do not replace the native psycopg checks.

Browser checks used responsive viewports, not a physical phone or a screen-reader certification. Reduced-motion support is implemented but was not tested by changing the browser's motion preference.

## Apply to your current Windows project

Use ONE of the following:

1. **Small update archive:** extract it outside your Git repository. Back up or commit your current work. Copy the CONTENTS of its `files` folder into `C:\subodh\Sukoaa-Platform\sukoaa-platform`, allowing matching files to be replaced. Do not copy the enclosing `files` directory itself. The `private-reference` folder is for you; keep it outside `public` and outside the published learner starter.
2. **Full project archive:** extract into a separate clean directory to inspect the complete corrected source and prepared public assets. Preserve your existing local environment variables and Git repository when transferring files back. It excludes dependencies, build caches and local secrets.

Then, using Node 24, run from the project root:

```text
npm ci
npm run typecheck
npm test
npm run build
```

`npm ci` and pretest rebuild the generated runtime assets; this can take time. No new production dependency was added.

Open `/learn/paths/python-backend-ai-engineer`, try the optional self-check, and open each of the four new lessons. Existing course lessons show the path banner. Local prerequisite examples must be run on your computer with their listed packages.

To verify the private capstone reference locally:

```text
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m pytest -q
```

For the optional database tests, use a dedicated local PostgreSQL test database. In Command Prompt:

```text
pip install -r requirements-postgres.txt
set TEST_DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/handbook_test
python -m pytest tests/test_step8_postgres.py -q
```

Replace USER/PASSWORD with your local values. The test role needs permission to create schemas. Those values are placeholders; no database credentials are included. Each fixture creates and drops only its own UUID schema. The default app still uses memory unless you explicitly inject PostgresStore into create_app.

Commit the extracted project changes, not either delivery ZIP. Putting a large archive into Git can repeat the earlier push problem. This delivery was not pushed to GitHub or deployed to Vercel.

## Reference documentation checked

- HTTP semantics: https://www.rfc-editor.org/rfc/rfc9110#section-9.2
- PostgreSQL schemas: https://www.postgresql.org/docs/current/ddl-schemas.html
- Psycopg transactions: https://www.psycopg.org/psycopg3/docs/basic/transactions.html
- FastAPI async: https://fastapi.tiangolo.com/async/
