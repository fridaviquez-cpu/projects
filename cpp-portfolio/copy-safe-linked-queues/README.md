# Copy-Safe Linked Queues

Linked and dynamic-array queue implementations, deep-copy semantics, and basic testing.

**Language:** C++ · **Focus:** Data structures and algorithms · **Context:** Coursework implementation

## Implementation

Includes linked-node and dynamic-array queue variants. They are independent example programs.

## Build

Run these commands from this folder using C++17:

```bash
g++ -std=c++17 CSC240_LinkedQueue_Practice/CSC240_LinkedQueue_Driver.cpp -o linked_queue
g++ -std=c++17 CSC240DynamicArrayQueue/evacuateDriver.cpp -o dynamic_queue
```

## Source files

- `CSC240DynamicArrayQueue/evacuateDriver.cpp`
- `CSC240DynamicArrayQueue/QueType.h`
- `CSC240_LinkedQueue_Practice/CSC240_LinkedQueue_Driver.cpp`
- `CSC240_LinkedQueue_Practice/QueType.h`

## Provenance

This is educational C++ work. Some included interface or starter components may originate from the course materials; original source comments and attributions are preserved. The README describes the code without claiming production deployment or external validation.

## Build verification

- **Compiled successfully**: `g++ -std=c++17 CSC240_LinkedQueue_Practice/CSC240_LinkedQueue_Driver.cpp -o linked_queue`
- **Compiled successfully**: `g++ -std=c++17 CSC240DynamicArrayQueue/evacuateDriver.cpp -o dynamic_queue`
