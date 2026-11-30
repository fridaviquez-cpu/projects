#ifndef LINKEDQUEUETYPEITERATOR_H
#define LINKEDQUEUETYPEITERATOR_H

template <class ItemType>
struct NodeType
{
    ItemType info;
    NodeType<ItemType>* next;
};

template <class ItemType>
class LinkedQueueTypeIterator
{
public:
    LinkedQueueTypeIterator(NodeType<ItemType>* start, int loc);
    // Pre: start is nullptr or points to a valid queue node.
    // Post: Iterator is initialized at start with logical position loc.

    ItemType& operator*();
    // Pre: Iterator points to a valid queue element.
    // Post: Returns a reference to the current item.

    LinkedQueueTypeIterator<ItemType>& operator++();
    // Pre: Iterator is at a valid traversal position.
    // Post: Iterator advances one node and location increases by one.

    bool operator!=(const LinkedQueueTypeIterator<ItemType>& it) const;
    // Post: Returns true if the iterators are at different positions.

    // Creative Final Feature: post-increment
    LinkedQueueTypeIterator<ItemType> operator++(int);
    // Pre: Iterator is at a valid traversal position.
    // Post: Advances the iterator but returns its previous position.

private:
    NodeType<ItemType>* item;
    int location;
};


// Constructor
template <class ItemType>
LinkedQueueTypeIterator<ItemType>::LinkedQueueTypeIterator(
    NodeType<ItemType>* start, int loc)
{
    item = start;
    location = loc;
}


// Dereference operator
template <class ItemType>
ItemType& LinkedQueueTypeIterator<ItemType>::operator*()
{
    return item->info;
}


// Pre-increment operator
template <class ItemType>
LinkedQueueTypeIterator<ItemType>&
LinkedQueueTypeIterator<ItemType>::operator++()
{
    if (item != nullptr)
    {
        item = item->next;
        location++;
    }

    return *this;
}


// Inequality operator
template <class ItemType>
bool LinkedQueueTypeIterator<ItemType>::operator!=(
    const LinkedQueueTypeIterator<ItemType>& it) const
{
    return item != it.item || location != it.location;
}


// Creative Final Feature: Post-increment
template <class ItemType>
LinkedQueueTypeIterator<ItemType>
LinkedQueueTypeIterator<ItemType>::operator++(int)
{
    LinkedQueueTypeIterator<ItemType> oldIterator = *this;

    ++(*this);

    return oldIterator;
}

#endif