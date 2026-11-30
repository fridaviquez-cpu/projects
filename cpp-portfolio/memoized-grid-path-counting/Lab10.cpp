
#include "Lab10.h"
#include <cmath>

using namespace std;

// Original function that counts all the paths
int NumPaths(int row, int col, int n, int& callCount)
{
    callCount++;

    // If we reach the last row or column, only one path is left
    if (row == n || col == n)
    {
        return 1;
    }

    return NumPaths(row + 1, col, n, callCount)
         + NumPaths(row, col + 1, n, callCount);
}

// Counts paths and saves answers so we dont repeat work
int NumPathsMemo(int row, int col, int n,
                 int** memo, int& callCount,
                 int& cacheHits)
{
    callCount++;

    // Stop when we reach the edge of the grid
    if (row == n || col == n)
    {
        return 1;
    }

    // Check if we already have the answer
    if (memo[row - 1][col - 1] != -1)
    {
        cacheHits++;
        return memo[row - 1][col - 1];
    }

    // Count paths from both directions
    int total = NumPathsMemo(row + 1, col, n,
                             memo, callCount, cacheHits)
              + NumPathsMemo(row, col + 1, n,
                             memo, callCount, cacheHits);

    // Save the answer for next time
    // Once stored, this cell has the correct number of paths
    memo[row - 1][col - 1] = total;

    return total;
}

// Square root using a loop
double NewtonIterative(double x, double epsilon)
{
    if (x == 0)
    {
        return 0;
    }

    double guess = x;

    while (fabs(guess * guess - x) > epsilon)
    {
        double newGuess = (guess + x / guess) / 2;

        // Stop if the guess is not changing anymore
        if (newGuess == guess)
        {
            break;
        }

        guess = newGuess;
    }

    return guess;
}

// Square root using recursion
double NewtonRecursive(double x, double epsilon, double guess)
{
    if (x == 0)
    {
        return 0;
    }

    // Stop when the answer is close enough
    if (fabs(guess * guess - x) <= epsilon)
    {
        return guess;
    }

    // Find a better guess
    double newGuess = (guess + x / guess) / 2;

    // Stop if the guess cannot improve anymore
    if (newGuess == guess)
    {
        return guess;
    }

    return NewtonRecursive(x, epsilon, newGuess);
}
