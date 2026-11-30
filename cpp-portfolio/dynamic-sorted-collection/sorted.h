#ifndef SORTED
#define SORTED

#include "ItemType.h"
#include <iostream>

using namespace std;


// Invariant:
// info points to a dynamically allocated array with capacity MAX_ITEMS.
// length is always between 0 and MAX_ITEMS.
// Every valid list item is stored in info[0] through info[length - 1].


class SortedType
{
public:
    SortedType();
    // Post: An empty SortedType with capacity 5 has been created.

    ~SortedType();
    // Post: The dynamically allocated array has been released.

    void operator++();
    // Pre: The list has been initialized.
    // Post: The capacity of the array has doubled.

    void operator++(int);
    // Pre: The list has been initialized.
    // Post: The capacity of the array has doubled.

    SortedType(const SortedType& rhs);
    // Post: A deep copy of rhs has been created.

    SortedType& operator=(const SortedType& rhs);
    // Post: This object contains a deep copy of rhs.

    int operator*(const SortedType& op);
    // Pre: Both lists have been initialized.
    // Post: Returns the dot product if lengths match.

    friend ostream& operator<<(ostream& out, const SortedType& list);

    void MakeEmpty();
    // Post: length becomes 0.

    bool IsFull() const;
    // Post: Returns true if length equals capacity.

    int GetLength() const;
    // Post: Returns the number of stored items.

    int GetMaxLength() const;
    // Post: Returns the current allocated capacity.

    int Capacity() const;
    // Post: Returns the current allocated capacity.
    // Creative Final Feature.

    int GetReallocationCount() const;
    // Post: Returns the number of times the array has grown.
    // Creative Final Feature.

    int GetCopyCount() const;
    // Post: Returns the total number of item copies caused by growth.
    // Creative Final Feature.

    ItemType GetItem(ItemType item, bool& found);
    // Pre: List and item have been initialized.
    // Post: If item exists, found is true and the matching item is returned.

    void PutItem(ItemType item);
    // Pre: List and item have been initialized.
    // Post: item is inserted and the list remains sorted.
    //       Capacity doubles automatically if the array is full.

    void DeleteItem(ItemType item);
    // Pre: List and item have been initialized.
    // Post: If item is found, it is removed and the list remains sorted.

    void ResetList();
    // Post: currentPos is reset to before the first item.

    ItemType GetNextItem();
    // Pre: Another item exists in the list.
    // Post: Returns the next item.

private:
    int length;
    ItemType* info;
    int currentPos;
    int MAX_ITEMS;

    // Creative Final Feature
    int reallocationCount;
    int copyCount;
};


// Constructor
SortedType::SortedType()
{
    MAX_ITEMS = 5;
    info = new ItemType[MAX_ITEMS];

    length = 0;
    currentPos = -1;

    reallocationCount = 0;
    copyCount = 0;
}


// Destructor
SortedType::~SortedType()
{
    delete[] info;
}


// Copy constructor
SortedType::SortedType(const SortedType& rhs)
{
    MAX_ITEMS = rhs.MAX_ITEMS;
    length = rhs.length;
    currentPos = rhs.currentPos;

    reallocationCount = rhs.reallocationCount;
    copyCount = rhs.copyCount;

    info = new ItemType[MAX_ITEMS];

    for (int i = 0; i < length; i++)
    {
        info[i] = rhs.info[i];
    }
}


// Assignment operator
SortedType& SortedType::operator=(const SortedType& rhs)
{
    if (this != &rhs)
    {
        delete[] info;

        MAX_ITEMS = rhs.MAX_ITEMS;
        length = rhs.length;
        currentPos = rhs.currentPos;

        reallocationCount = rhs.reallocationCount;
        copyCount = rhs.copyCount;

        info = new ItemType[MAX_ITEMS];

        for (int i = 0; i < length; i++)
        {
            info[i] = rhs.info[i];
        }
    }

    return *this;
}


