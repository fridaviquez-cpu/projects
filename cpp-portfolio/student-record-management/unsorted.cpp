#include "unsorted.h"

#include <iostream>
#include <new>

using namespace std;

struct NodeType
{
    ItemType info;
    NodeType* next;
};

UnsortedType::UnsortedType()
{
    length = 0;
    listData = nullptr;
    currentPos = nullptr;
}

UnsortedType::UnsortedType(const UnsortedType& other)
{
    length = 0;
    listData = nullptr;
    currentPos = nullptr;

    NodeType* source = other.listData;
    NodeType** destination = &listData;

    while (source != nullptr)
    {
        *destination = new NodeType;

        (*destination)->info = source->info;
        (*destination)->next = nullptr;

        destination = &((*destination)->next);
        source = source->next;

        length++;
    }
}

UnsortedType& UnsortedType::operator=(const UnsortedType& other)
{
    if (this != &other)
    {
        MakeEmpty();

        NodeType* source = other.listData;
        NodeType** destination = &listData;

        while (source != nullptr)
        {
            *destination = new NodeType;

            (*destination)->info = source->info;
            (*destination)->next = nullptr;

            destination = &((*destination)->next);
            source = source->next;

            length++;
        }

        currentPos = nullptr;
    }

    return *this;
}

UnsortedType::~UnsortedType()
{
    MakeEmpty();
}

bool UnsortedType::IsFull() const
{
    NodeType* location;

    try
    {
        location = new NodeType;
        delete location;

        return false;
    }
    catch (const bad_alloc&)
    {
        return true;
    }
}

int UnsortedType::GetLength() const
{
    return length;
}

void UnsortedType::MakeEmpty()
{
    NodeType* temporary;

    while (listData != nullptr)
    {
        temporary = listData;
        listData = listData->next;

        delete temporary;
    }

    length = 0;
    currentPos = nullptr;
}

void UnsortedType::PutItem(ItemType item)
{
    NodeType* location = new NodeType;

    location->info = item;
    location->next = listData;

    listData = location;

    length++;
}

ItemType UnsortedType::GetItem(ItemType& item, bool& found)
{
    NodeType* location = listData;

    found = false;

    while (location != nullptr && !found)
    {
        switch (item.ComparedTo(location->info))
        {
            case LESS:
            case GREATER:
                location = location->next;
                break;

            case EQUAL:
                found = true;
                item = location->info;
                break;
        }
    }

    return item;
}

void UnsortedType::DeleteItem(ItemType item)
{
    NodeType* location = listData;
    NodeType* temporary;

    if (item.ComparedTo(listData->info) == EQUAL)
    {
        temporary = listData;
        listData = listData->next;
    }
    else
    {
        while (item.ComparedTo(location->next->info) != EQUAL)
        {
            location = location->next;
        }

        temporary = location->next;
        location->next = location->next->next;
    }

    delete temporary;

    length--;
    currentPos = nullptr;
}

void UnsortedType::ResetList()
{
    currentPos = nullptr;
}

ItemType UnsortedType::GetNextItem()
{
    if (currentPos == nullptr)
    {
        currentPos = listData;
    }
    else
    {
        currentPos = currentPos->next;
    }

    return currentPos->info;
}

void UnsortedType::Print()
{
    NodeType* location = listData;

    if (location == nullptr)
    {
        cout << "Empty." << endl;
        return;
    }

    // Invariant: Before each iteration, location points to the
    // next unprinted node, and every node before location has
    // already been printed exactly once.
    while (location != nullptr)
    {
        location->info.Print();
        location = location->next;
    }
}

void UnsortedType::SplitLists(
    UnsortedType list,
    ItemType item,
    UnsortedType& list1,
    UnsortedType& list2
)
{
    list1.MakeEmpty();
    list2.MakeEmpty();

    NodeType* location = list.listData;

    while (location != nullptr)
    {
        if (location->info.ComparedTo(item) == GREATER)
        {
            list2.PutItem(location->info);
        }
        else
        {
            list1.PutItem(location->info);
        }

        location = location->next;
    }
}