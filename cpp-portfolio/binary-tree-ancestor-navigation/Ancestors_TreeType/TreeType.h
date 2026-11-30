
#ifndef TREETYPE_H
#define TREETYPE_H

#include <string>
#include <sstream>
#include <fstream>
#include <new>
#include "QueType.h"

using namespace std;

enum OrderType {PRE_ORDER, IN_ORDER, POST_ORDER};

template <class ItemType>
struct TreeNode
{
    ItemType info;
    TreeNode* left;
    TreeNode* right;
};

// Count the nodes in the tree
template <class ItemType>
int CountNodes(TreeNode<ItemType>* tree)
{
    if (tree == nullptr)
        return 0;

    return 1 + CountNodes(tree->left) + CountNodes(tree->right);
}

// Search for an item
template <class ItemType>
void Retrieve(TreeNode<ItemType>* tree, ItemType& item, bool& found)
{
    if (tree == nullptr)
        found = false;
    else if (item < tree->info)
        Retrieve(tree->left, item, found);
    else if (item > tree->info)
        Retrieve(tree->right, item, found);
    else
    {
        item = tree->info;
        found = true;
    }
}

// Add an item
template <class ItemType>
void Insert(TreeNode<ItemType>*& tree, ItemType item)
{
    if (tree == nullptr)
    {
        tree = new TreeNode<ItemType>;
        tree->info = item;
        tree->left = nullptr;
        tree->right = nullptr;
    }
    else if (item < tree->info)
        Insert(tree->left, item);
    else
        Insert(tree->right, item);
}

template <class ItemType>
void GetPredecessor(TreeNode<ItemType>* tree, ItemType& item)
{
    while (tree->right != nullptr)
        tree = tree->right;

    item = tree->info;
}

template <class ItemType>
void Delete(TreeNode<ItemType>*& tree, ItemType item);

template <class ItemType>
void DeleteNode(TreeNode<ItemType>*& tree)
{
    TreeNode<ItemType>* temp = tree;

    if (tree->left == nullptr)
    {
        tree = tree->right;
        delete temp;
    }
    else if (tree->right == nullptr)
    {
        tree = tree->left;
        delete temp;
    }
    else
    {
        ItemType predecessor;
        GetPredecessor(tree->left, predecessor);
        tree->info = predecessor;
        Delete(tree->left, predecessor);
    }
}

template <class ItemType>
void Delete(TreeNode<ItemType>*& tree, ItemType item)
{
    if (tree == nullptr)
        return;

    if (item < tree->info)
        Delete(tree->left, item);
    else if (item > tree->info)
        Delete(tree->right, item);
    else
        DeleteNode(tree);
}

// Delete all nodes
template <class ItemType>
void Destroy(TreeNode<ItemType>*& tree)
{
    if (tree != nullptr)
    {
        Destroy(tree->left);
        Destroy(tree->right);
        delete tree;
        tree = nullptr;
    }
}

// Copy the tree
template <class ItemType>
void CopyTree(TreeNode<ItemType>*& copy,
              const TreeNode<ItemType>* original)
{
    if (original == nullptr)
    {
        copy = nullptr;
        return;
    }

    copy = new TreeNode<ItemType>;
    copy->info = original->info;

    CopyTree(copy->left, original->left);
    CopyTree(copy->right, original->right);
}

// Print the tree
template <class ItemType>
void PrintTree(TreeNode<ItemType>* tree, ofstream& outFile)
{
    if (tree != nullptr)
    {
        PrintTree(tree->left, outFile);
        outFile << tree->info;
        PrintTree(tree->right, outFile);
    }
}

// Preorder traversal
template <class ItemType>
void PreOrder(TreeNode<ItemType>* tree, QueType<ItemType>& que)
{
    if (tree != nullptr)
    {
        que.Enqueue(tree->info);
        PreOrder(tree->left, que);
        PreOrder(tree->right, que);
    }
}

// Inorder traversal
template <class ItemType>
void InOrder(TreeNode<ItemType>* tree, QueType<ItemType>& que)
{
    if (tree != nullptr)
    {
        InOrder(tree->left, que);
        que.Enqueue(tree->info);
        InOrder(tree->right, que);
    }
}

// Postorder traversal
template <class ItemType>
void PostOrder(TreeNode<ItemType>* tree, QueType<ItemType>& que)
{
    if (tree != nullptr)
    {
        PostOrder(tree->left, que);
        PostOrder(tree->right, que);
        que.Enqueue(tree->info);
    }
}

template <class ItemType>
class TreeType
{
public:
    TreeType();
    ~TreeType();
    TreeType(const TreeType<ItemType>& other);

    void operator=(const TreeType<ItemType>& other);

    void MakeEmpty();
    bool IsEmpty() const;
    bool IsFull() const;
    int GetLength() const;

    ItemType GetItem(ItemType item, bool& found);

    void PutItem(ItemType item);
    void DeleteItem(ItemType item);

    void ResetTree(OrderType order);
    ItemType GetNextItem(OrderType order, bool& finished);

    void Print(ofstream& outFile) const;

    // Pre: item is a value to find in the tree
    // Post: returns ancestors from root to parent
    // Returns empty if item is missing or is the root
    string Ancestors(ItemType item) const;