// Pre-increment growth
void SortedType::operator++()
{
    int newCapacity = MAX_ITEMS * 2;

    ItemType* infoCopy = new ItemType[newCapacity];

    for (int i = 0; i < length; i++)
    {
        infoCopy[i] = info[i];
        copyCount++;
    }

    delete[] info;

    info = infoCopy;
    MAX_ITEMS = newCapacity;

    reallocationCount++;
}


// Post-increment growth
void SortedType::operator++(int)
{
    int newCapacity = MAX_ITEMS * 2;

    ItemType* infoCopy = new ItemType[newCapacity];

    for (int i = 0; i < length; i++)
    {
        infoCopy[i] = info[i];
        copyCount++;
    }

    delete[] info;

    info = infoCopy;
    MAX_ITEMS = newCapacity;

    reallocationCount++;
}


// Dot product
int SortedType::operator*(const SortedType& op)
{
    if (length != op.length)
    {
        cout << "Array lengths are not the same." << endl;
        return 0;
    }

    int product = 0;

    for (int i = 0; i < length; i++)
    {
        product += info[i].GetValue() * op.info[i].GetValue();
    }

    return product;
}


// Output operator
ostream& operator<<(ostream& out, const SortedType& list)
{
    if (list.length == 0)
    {
        out << "Empty list.";
    }
    else
    {
        for (int i = 0; i < list.length; i++)
        {
            list.info[i].Print(out);
            out << " ";
        }
    }

    return out;
}


// Make list empty
void SortedType::MakeEmpty()
{
    length = 0;
    currentPos = -1;
}


// Check if full
bool SortedType::IsFull() const
{
    return length == MAX_ITEMS;
}


// Get current length
int SortedType::GetLength() const
{
    return length;
}


// Get current capacity
int SortedType::GetMaxLength() const
{
    return MAX_ITEMS;
}


// Creative Final Feature
int SortedType::Capacity() const
{
    return MAX_ITEMS;
}


// Creative Final Feature
int SortedType::GetReallocationCount() const
{
    return reallocationCount;
}


// Creative Final Feature
int SortedType::GetCopyCount() const
{
    return copyCount;
}


// Binary search
ItemType SortedType::GetItem(ItemType item, bool& found)
{
    int first = 0;
    int last = length - 1;

    found = false;

    while (first <= last && !found)
    {
        int midPoint = (first + last) / 2;

        switch (item.ComparedTo(info[midPoint]))
        {
            case LESS:
                last = midPoint - 1;
                break;

            case GREATER:
                first = midPoint + 1;
                break;

            case EQUAL:
                found = true;
                item = info[midPoint];
                break;
        }
    }

    return item;
}


// Insert item in sorted position
void SortedType::PutItem(ItemType item)
{
    if (IsFull())
    {
        cout << "Growth event: "
             << MAX_ITEMS
             << " -> "
             << MAX_ITEMS * 2
             << endl;

        ++(*this);
    }

    int location = 0;
    bool moreToSearch = (location < length);

    while (moreToSearch)
    {
        switch (item.ComparedTo(info[location]))
        {
            case LESS:
                moreToSearch = false;
                break;

            case GREATER:
            case EQUAL:
                location++;
                moreToSearch = (location < length);
                break;
        }
    }

    for (int index = length; index > location; index--)
    {
        info[index] = info[index - 1];
    }

    info[location] = item;
    length++;
}


// Delete item
void SortedType::DeleteItem(ItemType item)
{
    int first = 0;
    int last = length - 1;
    int location = -1;

    while (first <= last && location == -1)
    {
        int midPoint = (first + last) / 2;

        switch (item.ComparedTo(info[midPoint]))
        {
            case LESS:
                last = midPoint - 1;
                break;

            case GREATER:
                first = midPoint + 1;
                break;

            case EQUAL:
                location = midPoint;
                break;
        }
    }

    if (location != -1)
    {
        for (int index = location; index < length - 1; index++)
        {
            info[index] = info[index + 1];
        }

        length--;
    }
}


// Reset traversal
void SortedType::ResetList()
{
    currentPos = -1;
}


// Get next item
ItemType SortedType::GetNextItem()
{
    currentPos++;
    return info[currentPos];
}

#endif