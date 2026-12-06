"""Run without a shell. PostgreSQL requires an explicit LESSON_DATABASE_URL."""
import json
import os
import shlex
import subprocess
import sys
import tempfile
from pathlib import Path
from examples import EXAMPLES

ROOT = Path(__file__).resolve().parent
output = ROOT / 'examples.json'
results = json.loads(output.read_text()) if output.exists() else {}
for key, example in EXAMPLES.items():
    record = {'files': [{'name': n, 'language': lang, 'code': code} for n, lang, code in example['files']],
              'command': example['command'], 'output': results.get(key, {}).get('output')}
    if not example['command']:
        record['verification'] = 'static HTTP example'
    elif key.startswith('pg-') and not os.environ.get('LESSON_DATABASE_URL'):
        record['verification'] = 'not run: set LESSON_DATABASE_URL for isolated PostgreSQL examples'
    else:
        with tempfile.TemporaryDirectory(prefix='sukoaa-lesson-') as folder:
            for name, lang, code in example['files']:
                path = Path(folder) / name
                path.write_text(code + '\n')
                if lang == 'python':
                    compile(code, name, 'exec')
            args = shlex.split(example['command'])
            if args[0] == 'python': args[0] = sys.executable
            result = subprocess.run(args, cwd=folder, env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'},
                                    capture_output=True, text=True, timeout=120)
            if result.returncode:
                print('FAILED', key, result.stdout, result.stderr)
                sys.exit(result.returncode)
            record['output'] = result.stdout.strip()
            record['verification'] = 'executed successfully'
    results[key] = record
    print(key + ': ' + record['verification'], flush=True)
output.write_text(json.dumps(results, indent=2) + '\n')