    // Creative Final Feature
    // Pre: item is a value to find in the tree
    // Post: returns path including the item
    // Returns empty if item is missing
    string Path(ItemType item) const;

private:
    bool AncestorsNext(TreeNode<ItemType>* node,
                       ItemType item,
                       string& path,
                       bool includeItem) const;

    TreeNode<ItemType>* root;

    QueType<ItemType> preQue;
    QueType<ItemType> inQue;
    QueType<ItemType> postQue;
};

// Constructor
template <class ItemType>
TreeType<ItemType>::TreeType()
{
    root = nullptr;
}

// Destructor
template <class ItemType>
TreeType<ItemType>::~TreeType()
{
    Destroy(root);
}

// Copy constructor
template <class ItemType>
TreeType<ItemType>::TreeType(const TreeType<ItemType>& other)
{
    CopyTree(root, other.root);
}

// Assignment
template <class ItemType>
void TreeType<ItemType>::operator=(const TreeType<ItemType>& other)
{
    if (this == &other)
        return;

    Destroy(root);
    CopyTree(root, other.root);

    preQue.MakeEmpty();
    inQue.MakeEmpty();
    postQue.MakeEmpty();
}

// Make tree empty
template <class ItemType>
void TreeType<ItemType>::MakeEmpty()
{
    Destroy(root);

    preQue.MakeEmpty();
    inQue.MakeEmpty();
    postQue.MakeEmpty();
}

// Check if tree is empty
template <class ItemType>
bool TreeType<ItemType>::IsEmpty() const
{
    return root == nullptr;
}

// Check if tree is full
template <class ItemType>
bool TreeType<ItemType>::IsFull() const
{
    try
    {
        TreeNode<ItemType>* temp = new TreeNode<ItemType>;
        delete temp;
        return false;
    }
    catch (const bad_alloc&)
    {
        return true;
    }
}

// Get number of nodes
template <class ItemType>
int TreeType<ItemType>::GetLength() const
{
    return CountNodes(root);
}

// Get an item
template <class ItemType>
ItemType TreeType<ItemType>::GetItem(ItemType item, bool& found)
{
    Retrieve(root, item, found);
    return item;
}

// Insert an item
template <class ItemType>
void TreeType<ItemType>::PutItem(ItemType item)
{
    Insert(root, item);
}

// Delete an item
template <class ItemType>
void TreeType<ItemType>::DeleteItem(ItemType item)
{
    Delete(root, item);
}

// Reset traversal
template <class ItemType>
void TreeType<ItemType>::ResetTree(OrderType order)
{
    if (order == PRE_ORDER)
    {
        preQue.MakeEmpty();
        PreOrder(root, preQue);
    }
    else if (order == IN_ORDER)
    {
        inQue.MakeEmpty();
        InOrder(root, inQue);
    }
    else
    {
        postQue.MakeEmpty();
        PostOrder(root, postQue);
    }
}

// Get next item in traversal
template <class ItemType>
ItemType TreeType<ItemType>::GetNextItem(OrderType order,
                                        bool& finished)
{
    ItemType item;

    if (order == PRE_ORDER)
    {
        preQue.Dequeue(item);
        finished = preQue.IsEmpty();
    }
    else if (order == IN_ORDER)
    {
        inQue.Dequeue(item);
        finished = inQue.IsEmpty();
    }
    else
    {
        postQue.Dequeue(item);
        finished = postQue.IsEmpty();
    }

    return item;
}

// Print items
template <class ItemType>
void TreeType<ItemType>::Print(ofstream& outFile) const
{
    PrintTree(root, outFile);
}

/*
Base cases:
1. If node is nullptr, the item is not in the tree.
2. If node has the item, we stop searching.

Invariant:
The path has all ancestors above the current node,
starting from the root. I add nodes while going down.

If I don't find the item, I undo the partial path.
*/

// Required Ancestors function
template <class ItemType>
string TreeType<ItemType>::Ancestors(ItemType item) const
{
    string result;

    AncestorsNext(root, item, result, false);

    return result;
}

// My creative feature
template <class ItemType>
string TreeType<ItemType>::Path(ItemType item) const
{
    string result;

    AncestorsNext(root, item, result, true);

    return result;
}

// Recursive function for Ancestors and Path
template <class ItemType>
bool TreeType<ItemType>::AncestorsNext(
    TreeNode<ItemType>* node,
    ItemType item,
    string& path,
    bool includeItem) const
{
    // Stop if there is no node
    if (node == nullptr)
        return false;

    // Check if we found the item
    if (node->info == item)
    {
        if (includeItem)
        {
            ostringstream text;
            text << node->info;

            if (!path.empty())
                path += " ";

            path += text.str();
        }

        return true;
    }

    // Save the length before adding
    size_t oldLength = path.length();

    ostringstream text;
    text << node->info;

    if (!path.empty())
        path += " ";

    // Add the node to the path
    path += text.str();

    bool found;

    // Go left if item is smaller
    if (item < node->info)
    {
        found = AncestorsNext(node->left, item,
                              path, includeItem);
    }
    // Otherwise go right
    else
    {
        found = AncestorsNext(node->right, item,
                              path, includeItem);
    }

    // Undo the path if item wasn't found
    if (!found)
        path.resize(oldLength);

    return found;
}

#endif
