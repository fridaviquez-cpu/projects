//============================================================================
// Name        : CSC240_Queue_Linked.cpp
// Author      : Ivan Temesvari
// Version     : 2/28/2022
// Copyright   : Your copyright notice
// Description : Practice with the Linked Queue and Templates
//============================================================================
#include <iostream>
#include "QueType.h"

using namespace std;

/*
============================================================
CREATIVE FINAL FEATURE DOCUMENTATION
============================================================

Feature: Rotate()

1. What does your feature do?

My feature rotates the circular queue by moving the front item
to the rear. It doesnt remove or create any items. Because
the queue is circular, I can do this by moving the rear pointer
forward one node.


2. What concept from your AI Learning Query did it use?

My AI Learning Query helped me understand how the circular
structure works and that rear->next always represents the
front. It also helped me understand that there is no nullptr
at the end of a circular queue. I used that idea in Rotate()
because instead of changing all of the links, I can move rear
to rear->next.


3. What did you try that did not work?

At first I thought that I would need to dequeue the front item and
then enqueue it again. That would work, but it does extra work
and does not take advantage of the circular structure. I
realized that moving the rear pointer forward gives the same
result without deleting or allocating a node.


4. What would you do next if you had another week?

If I had another week, I would add more queue operations such
as Front() to look at the front item without removing it and
Length() to return the number of items. I would also add more
tests for copying, assignment, self-assignment, empty queues,
and one-item queues.
============================================================
*/

int main()
{
    LinkedQueueType<int> q;

    // --------------------------------------------------------
    // Create original queue.
    // --------------------------------------------------------
    q.Enqueue(8);
    q.Enqueue(6);
    q.Enqueue(7);
    q.Enqueue(5);
    q.Enqueue(3);
    q.Enqueue(0);
    q.Enqueue(9);

    // Required line 1
    q.Print();
    cout << endl;

    int item;

    // Remove 8 from q.
    q.Dequeue(item);

    // Required line 2
    cout << item << endl;

    // Remove 6 from q.
    q.Dequeue(item);

    // Required line 3
    cout << item << endl;

    // Required line 4
    // q is now: 7 5 3 0 9
    q.Print();
    cout << endl;


    // --------------------------------------------------------
    // COPY CONSTRUCTOR TEST
    // q2 must be independent from q.
    // --------------------------------------------------------
    LinkedQueueType<int> q2(q);

    // Required line 5
    q2.Print();
    cout << endl;

    // Remove 7 from q2.
    q2.Dequeue(item);

    // Required line 6
    cout << item << endl;

    // Required line 7
    // q2 changed.
    q2.Print();
    cout << endl;

    // Required line 8
    // q must still be unchanged.
    q.Print();
    cout << endl;


    // --------------------------------------------------------
    // ASSIGNMENT OPERATOR TEST
    // --------------------------------------------------------
    LinkedQueueType<int> q3;

    q3 = q;

    cout << "Assigned queue: ";
    q3.Print();
    cout << endl;


    // --------------------------------------------------------
    // SELF-ASSIGNMENT TEST
    // Tests the if (this != &qt) condition in operator=.
    // --------------------------------------------------------
    q3 = q3;

    cout << "After self-assignment: ";
    q3.Print();
    cout << endl;


    // --------------------------------------------------------
    // CREATIVE FINAL FEATURE TEST
    // --------------------------------------------------------
    cout << "Before Rotate: ";
    q3.Print();
    cout << endl;

    q3.Rotate();

    cout << "After Rotate: ";
    q3.Print();
    cout << endl;

    return 0;
}