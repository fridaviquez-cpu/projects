#ifndef STACK_H
#define STACK_H

#include <iostream>
#include <new>

class FullStack {};
class EmptyStack {};


template <class ItemType>
struct NodeType
{
  ItemType info;
  NodeType<ItemType>* next;
};


template <class ItemType>
class StackTypeLinked
{
public:
  StackTypeLinked();
  // Function: Default constructor.
  // Pre: None.
  // Post: Stack is initialized and empty.

  ~StackTypeLinked();
  // Function: Destructor.
  // Post: Stack is empty and all nodes have been deallocated.

  StackTypeLinked(const StackTypeLinked& rhs);
  // Function: Copy constructor.
  // Pre: rhs has been initialized.
  // Post: A deep copy of rhs has been created.

  StackTypeLinked& operator=(const StackTypeLinked& rhs);
  // Function: Assignment operator.
  // Pre: rhs has been initialized.
  // Post: This stack is a deep copy of rhs.

  void Push(ItemType newItem);
  // Function: Adds newItem to the top of the stack.
  // Pre: Stack has been initialized.
  // Post: If stack is full, FullStack exception is thrown;
  //       otherwise newItem is at the top of the stack.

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

  bool IsEmpty() const;
  // Function: Determines whether the stack is empty.
  // Pre: Stack has been initialized.
  // Post: Returns true if empty and false otherwise.

  bool IsFull() const;
  // Function: Determines whether another node can be allocated.
  // Pre: Stack has been initialized.
  // Post: Returns true if memory is unavailable and false otherwise.

  void Print();
  // Function: Prints all stack items from top to bottom.
  // Pre: Stack has been initialized.
  // Post: Stack is unchanged.

  template <class T>
  friend bool Identical(const StackTypeLinked<T>& stack1,
                        const StackTypeLinked<T>& stack2);

private:
  NodeType<ItemType>* topPtr;
};


// Assignment operator
template <class ItemType>
StackTypeLinked<ItemType>&
StackTypeLinked<ItemType>::operator=(const StackTypeLinked<ItemType>& rhs)
{
  if (this == &rhs)
  {
    return *this;
  }

  // Delete the current stack contents.
  while (topPtr != nullptr)
  {
    NodeType<ItemType>* tempPtr = topPtr;
    topPtr = topPtr->next;
    delete tempPtr;
  }

  NodeType<ItemType>* location = rhs.topPtr;
  int length = 0;

  while (location != nullptr)
  {
    length++;
    location = location->next;
  }

  ItemType* items = new ItemType[length];

  location = rhs.topPtr;
  int index = 0;

  while (location != nullptr)
  {
    items[index] = location->info;
    location = location->next;
    index++;
  }

  for (int i = length - 1; i >= 0; i--)
  {
    Push(items[i]);
  }

  delete [] items;

  return *this;
}


// Copy constructor
template <class ItemType>
StackTypeLinked<ItemType>::StackTypeLinked(
    const StackTypeLinked<ItemType>& rhs)
{
  topPtr = nullptr;

  NodeType<ItemType>* location = rhs.topPtr;
  int length = 0;

  while (location != nullptr)
  {
    length++;
    location = location->next;
  }

  ItemType* items = new ItemType[length];

  location = rhs.topPtr;
  int index = 0;

  while (location != nullptr)
  {
    items[index] = location->info;
    location = location->next;
    index++;
  }

  for (int i = length - 1; i >= 0; i--)
  {
    Push(items[i]);
  }

  delete [] items;
}


// Recursive helper used by Print.
template <class ItemType>
void PrintRec(NodeType<ItemType>* top)
{
  if (top == nullptr)
  {
    return;
  }

  std::cout << top->info << std::endl;
  PrintRec(top->next);
}


// Function: Prints the linked stack.
// Pre: Stack has been initialized.
// Post: Stack is unchanged.
template <class ItemType>
void StackTypeLinked<ItemType>::Print()
{
  std::cout << "Top:" << std::endl;
  PrintRec(topPtr);
  std::cout << ":Bottom" << std::endl;
}


// Function: Adds newItem to the top of the stack.
// Pre: Stack has been initialized.
// Post: If stack is full, FullStack exception is thrown;
//       otherwise newItem is at the top of the stack.
template <class ItemType>
void StackTypeLinked<ItemType>::Push(ItemType newItem)
{
  if (IsFull())
  {
    throw FullStack();
  }

  NodeType<ItemType>* location = new NodeType<ItemType>;
  location->info = newItem;
  location->next = topPtr;
  topPtr = location;
}


// Function: Removes the top item from the stack.
// Pre: Stack has been initialized.
// Post: If stack is empty, EmptyStack exception is thrown;
//       otherwise the top item has been removed.
template <class ItemType>
void StackTypeLinked<ItemType>::Pop()
{
  if (IsEmpty())
  {
    throw EmptyStack();
  }

  NodeType<ItemType>* tempPtr = topPtr;
  topPtr = topPtr->next;
  delete tempPtr;
}


// Function: Returns a copy of the top item.
// Pre: Stack has been initialized.
// Post: If stack is empty, EmptyStack exception is thrown;
//       otherwise a copy of the top item is returned.
template <class ItemType>
ItemType StackTypeLinked<ItemType>::Top()
{
  if (IsEmpty())
  {
    throw EmptyStack();
  }

  return topPtr->info;
}


// Default constructor
template <class ItemType>
StackTypeLinked<ItemType>::StackTypeLinked()
{
  topPtr = nullptr;
}


// Function: Determines if the stack is full.
// Pre: Stack has been initialized.
// Post: Returns true if memory cannot be allocated,
//       otherwise returns false.
template <class ItemType>
bool StackTypeLinked<ItemType>::IsFull() const
{
  NodeType<ItemType>* location;

  try
  {
    location = new NodeType<ItemType>;
    delete location;
    return false;
  }
  catch (const std::bad_alloc&)
  {
    return true;
  }
}


// Destructor
template <class ItemType>
StackTypeLinked<ItemType>::~StackTypeLinked()
{
  NodeType<ItemType>* tempPtr;

  while (topPtr != nullptr)
  {
    tempPtr = topPtr;
    topPtr = topPtr->next;
    delete tempPtr;
  }
}


// Function: Determines whether the stack is empty.
// Pre: Stack has been initialized.
// Post: Returns true if empty and false otherwise.
template <class ItemType>
bool StackTypeLinked<ItemType>::IsEmpty() const
{
  return topPtr == nullptr;
}

#endif