#ifndef STACK_H
#define STACK_H
#include <iostream>
#include <new>
#include <cmath>
#include <stdexcept>

class FullStack{};
class EmptyStack{};


template <class ItemType>
struct NodeType
{
  ItemType info;
  NodeType<ItemType>* next;
};

template <class ItemType>
class StackTypeLinked{
	public:
		StackTypeLinked();
		~StackTypeLinked();
		//Copy Constructor
		StackTypeLinked(const StackTypeLinked& rhs);
		//operator=
		StackTypeLinked& operator=(const StackTypeLinked& rhs);
		void Push(ItemType);
		void Pop();
		ItemType Top();
		bool IsEmpty() const;
		bool IsFull() const;
		void Print();

        // Function: Recursively returns the sum of the integer items.
        // Pre: The stack stores integer values.
        // Post: The sum is returned and the stack is unchanged.
        int StackSum();

        // Function: Raises each value to the original value below it.
        //           The bottom uses the original top as its exponent.
        // Pre: The stack contains at least two integer items.
        // Post: Each item is updated. Throws invalid_argument if too small.
        void PowerStack();
	private:
		NodeType<ItemType>* topPtr;
};
// Recursive invariant: At each level, the stack holds the original items
// below the values saved by earlier calls. Before a call returns, it restores
// the same item it removed, so the stack is unchanged at every completed level.
template <class ItemType>
int StackTypeLinked<ItemType>::StackSum()
{
    if (IsEmpty())
        return 0;

    ItemType saved = Top();
    Pop();
    int sumBelow = StackSum();
    Push(saved);

    return static_cast<int>(saved) + sumBelow;
}

template <class ItemType>
void StackTypeLinked<ItemType>::PowerStack()
{
    if (IsEmpty() || topPtr->next == nullptr)
        throw std::invalid_argument("PowerStack requires at least two items.");

    ItemType originalTop = topPtr->info;
    NodeType<ItemType>* current = topPtr;

    // Move from top to bottom. The next value has not been changed yet.
    while (current->next != nullptr)
    {
        current->info = static_cast<ItemType>(
            std::pow(current->info, current->next->info));
        current = current->next;
    }

    // The bottom wraps around and uses the original top item.
    current->info = static_cast<ItemType>(
        std::pow(current->info, originalTop));
}

// Assignment operator: make a copy, then replace the old nodes safely.
template <class ItemType>
StackTypeLinked<ItemType>& StackTypeLinked<ItemType>::operator=(
    const StackTypeLinked<ItemType>& rhs)
{
    if (this != &rhs)
    {
        StackTypeLinked<ItemType> copy(rhs);
        NodeType<ItemType>* oldTop = topPtr;
        topPtr = copy.topPtr;
        copy.topPtr = oldTop;
        // The local copy now owns the old nodes and deletes them on exit.
    }
    return *this;
}

// Copy constructor: deep-copy nodes in their original top-to-bottom order.
template <class ItemType>
StackTypeLinked<ItemType>::StackTypeLinked(const StackTypeLinked<ItemType>& rhs)
    : topPtr(nullptr)
{
    NodeType<ItemType>** destination = &topPtr;
    NodeType<ItemType>* source = rhs.topPtr;

    while (source != nullptr)
    {
        *destination = new NodeType<ItemType>{source->info, nullptr};
        destination = &((*destination)->next);
        source = source->next;
    }
}

template <class ItemType>
void PrintRec(NodeType<ItemType>* top){
	//Base Case
	if(top == nullptr)
		return;
	//Recursive Case
	else{
		std::cout << top->info << std::endl;
		PrintRec(top->next);
	}
}

//A recursive print function for the linked stack.
//O(n) where n is the size of the stack.
template <class ItemType>
void StackTypeLinked<ItemType>::Print(){
	std::cout << "Top:\n";
	PrintRec(topPtr);
	std::cout << ":Bottom\n";
}

// Adds newItem to the top of the stack.
// Stack is bounded by size of memory.
// Pre:  Stack has been initialized.
// Post: If stack is full, FullStack exception is thrown;
//       else newItem is at the top of the stack.
template <class ItemType>
void StackTypeLinked<ItemType>::Push(ItemType newItem)
{
  if (IsFull())
    throw FullStack();
  else
  {
    NodeType<ItemType>* location;
    location = new NodeType<ItemType>;
    location->info = newItem;
    location->next = topPtr;
    topPtr = location;
  }
}

template <class ItemType>
void StackTypeLinked<ItemType>::Pop()
// Removes top item from Stack and returns it in item.
// Pre:  Stack has been initialized.
// Post: If stack is empty, EmptyStack exception is thrown;
//       else top element has been removed.
{
  if (IsEmpty())
    throw EmptyStack();
  else
  {
    NodeType<ItemType>* tempPtr;
    tempPtr = topPtr;
    topPtr = topPtr->next;
    delete tempPtr;
  }
}

template <class ItemType>
ItemType StackTypeLinked<ItemType>::Top()
// Returns a copy of the top item in the stack.
// Pre:  Stack has been initialized.
// Post: If stack is empty, EmptyStack exception is thrown;
//       else a copy of the top element is returned.
{
  if (IsEmpty())
    throw EmptyStack();
  else
    return topPtr->info;
}

template <class ItemType>
StackTypeLinked<ItemType>::StackTypeLinked()	// Class constructor.
{
  topPtr = nullptr;
}

template <class ItemType>
bool StackTypeLinked<ItemType>::IsFull() const
// Returns true if there is no room for another ItemType
//  on the free store; false otherwise.
{
    NodeType<ItemType>* location;
  try
  {
    location = new NodeType<ItemType>;
    delete location;
    return false;
  }
  catch(const std::bad_alloc&)
  {
    return true;
  }
}

template <class ItemType>
StackTypeLinked<ItemType>::~StackTypeLinked()
// Post: stack is empty; all items have been deallocated.
{
  NodeType<ItemType>* tempPtr;

  while (topPtr != nullptr)
  {
    tempPtr = topPtr;
    topPtr = topPtr->next;
    delete tempPtr;
  }
}

template <class ItemType>
bool StackTypeLinked<ItemType>::IsEmpty() const
{
  return (topPtr == nullptr);
}

#endif
