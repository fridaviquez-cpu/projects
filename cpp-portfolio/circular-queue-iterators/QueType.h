#ifndef QUETYPE_H
#define QUETYPE_H

#include <iostream>
#include <new>
#include "LinkedQueueTypeIterator.h"

using namespace std;

class FullQueue
{};

class EmptyQueue
{};

template <class ItemType>
class LinkedQueueType
{
public:
    LinkedQueueType();
    // Post: Queue is initialized to empty.

    LinkedQueueType(const LinkedQueueType<ItemType>& other);
    // Post: Queue is an independent copy of other.

    ~LinkedQueueType();
    // Post: All dynamically allocated memory is released.

    LinkedQueueType<ItemType>& operator=(
        const LinkedQueueType<ItemType>& other);
    // Post: Queue becomes an independent copy of other.

    void MakeEmpty();
    // Post: Queue contains no items.

    bool IsEmpty() const;
    // Post: Returns true if the queue is empty.

    bool IsFull() const;
    // Post: Returns true if another node cannot be allocated.

    void Enqueue(ItemType newItem);
    // Pre: Queue is not full.
    // Post: newItem is added to the rear of the queue.

    void Dequeue(ItemType& item);
    // Pre: Queue is not empty.
    // Post: Front item is removed and returned in item.

    void Print() const;
    // Post: Queue is printed from front to rear.

    LinkedQueueTypeIterator<ItemType> begin();
    // Post: Returns an iterator at logical position 0.

    LinkedQueueTypeIterator<ItemType> end();
    // Post: Returns an iterator at logical position length.

private:
    NodeType<ItemType>* rear;
    int length;
};


// Constructor
template <class ItemType>
LinkedQueueType<ItemType>::LinkedQueueType()
{
    rear = nullptr;
    length = 0;
}


// Copy constructor
template <class ItemType>
LinkedQueueType<ItemType>::LinkedQueueType(
    const LinkedQueueType<ItemType>& other)
{
    rear = nullptr;
    length = 0;

    if (other.rear != nullptr)
    {
        NodeType<ItemType>* current = other.rear->next;

        do
        {
            Enqueue(current->info);
            current = current->next;
        }
        while (current != other.rear->next);
    }
}


// Destructor
template <class ItemType>
LinkedQueueType<ItemType>::~LinkedQueueType()
{
    MakeEmpty();
}


// Assignment operator
template <class ItemType>
LinkedQueueType<ItemType>&
LinkedQueueType<ItemType>::operator=(
    const LinkedQueueType<ItemType>& other)
{
    if (this != &other)
    {
        MakeEmpty();

        if (other.rear != nullptr)
        {
            NodeType<ItemType>* current = other.rear->next;

            do
            {
                Enqueue(current->info);
                current = current->next;
            }
            while (current != other.rear->next);
        }
    }

    return *this;
}


// MakeEmpty
template <class ItemType>
void LinkedQueueType<ItemType>::MakeEmpty()
{
    if (rear != nullptr)
    {
        NodeType<ItemType>* current = rear->next;

        // Break the circular link.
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


// IsEmpty
template <class ItemType>
bool LinkedQueueType<ItemType>::IsEmpty() const
{
    return rear == nullptr;
}


// IsFull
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


// Enqueue
template <class ItemType>
void LinkedQueueType<ItemType>::Enqueue(ItemType newItem)
{
    if (IsFull())
        throw FullQueue();

    NodeType<ItemType>* newNode = new NodeType<ItemType>;
    newNode->info = newItem;

    if (rear == nullptr)
    {
        newNode->next = newNode;
        rear = newNode;
    }
    else
    {
        newNode->next = rear->next;
        rear->next = newNode;
        rear = newNode;
    }

    length++;
}


// Dequeue
template <class ItemType>
void LinkedQueueType<ItemType>::Dequeue(ItemType& item)
{
    if (IsEmpty())
        throw EmptyQueue();

    NodeType<ItemType>* front = rear->next;
    item = front->info;

    if (front == rear)
    {
        delete front;
        rear = nullptr;
    }
    else
    {
        rear->next = front->next;
        delete front;
    }

    length--;
}


// Print
template <class ItemType>
void LinkedQueueType<ItemType>::Print() const
{
    cout << "Print():" << endl;

    if (rear == nullptr)
    {
        cout << "Front::Rear" << endl;
        return;
    }

    cout << "Front:";

    NodeType<ItemType>* current = rear->next;

    do
    {
        cout << current->info;

        if (current != rear)
            cout << " ";

        current = current->next;
    }
    while (current != rear->next);

    cout << ":Rear" << endl;
}


// begin
template <class ItemType>
LinkedQueueTypeIterator<ItemType>
LinkedQueueType<ItemType>::begin()
{
    if (rear == nullptr)
        return LinkedQueueTypeIterator<ItemType>(nullptr, 0);

    return LinkedQueueTypeIterator<ItemType>(rear->next, 0);
}


// end
template <class ItemType>
LinkedQueueTypeIterator<ItemType>
LinkedQueueType<ItemType>::end()
{
    if (rear == nullptr)
        return LinkedQueueTypeIterator<ItemType>(nullptr, 0);

    return LinkedQueueTypeIterator<ItemType>(rear->next, length);
}

#endif