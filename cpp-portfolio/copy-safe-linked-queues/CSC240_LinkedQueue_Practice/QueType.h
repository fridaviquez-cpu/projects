#ifndef QUEUE_H
#define QUEUE_H

#include <iostream>
#include <new>
using namespace std;

class FullQueue
{};

class EmptyQueue
{};

template <class ItemType>
struct NodeType
{
    ItemType info;
    NodeType<ItemType>* next;
};

template <class ItemType>
class LinkedQueueType
{
public:
    // Invariant:
    // If length == 0, rear == nullptr.
    // If length > 0, rear points to the last node,
    // rear->next points to the front node, and following
    // next pointers eventually returns to rear->next.

    LinkedQueueType();
    // Function: Default constructor.
    // Post: Queue is empty.

    LinkedQueueType(const LinkedQueueType<ItemType>& qt);
    // Function: Copy constructor.
    // Post: Creates an independent deep copy of qt.

    ~LinkedQueueType();
    // Function: Destructor.
    // Post: All dynamically allocated nodes are released.

    LinkedQueueType<ItemType>& operator=(
        const LinkedQueueType<ItemType>& qt);
    // Function: Assignment operator.
    // Post: This queue becomes an independent copy of qt.

    void MakeEmpty();
    // Function: Removes all items from the queue.
    // Post: Queue is empty.

    bool IsEmpty() const;
    // Function: Determines whether the queue is empty.
    // Post: Returns true if queue is empty; otherwise false.

    bool IsFull() const;
    // Function: Determines whether another node can be allocated.
    // Post: Returns true if memory cannot be allocated.

    void Enqueue(ItemType newItem);
    // Function: Adds newItem to the rear of the queue.
    // Pre: Queue is not full.
    // Post: newItem is at the rear and length increases by one.

    void Dequeue(ItemType& item);
    // Function: Removes the front item.
    // Pre: Queue is not empty.
    // Post: Front item is returned in item and length decreases by one.
    // Throws: EmptyQueue if queue is empty.

    void Print() const;
    // Function: Prints all queue items from front to rear.
    // Post: Queue is unchanged.

    void Rotate();
    // Creative Final Feature:
    // Function: Moves the front item to the rear in O(1) time.
    // Post: Queue contains the same items in rotated order.
    //       Empty and one-item queues remain unchanged.

private:
    NodeType<ItemType>* rear;
    int length;
};


// ============================================================
// Default Constructor
// ============================================================

template <class ItemType>
LinkedQueueType<ItemType>::LinkedQueueType()
{
    rear = nullptr;
    length = 0;
}


// ============================================================
// Copy Constructor
// ============================================================

template <class ItemType>
LinkedQueueType<ItemType>::LinkedQueueType(
    const LinkedQueueType<ItemType>& qt)
{
    rear = nullptr;
    length = 0;

    if (qt.rear != nullptr)
    {
        NodeType<ItemType>* source = qt.rear->next;

        do
        {
            // Enqueue allocates a NEW node, so the queues
            // do not share nodes.
            Enqueue(source->info);

            source = source->next;

        } while (source != qt.rear->next);
    }
}


// ============================================================
// Destructor
// ============================================================

template <class ItemType>
LinkedQueueType<ItemType>::~LinkedQueueType()
{
    if (rear != nullptr)
    {
        // Save the front before breaking the circle.
        NodeType<ItemType>* current = rear->next;

        // Break the circular link so the list now ends in nullptr.
        rear->next = nullptr;

        while (current != nullptr)
        {
            NodeType<ItemType>* temp = current;

            // Move before deleting so we do not access
            // memory after it has been freed.
            current = current->next;

            delete temp;
        }

        rear = nullptr;
        length = 0;
    }
}


// ============================================================
// Assignment Operator
// ============================================================

template <class ItemType>
LinkedQueueType<ItemType>&
LinkedQueueType<ItemType>::operator=(
    const LinkedQueueType<ItemType>& qt)
{
    // Protect against q = q.
    if (this != &qt)
    {
        MakeEmpty();

        if (qt.rear != nullptr)
        {
            NodeType<ItemType>* source = qt.rear->next;

            do
            {
                Enqueue(source->info);
                source = source->next;

            } while (source != qt.rear->next);
        }
    }

    return *this;
}


// ============================================================
// MakeEmpty
// ============================================================

template <class ItemType>
void LinkedQueueType<ItemType>::MakeEmpty()
{
    if (rear != nullptr)
    {
        NodeType<ItemType>* current = rear->next;

        // Turn the circular list into an ordinary linked list.
        rear->next = nullptr;

        while (current != nullptr)
        {
            NodeType<ItemType>* temp = current;
            current = current->next;
            delete temp;
        }
    }

    rear = nullptr;
    length = 0;
}


// ============================================================
// IsEmpty
// ============================================================

template <class ItemType>
bool LinkedQueueType<ItemType>::IsEmpty() const
{
    return rear == nullptr;
}


// ============================================================
// IsFull
// ============================================================

template <class ItemType>
bool LinkedQueueType<ItemType>::IsFull() const
{
    NodeType<ItemType>* location;

    try
    {
        location = new NodeType<ItemType>;
        delete location;
        return false;
    }
    catch (bad_alloc&)
    {
        return true;
    }
}


// ============================================================
// Enqueue
// ============================================================

template <class ItemType>
void LinkedQueueType<ItemType>::Enqueue(ItemType newItem)
{
    if (IsFull())
        throw FullQueue();

    NodeType<ItemType>* newNode = new NodeType<ItemType>;

    newNode->info = newItem;

    if (rear == nullptr)
    {
        // First node points to itself.
        newNode->next = newNode;
        rear = newNode;
    }
    else
    {
        // New node points to the current front.
        newNode->next = rear->next;

        // Old rear now points to the new node.
        rear->next = newNode;

        // New node becomes the rear.
        rear = newNode;
    }

    length++;
}


// ============================================================
// Dequeue
// ============================================================

template <class ItemType>
void LinkedQueueType<ItemType>::Dequeue(ItemType& item)
{
    if (IsEmpty())
        throw EmptyQueue();

    NodeType<ItemType>* frontNode = rear->next;

    item = frontNode->info;

    if (frontNode == rear)
    {
        // One-item queue.
        delete frontNode;
        rear = nullptr;
    }
    else
    {
        // Rear skips over the old front.
        rear->next = frontNode->next;
        delete frontNode;
    }

    length--;
}


// ============================================================
// Print
// ============================================================

template <class ItemType>
void LinkedQueueType<ItemType>::Print() const
{
    if (rear == nullptr)
        return;

    NodeType<ItemType>* current = rear->next;

    do
    {
        cout << current->info << " ";
        current = current->next;

    } while (current != rear->next);
}


// ============================================================
// Creative Final Feature: Rotate
// ============================================================

template <class ItemType>
void LinkedQueueType<ItemType>::Rotate()
{
    if (rear != nullptr && length > 1)
    {
        // Since rear->next is the front, moving rear forward
        // makes the old front the new rear.
        rear = rear->next;
    }
}

#endif