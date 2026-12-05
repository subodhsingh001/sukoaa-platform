# Apply the verified learning path update

Use this verified cumulative overlay instead of the original learning-path patch.
It preserves the previous SQL, RAG, agent, Python and compiler updates.

Extract the contents directly into your Sukoaa project root, allowing matching
source files to be replaced. Do not create an extra files/ folder. Keep your
environment variables and credentials unchanged.

Use Node 24. From the project root:

    npm ci --include=dev
    npm run typecheck
    npm test
    npm run build

The new page is /learn/paths/python-backend-ai-engineer, available through Learn
and search. It has nine stages, 86 existing lessons and about 37 hours of listed
lesson time, before practice, planned lessons and the capstone.

Reviewed/fixed: responsive hero, long links, FAQ text, duplicated title suffix,
local/model setup claims and progress compatibility. The path only reads the
four existing course keys; it does not migrate or write progress.

Verified on the current source: 505 full tests, TypeScript and production build.
Checked the page at 320, 375, 768 and 1280 CSS pixels and confirmed that real
course checkmarks update the combined total and Continue selection.

The five planned items are still in preparation: HTTP/REST, async Python, pytest
for FastAPI, FastAPI with PostgreSQL, and the dedicated capstone starter.
Lesson banners and a placement quiz are not part of this update.

Commit the extracted source files through your existing GitHub/Vercel workflow.
Do not commit either ZIP archive. This source package has not been deployed.
