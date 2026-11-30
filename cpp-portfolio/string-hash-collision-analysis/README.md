# String Hashing & Collision Analysis

Comparison of linear and quadratic probing on word datasets, with reported collision counts.

**Language:** C++ · **Focus:** Data structures and algorithms · **Context:** Coursework implementation

## Implementation

## Build

Run these commands from this folder using C++17:

```bash
g++ -std=c++17 HashType_Templated/HashTest.cpp -o hash_benchmark
```

## Source files

- `HashType_Templated/ItemType.h`
- `HashType_Templated/HashTest.cpp`
- `HashType_Templated/HashType.h`
- `HashType_Templated/Lab13_Results.txt`

## Measurements

`HashType_Templated/Lab13_Results.txt` contains recorded collision measurements. The original word corpora are not included in this publication.

## Provenance

This is educational C++ work. Some included interface or starter components may originate from the course materials; original source comments and attributions are preserved. The README describes the code without claiming production deployment or external validation. Original large input corpora are intentionally not included; provide the expected text inputs to reproduce the full benchmark.

## Build verification

- **Compiled successfully**: `g++ -std=c++17 HashType_Templated/HashTest.cpp -o hash_benchmark`
