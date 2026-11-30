//============================================================================
// Name        : CSC240SortedArray.cpp
// Lab         : Lab 5 - Unbounded Array-Based SortedType
//============================================================================

/*
CREATIVE FINAL FEATURE DOCUMENTATION

1. What does your feature do?

My feature reports the current capacity of the dynamic array and keeps
track of how many reallocations and item copies happen while the array grows.
This lets me see the cost of the doubling strategy while the program runs.


2. What concept from your AI Learning Query did it use?

My feature uses the idea of amortized cost. I learned that doubling the
capacity causes fewer reallocations than growing the array by one each time.
The counters let me see how many growth events and copies actually occurred.


3. What did you try that did not work?

The starting code increased the capacity by only one each time the array
became full. It worked for adding items, but it caused repeated reallocations
and did not meet the Lab 5 doubling requirement.


4. What would you do next if you had another week?

I would add shrinking so that if the list became less than one-quarter full,
the program could reduce its capacity and avoid wasting unused memory.
*/


#include <iostream>
#include "sorted.h"

using namespace std;


int main()
{
    SortedType myList;

    cout << "Starting capacity: "
         << myList.Capacity()
         << endl;

    cout << endl;

    int values[] =
    {
        12, 19, 26, 45, 80,
        5, 31, 60, 2, 100,
        55, 7
    };

    int numberOfValues = 12;

    for (int i = 0; i < numberOfValues; i++)
    {
        ItemType item;
        item.Initialize(values[i]);

        myList.PutItem(item);

        cout << "Inserted: "
             << values[i]
             << " | Length: "
             << myList.GetLength()
             << " | Capacity: "
             << myList.Capacity()
             << endl;
    }

    cout << endl;

    cout << "Final sorted list:" << endl;
    cout << myList << endl;

    cout << endl;

    cout << "Final length: "
         << myList.GetLength()
         << endl;

    cout << "Final capacity: "
         << myList.Capacity()
         << endl;

    cout << "Total reallocations: "
         << myList.GetReallocationCount()
         << endl;

    cout << "Total item copies during growth: "
         << myList.GetCopyCount()
         << endl;

    return 0;
}