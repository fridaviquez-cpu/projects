
#ifndef QUETYPE_H
#define QUETYPE_H

#include <new>

class FullQueue {};
class EmptyQueue {};

template <class ItemType>
struct NodeType
{
    ItemType info;
    NodeType* next;
};

template <class ItemType>
class QueType
{
public:
    QueType();
    QueType(int max);
    ~QueType();

    QueType(const QueType<ItemType>& other);

    void MakeEmpty();
    bool IsEmpty() const;
    bool IsFull() const;

    void Enqueue(ItemType item);
    void Dequeue(ItemType& item);

private:
    NodeType<ItemType>* front;
    NodeType<ItemType>* rear;
};

// Constructor
template <class ItemType>
QueType<ItemType>::QueType()
{
    front = nullptr;
    rear = nullptr;
}

template <class ItemType>
QueType<ItemType>::QueType(int max) : QueType()
{
    (void)max;
}

// Destructor
template <class ItemType>
QueType<ItemType>::~QueType()
{
    MakeEmpty();
}

// Copy constructor
template <class ItemType>
QueType<ItemType>::QueType(const QueType<ItemType>& other) : QueType()
{
    NodeType<ItemType>* current = other.front;

    while (current != nullptr)
    {
        Enqueue(current->info);
        current = current->next;
    }
}

// Empty the queue
template <class ItemType>
void QueType<ItemType>::MakeEmpty()
{
    while (front != nullptr)
    {
        NodeType<ItemType>* temp = front;
        front = front->next;
        delete temp;
    }

    rear = nullptr;
}

// Check if empty
template <class ItemType>
bool QueType<ItemType>::IsEmpty() const
{
    return front == nullptr;
}

// Check if full
template <class ItemType>
bool QueType<ItemType>::IsFull() const
{
    try
    {
        NodeType<ItemType>* temp = new NodeType<ItemType>;
        delete temp;
        return false;
    }
    catch (const std::bad_alloc&)
    {
        return true;
    }
}

// Add item to queue
template <class ItemType>
void QueType<ItemType>::Enqueue(ItemType item)
{
    if (IsFull())
        throw FullQueue();

    NodeType<ItemType>* newNode = new NodeType<ItemType>;

    newNode->info = item;
    newNode->next = nullptr;

    if (rear == nullptr)
        front = newNode;
    else
        rear->next = newNode;

    rear = newNode;
}

// Remove item from queue
template <class ItemType>
void QueType<ItemType>::Dequeue(ItemType& item)
{
    if (IsEmpty())
        throw EmptyQueue();

    NodeType<ItemType>* temp = front;

    item = front->info;
    front = front->next;

    if (front == nullptr)
        rear = nullptr;

    delete temp;
}

#endif
