
#ifndef HASHTYPE_H
#define HASHTYPE_H

#include <cstdint>
#include <stdexcept>
#include <string>

template <class ItemType>
class HashType
{
public:
    // Pre: None
    // Post: Creates an empty table with 11 slots
    HashType() : HashType(11, 33) {}

    // Pre: Size is positive and a is greater than 1
    // Post: Creates an empty hash table
    HashType(int s, int a = 33)
        : size(s), multiplier(a), numItems(0), numCollisions(0),
          quadraticMode(false), modeSelected(false)
    {
        if (size <= 0 || multiplier <= 1)
        {
            throw std::invalid_argument("Invalid table size or multiplier");
        }

        info = new ItemType[size];
        occupied = new bool[size]();
    }

    // Pre: None
    // Post: Frees the memory used by the table
    ~HashType()
    {
        delete[] info;
        delete[] occupied;
    }

    HashType(const HashType&) = delete;
    HashType& operator=(const HashType&) = delete;

    // Pre: None
    // Post: Clears the table
    void MakeEmpty()
    {
        for (int i = 0; i < size; ++i)
        {
            occupied[i] = false;
        }

        numItems = 0;
        numCollisions = 0;
        modeSelected = false;
    }

    // Pre: None
    // Post: Checks if the table is full
    bool IsFull() const
    {
        return numItems == size;
    }

    // Pre: None
    // Post: Returns the number of words
    int GetNumItems() const
    {
        return numItems;
    }

    // Pre: None
    // Post: Returns the table size
    int GetSize() const
    {
        return size;
    }

    // Pre: None
    // Post: Returns the number of collisions
    unsigned long long GetCollisions() const
    {
        return numCollisions;
    }

    // Pre: Item is a string
    // Post: Returns a position in the table
    int Hash(const ItemType& item) const
    {
        uint32_t hashVal = 0;

        // Go through each character in the word
        for (unsigned char ch : item)
        {
            hashVal = static_cast<uint32_t>(multiplier) * hashVal + ch;
        }

        // Convert the hash to a signed value
        int64_t signedVal = hashVal;

        if (hashVal >= 0x80000000u)
        {
            signedVal -= 0x100000000LL;
        }

        int location = static_cast<int>(signedVal % size);

        // Fix negative values so the index is valid
        if (location < 0)
        {
            location += size;
        }

        return location;
    }

    // Pre: Table has an empty spot
    // Post: Adds a word using linear probing
    void InsertItemLinear(const ItemType& item)
    {
        insert(item, false);
    }

    // Pre: Table has an empty spot
    // Post: Adds a word using quadratic probing
    void InsertItemQuadratic(const ItemType& item)
    {
        insert(item, true);
    }

    // Pre: Table has already been filled
    // Post: Checks if the word is in the table
    void RetrieveItem(const ItemType& item, bool& found) const
    {
        found = false;

        if (!modeSelected)
        {
            return;
        }

        int start = Hash(item);

        for (int step = 0; step < size; ++step)
        {
            int location = getProbeLocation(start, step, quadraticMode);

            // Hash table rule:
            // Searching must follow the same order as inserting.
            // A word must be found before reaching an empty spot.
            // This helps us find words that are already stored.

            if (!occupied[location])
            {
                return;
            }

            if (info[location] == item)
            {
                found = true;
                return;
            }
        }
    }

private:
    int size;
    int multiplier;
    int numItems;

    unsigned long long numCollisions;

    bool quadraticMode;
    bool modeSelected;

    ItemType* info;
    bool* occupied;

    // Pre: Start and step are valid
    // Post: Returns the next position to check
    int getProbeLocation(int start, int step, bool quadratic) const
    {
        // Linear probing checks the next spot
        if (!quadratic)
        {
            return (start + step) % size;
        }

        if (step == 0)
        {
            return start;
        }

        // Quadratic probing uses squared distances
        // Try +1, -1, +4, -4, +9, -9, and so on
        long long n = (step + 1LL) / 2LL;
        long long amount = (n * n) % size;

        if (step % 2 == 0)
        {
            amount = -amount;
        }

        return static_cast<int>((start + amount + size) % size);
    }

    // Pre: Table has room for a word
    // Post: Inserts the word and counts collisions
    void insert(const ItemType& item, bool quadratic)
    {
        if (IsFull())
        {
            throw std::runtime_error("Hash table is full");
        }

        if (modeSelected && quadraticMode != quadratic)
        {
            throw std::runtime_error(
                "Cannot mix probing methods in one table");
        }

        quadraticMode = quadratic;
        modeSelected = true;

        int start = Hash(item);

        // Look for an empty spot
        for (int step = 0; step < size; ++step)
        {
            int location = getProbeLocation(start, step, quadratic);

            if (!occupied[location])
            {
                info[location] = item;
                occupied[location] = true;
                ++numItems;
                return;
            }

            // Count a collision if the spot is taken
            ++numCollisions;
        }

        throw std::runtime_error("No open slot found by probing");
    }
};

#endif
