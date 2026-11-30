#ifndef STACK_TYPE_H
#define STACK_TYPE_H

#include "StackTypeIterator.h"
#include <iostream>

using namespace std;

// Class specification for templated Stack ADT
// Edit: Templated version

class FullStack {};
// Exception class thrown by Push when stack is full.

class EmptyStack {};
// Exception class thrown by Pop and Top when stack is empty.

class OutOfBounds {};
// Exception class thrown by operator[] when a bad index is attempted.

template <typename ItemType>
class StackType
{
public:
  StackType(int max);
  // Function: Constructor with a specified maximum size.
  // Pre: max is a positive stack size.
  // Post: Stack is initialized and empty.

  StackType();
  // Function: Default constructor.
  // Pre: None.
  // Post: Stack is initialized and empty with size 500.

  bool IsFull() const;
  // Function: Determines whether the stack is full.
  // Pre: Stack has been initialized.
  // Post: Function value = (stack is full).

  bool IsEmpty() const;
  // Function: Determines whether the stack is empty.
  // Pre: Stack has been initialized.
  // Post: Function value = (stack is empty).

  void Push(ItemType item);
  // Function: Adds item to the top of the stack.
  // Pre: Stack has been initialized.
  // Post: If stack is full, FullStack exception is thrown;
  //       otherwise item is at the top of the stack.

  void Pop();
  // Function: Removes the top item from the stack.
  // Pre: Stack has been initialized.
  // Post: If stack is empty, EmptyStack exception is thrown;
  //       otherwise the top item has been removed.

  ItemType Top();
  // Function: Returns a copy of the top item.
  // Pre: Stack has been initialized.
  // Post: If stack is empty, EmptyStack exception is thrown;
  //       otherwise the top item is returned and stack is unchanged.

  ~StackType();
  // Function: Destructor.
  // Post: Dynamically allocated memory has been released.

  void Print();
  // Function: Prints the contents of the stack.
  // Pre: Stack has been initialized.
  // Post: Stack is unchanged.

  ItemType& operator[](int index);
  // Function: Returns a reference to an item at index.
  // Pre: Stack has been initialized.
  // Post: If index is invalid, OutOfBounds exception is thrown.

  StackTypeIterator<ItemType> begin();
  StackTypeIterator<ItemType> end();

  template <typename T>
  friend bool Identical(const StackType<T>& stack1,
                        const StackType<T>& stack2);

private:
  int top;
  int maxStack;
  ItemType* items;
};

///////////////////////////////////////////////////////////////////////////////
//
// IMPLEMENTATION
//
///////////////////////////////////////////////////////////////////////////////

template <typename ItemType>
ItemType& StackType<ItemType>::operator[](int index)
{
  if (index < 0 || index > top)
  {
    throw OutOfBounds();
  }

  return items[index];
}

template <typename ItemType>
StackType<ItemType>::StackType(int max)
{
  maxStack = max;
  top = -1;
  items = new ItemType[maxStack];
}

template <typename ItemType>
StackType<ItemType>::StackType()
{
  maxStack = 500;
  top = -1;
  items = new ItemType[maxStack];
}

template <typename ItemType>
bool StackType<ItemType>::IsEmpty() const
{
  return top == -1;
}

template <typename ItemType>
bool StackType<ItemType>::IsFull() const
{
  return top == maxStack - 1;
}

template <typename ItemType>
void StackType<ItemType>::Push(ItemType newItem)
{
  if (IsFull())
  {
    throw FullStack();
  }

  top++;
  items[top] = newItem;
}

template <typename ItemType>
void StackType<ItemType>::Pop()
{
  if (IsEmpty())
  {
    throw EmptyStack();
  }

  top--;
}

template <typename ItemType>
ItemType StackType<ItemType>::Top()
{
  if (IsEmpty())
  {
    throw EmptyStack();
  }

  return items[top];
}

template <typename ItemType>
StackType<ItemType>::~StackType()
{
  delete [] items;
}

template <typename ItemType>
StackTypeIterator<ItemType> StackType<ItemType>::begin()
{
  StackTypeIterator<ItemType> it(0, items);
  cout << "The stack iterator initializes." << endl;
  return it;
}

template <typename ItemType>
StackTypeIterator<ItemType> StackType<ItemType>::end()
{
  StackTypeIterator<ItemType> it(top + 1, items);
  return it;
}

template <typename ItemType>
void StackType<ItemType>::Print()
{
  cout << "Top:" << endl;

  if (!IsEmpty())
  {
    for (StackTypeIterator<ItemType> it = begin(); it != end(); ++it)
    {
      cout << *it << endl;
    }
  }

  cout << ":Bottom" << endl;
}

#endif