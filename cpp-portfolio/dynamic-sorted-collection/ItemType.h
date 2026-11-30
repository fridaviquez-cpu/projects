#ifndef ITEMTYPE_H
#define ITEMTYPE_H

#include <iostream>
using namespace std;

enum RelationType
{
    LESS,
    GREATER,
    EQUAL
};

class ItemType
{
public:
    ItemType();
    // Post: value is initialized to 0.

    RelationType ComparedTo(ItemType otherItem) const;
    // Pre: Both ItemType objects have been initialized.
    // Post: Returns LESS, GREATER, or EQUAL.

    void Print(ostream& out) const;
    // Pre: out is ready for output.
    // Post: value has been printed.

    void Initialize(int number);
    // Post: value is set to number.

    int GetValue() const;
    // Post: Returns the stored value.

private:
    int value;
};


ItemType::ItemType()
{
    value = 0;
}


RelationType ItemType::ComparedTo(ItemType otherItem) const
{
    if (value < otherItem.value)
    {
        return LESS;
    }
    else if (value > otherItem.value)
    {
        return GREATER;
    }
    else
    {
        return EQUAL;
    }
}


void ItemType::Print(ostream& out) const
{
    out << value;
}


void ItemType::Initialize(int number)
{
    value = number;
}


int ItemType::GetValue() const
{
    return value;
}

#endif