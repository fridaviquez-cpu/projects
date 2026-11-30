#ifndef STACK_TYPE_H
#define STACK_TYPE_H
#include "StackTypeIterator.h"
#include <iostream>
#include <cmath>
#include <stdexcept>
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
class StackType {
public:
  StackType(int max); // max is stack size
  StackType();  // Default size is 500

  // Rest of the prototypes go here.
  bool IsFull() const;
  // Function: Determines whether the stack is full.
  // Pre:  Stack has been initialized.
  // Post: Function value = (stack is full)
  
  bool IsEmpty() const;
  // Function: Determines whether the stack is empty.
  // Pre:  Stack has been initialized.
  // Post: Function value = (stack is empty)
  
  void Push(ItemType item);
  // Function: Adds newItem to the top of the stack.
  // Pre:  Stack has been initialized.
  // Post: If (stack is full), FullStack exception is thrown;
  //     otherwise, newItem is at the top of the stack.
  
  void Pop();
  // Function: Removes top item from the stack.
  // Pre:  Stack has been initialized.
  // Post: If (stack is empty), EmptyStack exception is thrown;
  //     otherwise, top element has been removed from stack.
  
  ItemType Top();
  // Function: Returns a copy of top item on the stack.
  // Pre:  Stack has been initialized.
  // Post: If (stack is empty), EmptyStack exception is thrown;
  //     otherwise, top element has been removed from stack.
  
  ~StackType();
  // Destructor. Reallocate the memory reserved for ItemType* items.
  
  void Print();
  // Print the stack

  // Function: Recursively returns the sum of the integer items.
  // Pre: The stack stores integer values.
  // Post: The sum is returned and the stack is unchanged.
  int StackSum();

  // Function: Raises each value to the original value below it.
  //           The bottom uses the original top as its exponent.
  // Pre: The stack contains at least two integer items.
  // Post: Each item is updated. Throws invalid_argument if too small.
  void PowerStack();

  ItemType& operator[](int);

  StackTypeIterator<ItemType> begin();
  StackTypeIterator<ItemType> end();

private:
  int top;
  int maxStack; // Maximum number of stack items.
  ItemType* items;  // Pointer to dynamically allocated memory.
};

///////////////////////////////////////////////////////////////////////////////
//
// IMPLEMENTATION
//
///////////////////////////////////////////////////////////////////////////////

// Recursive invariant: At each level, the stack holds the original items
// below the values saved by earlier calls. Before a call returns, it restores
// the same item it removed, so the stack is unchanged at every completed level.
template <typename ItemType>
int StackType<ItemType>::StackSum()
{
    if (IsEmpty())
        return 0;

    ItemType saved = Top();
    Pop();
    int sumBelow = StackSum();
    Push(saved);

    return static_cast<int>(saved) + sumBelow;
}

template <typename ItemType>
void StackType<ItemType>::PowerStack()
{
    if (top < 1)
        throw std::invalid_argument("PowerStack requires at least two items.");

    ItemType originalTop = items[top];

    // Update top to bottom so each exponent is still its original value.
    for (int i = top; i > 0; --i)
    {
        items[i] = static_cast<ItemType>(std::pow(items[i], items[i - 1]));
    }

    // The bottom wraps around and uses the original top item.
    items[0] = static_cast<ItemType>(std::pow(items[0], originalTop));
}

// Overload the operator[]
template <typename ItemType>
ItemType& StackType<ItemType>::operator[](int index){
  if(index < 0 || index > top){
    throw OutOfBounds();
  }
  else{
    return items[index];
  }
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
  return (top == -1);
}

template <typename ItemType>
bool StackType<ItemType>::IsFull() const
{
  return (top == maxStack-1);
}

template <typename ItemType>
void StackType<ItemType>::Push(ItemType newItem)
{
  if (IsFull())
    throw FullStack();
  top++;
  items[top] = newItem;
}

template <typename ItemType>
void StackType<ItemType>::Pop()
{
  if( IsEmpty() )
    throw EmptyStack();
  top--;
}

template <typename ItemType>
ItemType StackType<ItemType>::Top()
{
  if (IsEmpty())
    throw EmptyStack();
  return items[top];
}

template <typename ItemType>
StackType<ItemType>::~StackType()
{
  delete [] items;
}

template <typename ItemType>
StackTypeIterator<ItemType> StackType<ItemType>::begin(){
  StackTypeIterator<ItemType> it(0);
  cout << "The stack iterator initializes." << endl;
  return it;
}

template <typename ItemType>
StackTypeIterator<ItemType> StackType<ItemType>::end(){
  StackTypeIterator<ItemType> it(top+1);
  return it;
}

template <typename ItemType>
void StackType<ItemType>::Print()
{
    cout << "Top:" << endl;
    for (int i = top; i >= 0; --i)
        cout << items[i] << endl;
    cout << ":Bottom" << endl;
}

#endif
