"""Ensure Capacitor staging includes every script referenced by the main app."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
subprocess.run(['npm', 'run', 'prepare:web'], cwd=ROOT, check=True, capture_output=True, text=True)
required = ['index.html', 'app.js', 'lang.js', 'ui.js', 'designs.js', 'service-worker.js']
missing = [name for name in required if not (ROOT / 'web' / name).is_file()]
assert not missing, f'Missing from Android web package: {missing}'
index = (ROOT / 'web' / 'index.html').read_text()
for name in ['lang.js', 'ui.js', 'designs.js', 'app.js']:
    assert f'src="{name}"' in index, f'{name} is not loaded by index.html'
print('PASS: Android web package includes the complete interface and card language scripts')
