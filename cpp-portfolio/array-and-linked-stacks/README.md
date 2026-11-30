# Array and Linked Stack Implementations

Two C++ stack representations with iterator and driver demonstrations.

**Language:** C++ · **Focus:** Data structures and algorithms · **Context:** Coursework implementation

## Implementation

Includes array-backed and linked-node stack versions and their respective drivers.

## Build

Run these commands from this folder using C++17:

```bash
g++ -std=c++17 StackType_Array_Iterator_Templated/StackDr.cpp -o array_stack
g++ -std=c++17 StackTypeLinked/StackDr.cpp -o linked_stack
```

## Source files

- `StackType_Array_Iterator_Templated/StackDr.cpp`
- `StackType_Array_Iterator_Templated/StackTypeIterator.h`
- `StackType_Array_Iterator_Templated/StackType.h`
- `StackTypeLinked/StackDr.cpp`
- `StackTypeLinked/StackTypeLinked.h`

## Provenance

This is educational C++ work. Some included interface or starter components may originate from the course materials; original source comments and attributions are preserved. The README describes the code without claiming production deployment or external validation.

## Build verification

- **Compiled successfully**: `g++ -std=c++17 StackType_Array_Iterator_Templated/StackDr.cpp -o array_stack`
- **Compiled successfully**: `g++ -std=c++17 StackTypeLinked/StackDr.cpp -o linked_stack`

One minor portability adjustment was made in the linked-stack header: `PrintRec` now uses `std::cout` and `std::endl` explicitly.
