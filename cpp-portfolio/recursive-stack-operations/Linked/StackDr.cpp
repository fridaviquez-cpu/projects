#include <iostream>
#include <stdexcept>
#include "StackTypeLinked.h"

int main()
{
    StackTypeLinked<int> example;
    // Push bottom first so the top-to-bottom order is 2, 5, 3, 4, 6.
    example.Push(6);
    example.Push(4);
    example.Push(3);
    example.Push(5);
    example.Push(2);

    std::cout << "Before StackSum (top to bottom):\n";
    example.Print();
    std::cout << "StackSum result: " << example.StackSum() << "\n";
    std::cout << "After StackSum (must be unchanged):\n";
    example.Print();

    example.PowerStack();
    std::cout << "After PowerStack (expected 32, 125, 81, 4096, 36):\n";
    example.Print();

    StackTypeLinked<int> three;
    three.Push(3);
    three.Push(5);
    three.Push(2);
    std::cout << "Three-item StackSum (expected 10): " << three.StackSum() << "\n";
    three.Print();

    StackTypeLinked<int> empty;
    std::cout << "Empty StackSum (expected 0): " << empty.StackSum() << "\n";

    StackTypeLinked<int> one;
    one.Push(7);
    try
    {
        one.PowerStack();
    }
    catch (const std::invalid_argument& e)
    {
        std::cout << "One-item PowerStack: " << e.what() << "\n";
    }
    std::cout << "One-item stack remains: " << one.Top() << "\n";
    return 0;
}
