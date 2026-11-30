
/*
Lab 14 - Parallel Merge Sort

Creative Final Feature: Comparing serial and parallel merge sort

1. What does my feature do?
   My feature compares regular merge sort with parallel
   merge sort. It records how long each one takes and
   calculates the speedup.

2. What concept from my AI Learning Query did I use?
   I learned that using more threads does not always
   make a program faster because threads also take
   time to create and manage.

3. What did I try that did not work?
   The original code could create too many threads
   when the chunks were small. I changed it so the
   program limits the number of threads being used.

4. What would I do if I had another week?
   I would run each test more times and calculate
   the average to get more accurate results.
*/

#include <iostream>
#include <cstdlib>
#include <thread>
#include <chrono>
#include <fstream>
#include <iomanip>
#include <string>
#include <atomic>

using namespace std;

const int MAX_ITEMS = 20000000;

int numbers[MAX_ITEMS];
int temp[MAX_ITEMS];

atomic<int> activeThreads(1);
unsigned int maxThreads = 1;


// Pre: Both halves are already sorted
// Post: Combines the halves into one sorted section
template <class ItemType>
void Merge(ItemType values[], int leftFirst, int leftLast,
           int rightFirst, int rightLast, ItemType tempArray[])
{
    int index = leftFirst;
    int start = leftFirst;

    // Compare numbers from both halves
    while (leftFirst <= leftLast && rightFirst <= rightLast)
    {
        if (values[leftFirst] < values[rightFirst])
        {
            tempArray[index] = values[leftFirst];
            leftFirst++;
        }
        else
        {
            tempArray[index] = values[rightFirst];
            rightFirst++;
        }

        index++;
    }

    // Copy any numbers left on the first side
    while (leftFirst <= leftLast)
    {
        tempArray[index] = values[leftFirst];
        leftFirst++;
        index++;
    }

    // Copy any numbers left on the second side
    while (rightFirst <= rightLast)
    {
        tempArray[index] = values[rightFirst];
        rightFirst++;
        index++;
    }

    // Copy the sorted numbers back
    for (int i = start; i <= rightLast; i++)
    {
        values[i] = tempArray[i];
    }
}


// Pre: First and last are valid positions
// Post: Sorts the section using regular merge sort
template <class ItemType>
void SerialMergeSort(ItemType values[], int first, int last,
                     ItemType tempArray[])
{
    if (first >= last)
    {
        return;
    }

    int middle = first + (last - first) / 2;

    // Sort the left half
    SerialMergeSort(values, first, middle, tempArray);

    // Sort the right half
    SerialMergeSort(values, middle + 1, last, tempArray);

    // Put both sorted halves together
    Merge(values, first, middle, middle + 1, last, tempArray);
}


// Pre: First and last are valid and chunkSize is positive
// Post: Sorts the section using threads when possible
template <class ItemType>
void ParallelMergeSort(ItemType values[], int first, int last,
                       ItemType tempArray[], int chunkSize)
{
    if (first >= last)
    {
        return;
    }

    int middle = first + (last - first) / 2;
    bool startThread = false;

    // Check if the section is big enough for threads
    if (last - first + 1 > chunkSize)
    {
        int count = activeThreads.load();

        // Do not create more threads than needed
        while (count < static_cast<int>(maxThreads) &&
               !startThread)
        {
            startThread =
                activeThreads.compare_exchange_weak(
                    count, count + 1);
        }
    }

    if (startThread)
    {
        // Invariant:
        // Each thread sorts a different section of the array.
        // Both halves must be sorted before they are merged.
        // This keeps the final result in the correct order.

        // Start a thread to sort the left half
        thread left([values, first, middle,
                     tempArray, chunkSize]()
        {
            ParallelMergeSort(values, first, middle,
                              tempArray, chunkSize);

            activeThreads--;
        });

        // Sort the right half
        ParallelMergeSort(values, middle + 1, last,
                          tempArray, chunkSize);

        // Wait for the left thread to finish
        left.join();
    }
    else
    {
        // Use regular merge sort if no thread is available
        SerialMergeSort(values, first, middle, tempArray);
        SerialMergeSort(values, middle + 1, last, tempArray);
    }

    // Merge the sorted halves
    Merge(values, first, middle, middle + 1, last, tempArray);
}


