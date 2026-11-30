
#ifndef LAB10_H
#define LAB10_H

// Counts paths without memoization
// Pre: n is positive, row and col are between 1 and n
// Post: Returns the number of paths and updates callCount
int NumPaths(int row, int col, int n, int& callCount);

// Counts paths using memoization
// Pre: n is positive, row and col are between 1 and n
//      memo is an n x n array filled with -1
// Post: Returns the paths, saves answers, and updates counters
int NumPathsMemo(int row, int col, int n,
                 int** memo, int& callCount,
                 int& cacheHits);

// Finds a square root using a loop
// Pre: x >= 0 and epsilon > 0
// Post: Returns an approximate square root
double NewtonIterative(double x, double epsilon);

// Finds a square root using recursion
// Pre: x >= 0, epsilon > 0, and guess > 0 if x > 0
// Post: Returns an approximate square root
double NewtonRecursive(double x, double epsilon,
                       double guess);

#endif
