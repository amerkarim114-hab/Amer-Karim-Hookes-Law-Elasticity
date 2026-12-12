# Amer Karim | Hooke's Law and Elasticity

This page models linear springs and a circular wire within the proportional limit. The web calculator, Python, C++, and Java implement the same six operations. The graph shows force and extension magnitudes; signs are retained for signed spring extension.

## Web and JavaScript

Run `python3 -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000/`. Run the same logic from a terminal with `node cli.mjs spring 10 .05` (Node 18+).

## Python

`python3 hooke.py spring 10 .05`

## C++

```sh
g++ -std=c++17 -O2 -Wall -Wextra -Wpedantic hooke.cpp -o hooke
./hooke spring 10 .05
```

## Java

`java Hooke.java spring 10 .05` (JDK 11+).

## Commands

All implementations return `OK` and numeric results or `ERROR` and an error code. Use ASCII decimals or scientific notation. To run a batch, pipe one command per line to any runner.

| Command | Inputs | Outputs |
|---|---|---|
| `spring` | Force (N), extension (m) | Stiffness (N/m), elastic energy (J), work (J) |
| `extension` | Stiffness (N/m), force (N) | Extension (m), elastic energy (J) |
| `springs` | One or more stiffnesses (N/m) | Parallel and series stiffness (N/m) |
| `pair` | Two stiffnesses (N/m), force (N) | Parallel and series stiffness (N/m), their extensions (m), their energies (J), and sum of energies (J) |
| `wire` | Force (N), diameter (mm), length (mm), extension (mm) | Area (mm²), stress (MPa), strain, modulus (MPa then GPa), modulus check (GPa), stiffness (N/mm) |
| `work` | Stiffness (N/m), initial and final extension (m) | Change in elastic energy (J) |

`python3 verify.py` exercises the same fixtures through all four implementations. Add `--language js`, `--language python`, `--language cpp`, or `--language java` to run one.
