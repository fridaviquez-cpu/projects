
// CSC 240 - Lab 15
// Frida Viquez
// Floyd's All-Pairs Shortest Paths

/*
Creative Final Feature

1. What does your feature do?

   My feature reads a weighted graph from myTree.txt
   and uses Floyd's algorithm to find the shortest
   paths between all the vertices.

2. What concept from your AI Learning Query did it use?

   It uses dynamic programming because the algorithm
   reuses previously calculated distances. The loop
   for the intermediate vertex must be on the outside.

3. What did you try that did not work?

   My file-reading feature worked when I tested it.
   However, I learned that reading the weights as
   integers would not work because a dash represents
   infinity. I used strings instead.

4. What would you do next if you had another week?

   I would add a feature that shows the actual path
   between two vertices instead of only showing
   the shortest distance.

AI Disclosure:

ChatGPT helped me understand Floyd's algorithm,
implement the required functions, adapt the starter
code, test the program, and create the file-reading
feature.
*/

#include "GraphType.h"
#include <fstream>
#include <iostream>
#include <string>
#include <exception>

using namespace std;


// Pre: The file contains a valid distance matrix.
// Post: Displays the original and shortest-path matrices.

void ReadGraphFromFile(const string& filename)
{
    ifstream input(filename);

    int n;

    // Check the file and number of vertices.
    if (!(input >> n) || n < 1 || n > MAX_VERTICES)
    {
        cout << "Invalid graph file: "
             << filename << endl;

        return;
    }

    GraphType<string> graph(n);

    // Add the vertices to the graph.
    for (int i = 0; i < n; i++)
    {
        graph.AddVertex(to_string(i + 1));
    }

    // Read the weights as strings.
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            string weight;

            if (!(input >> weight))
            {
                cout << "Incomplete matrix." << endl;

                return;
            }

            // Check that the weight is valid.
            if (weight != NULL_EDGE)
            {
                try
                {
                    size_t pos;

                    stoi(weight, &pos);

                    if (pos != weight.size())
                    {
                        cout << "Invalid weight."
                             << endl;

                        return;
                    }
                }

                catch (const exception&)
                {
                    cout << "Invalid weight." << endl;

                    return;
                }
            }

            graph.setEdge(i, j, weight);
        }
    }

    input.close();

    cout << "\nPart 2 - Creative Final Feature"
         << endl;

    cout << "Graph loaded from: "
         << filename << endl;

    cout << "Number of vertices: " << n << endl;

    cout << "\nOriginal matrix:\n";
    cout << graph;

    if (n >= 5)
    {
        cout << "Vertex 1 to 5 before Floyd: "
             << graph.getEdge(0, 4) << endl;
    }

    // Calculate all shortest paths.
    graph.Floyds();

    cout << "\nShortest-path matrix:\n";
    cout << graph;

    if (n >= 5)
    {
        cout << "Vertex 1 to 5 after Floyd: "
             << graph.getEdge(0, 4) << endl;
    }
}


int main()
{
    cout << "Lab 15 - Floyd's Shortest Paths"
         << endl;

    cout << "================================"
         << endl;

    cout << "Part 1 - Required Graph" << endl;

    GraphType<string> myGraph(10);

    // Add vertices A through G.
    for (char v = 'A'; v <= 'G'; v++)
    {
        myGraph.AddVertex(string(1, v));
    }

    // Add the weighted edges.
    // Each connection is added in both directions.

    myGraph.AddEdge("A", "B", 80);
    myGraph.AddEdge("B", "A", 80);

    myGraph.AddEdge("B", "C", 79);
    myGraph.AddEdge("C", "B", 79);

    myGraph.AddEdge("B", "E", 153);
    myGraph.AddEdge("E", "B", 153);

    myGraph.AddEdge("C", "D", 78);
    myGraph.AddEdge("D", "C", 78);

    myGraph.AddEdge("C", "F", 74);
    myGraph.AddEdge("F", "C", 74);

    myGraph.AddEdge("D", "E", 98);
    myGraph.AddEdge("E", "D", 98);

    myGraph.AddEdge("D", "F", 89);
    myGraph.AddEdge("F", "D", 89);

    myGraph.AddEdge("E", "F", 67);
    myGraph.AddEdge("F", "E", 67);

    myGraph.AddEdge("F", "G", 67);
    myGraph.AddEdge("G", "F", 67);


    // Display the original matrix.

    cout << "\nOriginal distance matrix:\n";

    cout << myGraph;

    cout << "A to G before Floyd: "
         << myGraph.WeightIs("A", "G") << endl;


    // Run Floyd's algorithm.

    myGraph.Floyds();


    // Display the shortest-path matrix.

    cout << "\nShortest-path matrix:\n";

    cout << myGraph;

    cout << "A to G after Floyd: "
         << myGraph.WeightIs("A", "G") << endl;

    cout << "B to E after Floyd: "
         << myGraph.WeightIs("B", "E") << endl;

    cout << "D to G after Floyd: "
         << myGraph.WeightIs("D", "G") << endl;


    // Creative Final Feature.

    ReadGraphFromFile("myTree.txt");


    // Test the infinity helper functions.

    cout << "\nPart 3 - Infinity Helper Tests"
         << endl;

    cout << "5 + 7 = "
         << myGraph.addWithInfinity("5", "7")
         << endl;

    cout << "Infinity + 5 = "
         << myGraph.addWithInfinity("-", "5")
         << endl;

    cout << "Minimum of infinity and 8 = "
         << myGraph.minWithInfinity("-", "8")
         << endl;

    cout << "Minimum of infinity and infinity = "
         << myGraph.minWithInfinity("-", "-")
         << endl;

    cout << boolalpha;

    cout << "Is 5 less than infinity? "
         << myGraph.isLessWithInfinity("5", "-")
         << endl;

    cout << "Is infinity less than 5? "
         << myGraph.isLessWithInfinity("-", "5")
         << endl;

    cout << "\nLab 15 Complete." << endl;

    return 0;
}
