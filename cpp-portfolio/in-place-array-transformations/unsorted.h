#ifndef UNSORTED_H
#define UNSORTED_H

const int MAX_ITEMS = 50;

enum RelationType
{
    LESS,
    EQUAL,
    GREATER
};

typedef int ItemType;

class UnsortedType
{
public:
    UnsortedType();
    // Post: An empty list has been created.

    void MakeEmpty();
    // Post: The list is empty.

    bool IsFull() const;
    // Pre: The list has been initialized.
    // Post: Returns true if the list is full.

    int GetLength() const;
    // Pre: The list has been initialized.
    // Post: Returns the number of items in the list.

    void PutItem(ItemType item);
    // Pre: The list has been initialized and is not full.
    // Post: item has been added to the list.

    void DeleteItem(ItemType item);
    // Pre: The list has been initialized.
    // Post: All copies of item are removed.
    // If item is not found, the list remains unchanged.

    void ShiftRight();
    // Pre: The list has been initialized.
    // Post: The list is shifted one position to the right.
    // The last item becomes the first item.

    void ResetList();
    // Post: The current position is reset.

    ItemType GetNextItem();
    // Pre: The current position is within the list.
    // Post: The next item is returned.

    void Print();
    // Pre: The list has been initialized.
    // Post: Every item is printed once.
    // An empty list prints "Empty."

private:
    ItemType info[MAX_ITEMS];
    int length;
    int currentPos;
};

#endif