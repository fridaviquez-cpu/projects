
#include <cctype>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <stdexcept>
#include <string>

#include "HashType.h"

using namespace std;

// Pre: File is open and the table size was read
// Post: Adds all the words to the table
void buildHashTable(ifstream& inFile, HashType<string>& hashTable, int type)
{
    string word;

    // Read each word from the file
    while (inFile >> word)
    {
        // Remove punctuation from the word
        for (int i = 0; i < static_cast<int>(word.size()); ++i)
        {
            if (ispunct(static_cast<unsigned char>(word[i])))
            {
                word.erase(i, 1);
                --i;
            }
        }

        // Use linear or quadratic probing
        if (type == 1)
        {
            hashTable.InsertItemLinear(word);
        }
        else
        {
            hashTable.InsertItemQuadratic(word);
        }
    }
}

// Pre: File exists and starts with the table size
// Post: Returns collision count and number of words
unsigned long long runTest(const string& fileName, int multiplier,
                           int type, int& wordCount, int& tableSize)
{
    ifstream inFile(fileName);

    if (!inFile)
    {
        throw runtime_error("Could not open " + fileName);
    }

    // Read the table size from the file
    if (!(inFile >> tableSize) || tableSize <= 0)
    {
        throw runtime_error("Invalid table size in " + fileName);
    }

    // Create the hash table
    HashType<string> hashTable(tableSize, multiplier);

    // Add the words
    buildHashTable(inFile, hashTable, type);

    wordCount = hashTable.GetNumItems();

    return hashTable.GetCollisions();
}

// Pre: Output stream is open
// Post: Prints the table headings
void printHeader(ostream& out)
{
    out << left << setw(16) << "File"
        << right << setw(7) << "a"
        << setw(18) << "Linear"
        << setw(18) << "Quadratic"
        << setw(14) << "Load factor" << '\n';

    out << string(73, '-') << '\n';
}

int main()
{
    // The four multipliers we need to test
    const int multipliers[] = {33, 37, 39, 41};

    // The four text files
    const string fileNames[] =
    {
        "hashText1.txt",
        "hashText2.txt",
        "hashText3.txt",
        "hashText4.txt"
    };

    // Save the results to a text file
    ofstream resultsFile("Lab13_Results.txt");

    if (!resultsFile)
    {
        cerr << "Could not create results file.\n";
        return 1;
    }

    cout << "Lab 13 - Hashing Strings Collision Analysis\n\n";

    printHeader(cout);
    printHeader(resultsFile);

    try
    {
        // Test each text file
        for (const string& fileName : fileNames)
        {
            // Test all four multipliers
            for (int a : multipliers)
            {
                int linearWords = 0;
                int quadraticWords = 0;

                int linearSize = 0;
                int quadraticSize = 0;

                // Run linear probing
                unsigned long long linear = runTest(
                    fileName, a, 1, linearWords, linearSize);

                // Run quadratic probing
                unsigned long long quadratic = runTest(
                    fileName, a, 2, quadraticWords, quadraticSize);

                // Make sure both trials used the same data
                if (linearWords != quadraticWords ||
                    linearSize != quadraticSize)
                {
                    throw runtime_error("Trial sizes did not match");
                }

                // Calculate the load factor as a percentage
                double loadFactor =
                    100.0 * linearWords / linearSize;

                // Print the results to the terminal and file
                ostream* outputs[] = {&cout, &resultsFile};

                for (ostream* out : outputs)
                {
                    *out << left << setw(16) << fileName
                         << right << setw(7) << a
                         << setw(18) << linear
                         << setw(18) << quadratic
                         << setw(13) << fixed << setprecision(2)
                         << loadFactor << "%\n";
                }
            }
        }
    }
    catch (const exception& e)
    {
        cerr << "Error: " << e.what() << '\n';
        return 1;
    }

    cout << "\nSaved results in Lab13_Results.txt\n";

    return 0;
}
