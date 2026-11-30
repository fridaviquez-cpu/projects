#include "unsorted.h"

#include <iostream>

using namespace std;

UnsortedType::UnsortedType()
{
    length = 0;
    currentPos = -1;
}

void UnsortedType::MakeEmpty()
{
    length = 0;
    currentPos = -1;
}

bool UnsortedType::IsFull() const
{
    return length == MAX_ITEMS;
}

int UnsortedType::GetLength() const
{
    return length;
}

void UnsortedType::PutItem(ItemType item)
{
    info[length] = item;
    length++;
}

// Invariant: All elements before index have already been examined,
// and none of them are equal to the item being deleted.
void UnsortedType::DeleteItem(ItemType item)
{
    int index = 0;

    while (index < length)
    {
        if (info[index] == item)
        {
            for (int shift = index; shift < length - 1; shift++)
            {
                info[shift] = info[shift + 1];
            }

            length--;
        }
        else
        {
            index++;
        }
    }

    currentPos = -1;
}

void UnsortedType::ShiftRight()
{
    if (length <= 1)
    {
        return;
    }

    ItemType lastItem = info[length - 1];

    for (int index = length - 1; index > 0; index--)
    {
        info[index] = info[index - 1];
    }

    info[0] = lastItem;

    currentPos = -1;
}

void UnsortedType::ResetList()
{
    currentPos = -1;
}

ItemType UnsortedType::GetNextItem()
{
    currentPos++;
    return info[currentPos];
}

void UnsortedType::Print()
{
    if (length == 0)
    {
        cout << "Empty." << endl;
        return;
    }

    for (int index = 0; index < length; index++)
    {
        cout << info[index] << " ";
    }

    cout << endl;
}