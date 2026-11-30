#include <iostream>
#include "QueType.h"

using namespace std;

/*
============================================================
CREATIVE FINAL FEATURE DOCUMENTATION
============================================================

Feature: Post-Increment operator++(int)

1. What does your feature do?

My Creative Final Feature adds the post-increment operator to
my iterator. This allows the iterator to use iter++ in addition
to ++iter. Post-increment saves the iterator's old position,
advances the iterator, and returns the old position.

2. What concept from your AI Learning Query did it use?

My AI Learning Query helped me understand that the iterator
needs to keep track of both the node it points to and its
logical location. This matters because the queue is circular
and the node pointer eventually returns to the first node.
The post-increment operator uses my pre-increment operator so
both item and location advance together.

3. What did you try that did not work?

At first I thought post-increment could advance the iterator
and then return it. I learned that this would act more like
pre-increment because post-increment is supposed to return the
old position. I fixed this by making a copy first, advancing
the actual iterator, and returning the saved copy.

4. What would you do next if you had another week?

If I had another week, I would add operator== and a const
iterator. This would give the iterator more standard iterator
features and allow a const queue to be traversed.
============================================================
*/


int main()
{
    LinkedQueueType<int> q;

    q.Enqueue(8);
    q.Enqueue(6);
    q.Enqueue(7);
    q.Enqueue(5);
    q.Enqueue(3);
    q.Enqueue(0);
    q.Enqueue(9);


    // Required Print() test
    q.Print();


    // Explicit iterator
    cout << "Explicit iterator: ";

    for (LinkedQueueTypeIterator<int> iter = q.begin();
         iter != q.end();
         ++iter)
    {
        cout << *iter << " ";
    }

    cout << endl;


    // Range-based for loop
    cout << "Range-based for: ";

    for (int& x : q)
    {
        cout << x << " ";
    }

    cout << endl;


    // Proves operator* returns a reference.
    cout << "Doubling every item through the iterator..." << endl;

    for (int& x : q)
    {
        x = x * 2;
    }


    cout << "Range-based for: ";

    for (int& x : q)
    {
        cout << x << " ";
    }

    cout << endl;

    q.Print();


    // Single-element queue test
    LinkedQueueType<int> one;
    one.Enqueue(42);

    cout << "Single-element queue: ";

    for (int& x : one)
    {
        cout << x << " ";
    }

    cout << endl;

    cout << "begin() != end() on one: ";

    if (one.begin() != one.end())
        cout << "true";
    else
        cout << "false";

    cout << endl;


    // Empty queue test
    LinkedQueueType<int> empty;

    cout << "Empty queue: ";

    bool printed = false;

    for (int& x : empty)
    {
        cout << x << " ";
        printed = true;
    }

    if (!printed)
        cout << "(nothing printed)";

    cout << endl;


    cout << "begin() != end() on empty: ";

    if (empty.begin() != empty.end())
        cout << "true";
    else
        cout << "false";

    cout << endl;


    // Creative Final Feature test
    // Uses post-increment instead of pre-increment.
    LinkedQueueType<int> featureTest;
    featureTest.Enqueue(1);
    featureTest.Enqueue(2);
    featureTest.Enqueue(3);

    cout << "Post-increment feature: ";

    for (LinkedQueueTypeIterator<int> iter = featureTest.begin();
         iter != featureTest.end();
         iter++)
    {
        cout << *iter << " ";
    }

    cout << endl;

    return 0;
}