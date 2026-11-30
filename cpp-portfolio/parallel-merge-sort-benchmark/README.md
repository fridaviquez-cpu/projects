# Parallel Merge Sort Benchmarking

Thread-limited parallel merge sort compared with a serial baseline across chunk sizes.

**Language:** C++ · **Focus:** Data structures and algorithms · **Context:** Coursework implementation

## Implementation

## Build

Run these commands from this folder using C++17:

```bash
g++ -std=c++17 -pthread -O2 Parallel_Mergesort.cpp -o merge_benchmark
```

## Source files

- `Parallel_Mergesort.cpp`
- `Lab14_Results.csv`

## Benchmark output

`Lab14_Results.csv` contains recorded serial and parallel timings and speedup values. The result is machine- and input-dependent.

## Provenance

This is educational C++ work. Some included interface or starter components may originate from the course materials; original source comments and attributions are preserved. The README describes the code without claiming production deployment or external validation. The optional third-party MinGW compatibility headers were excluded; build on a C++17 compiler with standard <thread> support.

## Build verification

- **Compiled successfully**: `g++ -std=c++17 -pthread -O2 Parallel_Mergesort.cpp -o merge_benchmark`
