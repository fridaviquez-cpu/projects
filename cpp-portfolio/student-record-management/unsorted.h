#ifndef UNSORTED_H
#define UNSORTED_H

struct NodeType;

#include "StudentType.h"

class UnsortedType
{
public:
    UnsortedType();
    // Post: An empty list has been created.

    UnsortedType(const UnsortedType& other);
    // Post: A separate copy of other has been created.

    ~UnsortedType();
    // Post: All dynamically allocated nodes have been released.

    UnsortedType& operator=(const UnsortedType& other);
    // Post: This list contains a separate copy of other.

    void MakeEmpty();
    // Post: The list is empty.

    bool IsFull() const;
    // Pre: The list has been initialized.
    // Post: Returns true if another node cannot be allocated.

    int GetLength() const;
    // Pre: The list has been initialized.
    // Post: Returns the number of items in the list.

    ItemType GetItem(ItemType& item, bool& found);
    // Pre: The key member of item has been initialized.
    // Post: If a matching item exists, found is true and the
    // matching item is returned. Otherwise, found is false.

    void PutItem(ItemType item);
    // Pre: The list has been initialized and is not full.
    // Post: item has been added to the list.

    void DeleteItem(ItemType item);
    // Pre: One item in the list matches item.
    // Post: The matching item has been removed.

    void ResetList();
    // Post: The current iteration position is reset.

    ItemType GetNextItem();
    // Pre: The current position is defined and is not at the end.
    // Post: The next item is returned.

    void Print();
    // Pre: The list has been initialized.
    // Post: Every item is printed once.
    // An empty list prints "Empty."

    void SplitLists(
        UnsortedType list,
        ItemType item,
        UnsortedType& list1,
        UnsortedType& list2
    );
    // Pre: list has been initialized and is not empty.
    // Post: list1 contains items less than or equal to item.
    // list2 contains items greater than item.

private:
    NodeType* listData;
    int length;
    NodeType* currentPos;
};

#endif