// Pre: The array has enough space
// Post: Fills the array with random numbers
void FillNumbers()
{
    // Use the same numbers for each test
    srand(12345);

    for (int i = 0; i < MAX_ITEMS; i++)
    {
        numbers[i] = rand() % 1000000000;
    }
}


// Pre: Array contains numbers
// Post: Returns true if the numbers are sorted
bool IsSorted()
{
    for (int i = 1; i < MAX_ITEMS; i++)
    {
        if (numbers[i - 1] > numbers[i])
        {
            return false;
        }
    }

    return true;
}


// Pre: Times and chunk size have been calculated
// Post: Saves the results to a CSV file
void SaveResult(const string& mode, int chunkSize,
                double serialTime, double parallelTime,
                bool sorted)
{
    ifstream checkFile("Lab14_Results.csv");

    bool addHeader = !checkFile.good() ||
                     checkFile.peek() == EOF;

    checkFile.close();

    ofstream results("Lab14_Results.csv", ios::app);

    if (!results)
    {
        cout << "Could not save results.\n";
        return;
    }

    // Add column names if the file is new
    if (addHeader)
    {
        results << "Mode,Chunk Size,Hardware Threads,"
                << "Serial Time,Parallel Time,Speedup,Sorted\n";
    }

    // Save the results from this test
    results << mode << ","
            << chunkSize << ","
            << maxThreads << ","
            << fixed << setprecision(4)
            << serialTime << ","
            << parallelTime << ","
            << serialTime / parallelTime << ","
            << (sorted ? "Yes" : "No") << "\n";

    results.close();
}


// Pre: The user can enter a positive chunk size
// Post: Runs both sorts and displays their times
int main(int argc, const char* argv[])
{
    // Get the number of threads available
    maxThreads = thread::hardware_concurrency();

    if (maxThreads == 0)
    {
        maxThreads = 1;
    }

    int chunkSize;
    string mode;

    // Part 2: Calculate chunk size from the computer
    if (argc == 1)
    {
        chunkSize = MAX_ITEMS / static_cast<int>(maxThreads);

        if (chunkSize < 1)
        {
            chunkSize = 1;
        }

        mode = "Hardware";
    }

    // Part 1: Get chunk size from the terminal
    else if (argc == 2)
    {
        try
        {
            chunkSize = stoi(argv[1]);
        }
        catch (...)
        {
            cout << "Please enter a valid chunk size.\n";
            return 1;
        }

        if (chunkSize <= 0)
        {
            cout << "Chunk size must be greater than 0.\n";
            return 1;
        }

        mode = "Fixed";
    }
    else
    {
        cout << "Usage: ./main.exe [chunkSize]\n";
        return 1;
    }

    // Show the test information
    cout << "Lab 14 - Parallel Merge Sort\n";
    cout << "Numbers to sort: " << MAX_ITEMS << "\n";
    cout << "Hardware threads: " << maxThreads << "\n";
    cout << "Mode: " << mode << "\n";
    cout << "Chunk size: " << chunkSize << "\n\n";

    // Run regular merge sort first
    FillNumbers();

    auto start = chrono::steady_clock::now();

    SerialMergeSort(numbers, 0, MAX_ITEMS - 1, temp);

    auto end = chrono::steady_clock::now();

    double serialTime =
        chrono::duration<double>(end - start).count();

    bool serialSorted = IsSorted();

    // Reset the array to use the same numbers
    FillNumbers();

    activeThreads = 1;

    // Run parallel merge sort
    start = chrono::steady_clock::now();

    ParallelMergeSort(numbers, 0, MAX_ITEMS - 1,
                      temp, chunkSize);

    end = chrono::steady_clock::now();

    double parallelTime =
        chrono::duration<double>(end - start).count();

    bool parallelSorted = IsSorted();

    // Calculate the speedup
    double speedup = serialTime / parallelTime;

    // Check if both sorts worked
    bool sorted = serialSorted && parallelSorted;

    // Print the results
    cout << fixed << setprecision(4);

    cout << "Serial time: "
         << serialTime << " seconds\n";

    cout << "Parallel time: "
         << parallelTime << " seconds\n";

    cout << "Speedup: "
         << speedup << "x\n";

    cout << "Sorted correctly: "
         << (sorted ? "Yes" : "No") << "\n";

    // Save the results
    SaveResult(mode, chunkSize, serialTime,
               parallelTime, sorted);

    cout << "Saved to Lab14_Results.csv\n";

    return sorted ? 0 : 1;
}
