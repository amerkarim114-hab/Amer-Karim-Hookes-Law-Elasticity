"""Run the same stored fixtures against JavaScript, Python, C++ and Java."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
PILOTS = {'hookes-law': ('hooke', 'Hooke')}
LANGUAGES = ('js', 'python', 'cpp', 'java')


def verify(project, languages):
    path = ROOT
    stem, java_class = PILOTS[project]
    cases = json.loads((path / 'cases.json').read_text())
    incoming = ''.join(case['input'] + '\n' for case in cases)
    with TemporaryDirectory() as temp:
        binary = str(Path(temp) / stem)
        commands = {
            'js': ['node', 'cli.mjs'],
            'python': [sys.executable, f'{stem}.py'],
            'cpp': [binary],
            'java': ['java', f'{java_class}.java'],
        }
        if 'cpp' in languages:
            subprocess.run(['g++', '-std=c++17', '-Wall', '-Wextra', '-Wpedantic', '-Werror',
                            '-O2', f'{stem}.cpp', '-o', binary], cwd=path, check=True)
        for language in languages:
            result = subprocess.run(commands[language], cwd=path, input=incoming, text=True,
                                    capture_output=True, check=True, timeout=25)
            rows = result.stdout.splitlines()
            assert len(rows) == len(cases), f'{project}/{language} wrong response count: {result.stdout}'
            for row, case in zip(rows, cases):
                expected = case['expected']
                received = row.split()
                context = f'{project}/{language}/{case["name"]}: got {row}; expected {expected}'
                if isinstance(expected, str):
                    assert received == ['ERROR', expected], context
                else:
                    assert received[0] == 'OK', context
                    actual = list(map(float, received[1:]))
                    assert len(actual) == len(expected), context
                    assert all(math.isclose(a, b, rel_tol=1e-10, abs_tol=1e-10)
                               for a, b in zip(actual, expected)), context
            print(f'{project} | {language} | PASS {len(cases)}/{len(cases)}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--language', choices=LANGUAGES)
    args = parser.parse_args()
    for name in PILOTS:
        verify(name, [args.language] if args.language else LANGUAGES)
