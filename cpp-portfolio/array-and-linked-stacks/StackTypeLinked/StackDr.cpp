#include <iostream>
#include "StackTypeLinked.h"

using namespace std;


// Function: Replaces all occurrences of oldItem with newItem.
// Pre: stack has been initialized.
// Post: Each occurrence of oldItem in stack has been replaced
//       by newItem.
//
// Invariant: During the first loop, every item removed from stack
// is stored in temp, with oldItem replaced by newItem when needed.
// The unprocessed items remain in stack in their original relative
// order. During the second loop, moving every item from temp back
// to stack reverses the temporary order again, restoring the
// stack's original order while preserving all replacements.
template <class ItemType>
void ReplaceItem(StackTypeLinked<ItemType>& stack,
                 ItemType oldItem,
                 ItemType newItem)
{
  StackTypeLinked<ItemType> temp;

  while (!stack.IsEmpty())
  {
    ItemType item = stack.Top();
    stack.Pop();

    if (item == oldItem)
    {
      item = newItem;
    }

    temp.Push(item);
  }

  while (!temp.IsEmpty())
  {
    stack.Push(temp.Top());
    temp.Pop();
  }
}


// Function: Determines if two stacks are identical.
// Pre: stack1 and stack2 have been initialized.
// Post: stack1 and stack2 are unchanged.
//       Returns true if identical and false otherwise.
template <class ItemType>
bool Identical(const StackTypeLinked<ItemType>& stack1,
               const StackTypeLinked<ItemType>& stack2)
{
  NodeType<ItemType>* ptr1 = stack1.topPtr;
  NodeType<ItemType>* ptr2 = stack2.topPtr;

  while (ptr1 != nullptr && ptr2 != nullptr)
  {
    if (ptr1->info != ptr2->info)
    {
      return false;
    }

    ptr1 = ptr1->next;
    ptr2 = ptr2->next;
  }

  return ptr1 == nullptr && ptr2 == nullptr;
}


int main()
{
  try
  {
    StackTypeLinked<int> stack1;

    // Build stack 4 4 5 4 3 4 from bottom to top.
    stack1.Push(4);
    stack1.Push(4);
    stack1.Push(5);
    stack1.Push(4);
    stack1.Push(3);
    stack1.Push(4);

    cout << "Original stack:" << endl;
    stack1.Print();

    ReplaceItem(stack1, 4, 8);

    cout << endl;
    cout << "After replacing 4 with 8:" << endl;
    stack1.Print();


    // Build a second identical stack.
    StackTypeLinked<int> stack2;

    stack2.Push(8);
    stack2.Push(8);
    stack2.Push(5);
    stack2.Push(8);
    stack2.Push(3);
    stack2.Push(8);

    cout << endl;
    cout << "Second stack:" << endl;
    stack2.Print();

    if (Identical(stack1, stack2))
    {
      cout << "The stacks are identical." << endl;
    }
    else
    {
      cout << "The stacks are NOT identical." << endl;
    }


    // Test two empty stacks.
    StackTypeLinked<int> empty1;
    StackTypeLinked<int> empty2;

    cout << endl;
    cout << "Testing two empty stacks:" << endl;

    if (Identical(empty1, empty2))
    {
      cout << "The empty stacks are identical." << endl;
    }
    else
    {
      cout << "The empty stacks are NOT identical." << endl;
    }


    // Test stacks of different lengths.
    stack2.Pop();

    cout << endl;
    cout << "Testing stacks of different lengths:" << endl;

    if (Identical(stack1, stack2))
    {
      cout << "The stacks are identical." << endl;
    }
    else
    {
      cout << "The stacks are NOT identical." << endl;
    }
  }
  catch (const FullStack&)
  {
    cout << "Stack is full!" << endl;
  }
  catch (const EmptyStack&)
  {
    cout << "Stack is empty!" << endl;
  }

  return 0;
}