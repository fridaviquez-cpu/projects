
#include <iostream>
#include <iomanip>
#include <cmath>
#include <chrono>
#include "Lab10.h"

using namespace std;

/*
Name: Frida Viquez
Lab 10 - Recursion

Creative Final Feature

1. What does your feature do?
My feature counts how many times each NumPaths function
gets called. It also counts how many times the memoized
version uses an answer that was already saved.

2. What concept from your AI Learning Query did it use?
I used memoization. I learned that saving answers helps
avoid repeating calculations. The counters show how
much work is saved by using memoization.

3. What did you try that did not work?
I first used a global variable for the counter, but
realized that it would need to be reset each time.
I changed it to pass the counter by reference instead.

4. What would you do next if you had another week?
I would try larger grids and compare the execution
times to see how much faster memoization can be.
*/

// Tests both versions of NumPaths
// Pre: n is a positive grid size
// Post: Prints the paths, calls, cache hits, and times
void TestPaths(int n)
{
    int originalCalls = 0;
    int memoCalls = 0;
    int cacheHits = 0;

    // Make the memo table
    int** memo = new int*[n];

    for (int i = 0; i < n; i++)
    {
        memo[i] = new int[n];

        for (int j = 0; j < n; j++)
        {
            memo[i][j] = -1;
        }
    }

    // Test the original function
    auto start = chrono::steady_clock::now();

    int originalResult = NumPaths(1, 1, n, originalCalls);

    auto end = chrono::steady_clock::now();

    double originalTime =
        chrono::duration<double, micro>(end - start).count();

    // Test the memoized function
    start = chrono::steady_clock::now();

    int memoResult = NumPathsMemo(1, 1, n,
                                  memo, memoCalls, cacheHits);

    end = chrono::steady_clock::now();

    double memoTime =
        chrono::duration<double, micro>(end - start).count();

    // Show the results
    cout << "\n" << n << "x" << n << " Grid" << endl;

    cout << "Original paths: " << originalResult << endl;
    cout << "Memoized paths: " << memoResult << endl;

    cout << "Original calls: " << originalCalls << endl;
    cout << "Memoized calls: " << memoCalls << endl;
    cout << "Cache hits: " << cacheHits << endl;

    cout << "Original time: " << originalTime
         << " microseconds" << endl;

    cout << "Memoized time: " << memoTime
         << " microseconds" << endl;

    // Free the memory
    for (int i = 0; i < n; i++)
    {
        delete[] memo[i];
    }

    delete[] memo;
}

int main()
{
    cout << "Lab 10 - Recursion" << endl;

    // Part A - Count Paths
    cout << "\nPart A - Count Paths" << endl;

    TestPaths(4);
    TestPaths(5);

    // Test a larger grid to compare efficiency
    TestPaths(12);

    // Compare time and space
    cout << "\nTime and Space Comparison" << endl;

    cout << "Original time: Exponential O(4^n) upper bound"
         << endl;
    cout << "Original space: O(n)" << endl;

    cout << "Memoized time: O(n^2)" << endl;
    cout << "Memoized space: O(n^2)" << endl;

    cout << "Memoization uses more memory but saves time"
         << " by avoiding repeated calculations." << endl;

    // Part B - Newton's Method
    cout << "\nPart B - Newton's Method" << endl;

    double epsilon = 0.000001;
    double numbers[] = {0, 2, 9, 16, 25};

    cout << fixed << setprecision(8);

    for (int i = 0; i < 5; i++)
    {
        double x = numbers[i];

        cout << "\nNumber: " << x << endl;

        cout << "Iterative: "
             << NewtonIterative(x, epsilon) << endl;

        cout << "Recursive: "
             << NewtonRecursive(x, epsilon, x) << endl;

        cout << "std::sqrt: "
             << sqrt(x) << endl;
    }

    // Test with a much smaller epsilon
    double smallEpsilon = 1e-18;
    double testNumber = 2.0;

    double iterativeSmall =
        NewtonIterative(testNumber, smallEpsilon);

    double recursiveSmall =
        NewtonRecursive(testNumber, smallEpsilon, testNumber);

    cout << "\nTesting epsilon = 1e-18" << endl;

    cout << "Iterative: " << iterativeSmall << endl;
    cout << "Recursive: " << recursiveSmall << endl;

    // Show the remaining error more accurately
    cout << scientific << setprecision(17);

    cout << "Remaining error: "
         << fabs(recursiveSmall * recursiveSmall - testNumber)
         << endl;

    cout << "\nEnd of Lab 10" << endl;

    return 0;
}
