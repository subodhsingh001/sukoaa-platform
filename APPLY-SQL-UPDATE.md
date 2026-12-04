# Apply the SQL/PostgreSQL learning update

This is a cumulative source overlay, including the earlier compiler, learning,
GenAI, agent and RAG updates. Extract into the root of your existing Sukoaa
project, allowing matching source files to be replaced. Do not extract into an
extra nested folder. Keep your environment variables and credentials unchanged.

Use Node.js 24. From the project root:

    npm ci --include=dev
    npm run typecheck
    npm test
    npm run build

The new course is at /learn/sql, linked from Learn and the homepage. It includes
sixteen lessons, 32 interactive visual walkthroughs, eight captioned videos,
34 daily-function/operator entries, sixteen practice tasks and 48 interview
scenarios with follow-ups. Videos are included; npm builds do not need ffmpeg.

Queries run in a fresh local PGlite/PostgreSQL database. No production database
is connected. Browser checkmarks stay on the device. Captioned videos are silent
visual explanations; each also has a written transcript.

Commit the extracted source files and deploy through your existing GitHub/Vercel
workflow. Do not commit this ZIP or the full app ZIP into the repository. This
package has not been deployed to the live website.
