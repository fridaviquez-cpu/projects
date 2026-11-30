
/*
Lab 11 - TreeType Ancestors
Creative Final Feature: Path

1. What does your feature do?

My Path function returns the path from the root to
an item. It includes the item itself.
For T, it returns J P U S T.

2. What concept from your AI Learning Query did it use?

I learned that the search path is also the
ancestor path. Adding nodes while going down
gives root-first order. I used one recursive
helper for both functions.

3. What did you try that did not work?

My first compile failed because QueType.h was
incomplete. The compiler said the conditional
directive was not closed. I replaced it with
the complete header and tried again.

4. What would you do next if you had another week?

I would add a Depth function to count how many
levels away from the root an item is.
*/

#include <iostream>
#include <string>
#include "TreeType.h"

using namespace std;

int main()
{
    TreeType<string> tree;

    // Add the nodes
    tree.PutItem("J");
    tree.PutItem("D");
    tree.PutItem("A");
    tree.PutItem("B");
    tree.PutItem("G");
    tree.PutItem("E");
    tree.PutItem("H");
    tree.PutItem("F");
    tree.PutItem("P");
    tree.PutItem("K");
    tree.PutItem("L");
    tree.PutItem("U");
    tree.PutItem("S");
    tree.PutItem("T");
    tree.PutItem("W");
    tree.PutItem("X");
    tree.PutItem("Y");

    // Test Ancestors
    cout << "Ancestors(T): "
         << tree.Ancestors("T") << endl;

    // Test my Path feature
    cout << "Path(T): "
         << tree.Path("T") << endl;

    // Test root
    cout << "Ancestors(J): ["
         << tree.Ancestors("J") << "]" << endl;

    // Test missing item
    cout << "Ancestors(Z): ["
         << tree.Ancestors("Z") << "]" << endl;

    cout << "Path(Z): ["
         << tree.Path("Z") << "]" << endl;

    cout << "Path(J): ["
         << tree.Path("J") << "]" << endl;

    return 0;
}
