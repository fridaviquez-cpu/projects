
#ifndef GRAPH_TYPE
#define GRAPH_TYPE

#include <iostream>
#include <iomanip>
#include <string>
#include <cstdlib>
#include "PQType.h"
#include "QueType.h"
#include "StackType.h"

using namespace std;

const int MAX_VERTICES = 50;
const string NULL_EDGE = "-";

template<class VertexType>
struct ItemType
{
    bool operator<(ItemType otherItem)
    {
        return otherItem.distance < distance;
    }

    bool operator==(ItemType otherItem)
    {
        return otherItem.distance == distance;
    }

    bool operator<=(ItemType otherItem)
    {
        return otherItem.distance <= distance;
    }

    VertexType fromVertex;
    VertexType toVertex;
    int distance;
};

template<class VertexType>
class GraphType
{
public:

    template<class VType>
    friend ostream& operator<<(ostream&,
                              const GraphType<VType>&);

    GraphType();
    GraphType(int maxV);
    ~GraphType();

    string getEdge(int, int);
    void setEdge(int, int, string);

    void AddVertex(VertexType);
    void AddEdge(VertexType, VertexType, int);

    string WeightIs(VertexType, VertexType);

    void GetToVertices(VertexType,
                       QueType<VertexType>&);

    void ClearMarks();
    void MarkVertex(VertexType);
    bool IsMarked(VertexType);

    VertexType addWithInfinity(VertexType, VertexType);

    bool isLessWithInfinity(VertexType x,
                            VertexType y);

    VertexType minWithInfinity(VertexType x,
                               VertexType y);

    int getNumVertices();

    void Floyds();

private:

    void allPairsShortestPaths(VertexType* edg[50],
                               int);

    int numVertices;
    int maxVertices;

    VertexType* vertices;
    VertexType** edges;

    bool* marks;
};


// Pre: Graph contains valid weights and no negative cycles.
// Post: Matrix contains the shortest-path distances.

template<class VertexType>
void GraphType<VertexType>::Floyds()
{
    allPairsShortestPaths(edges, numVertices);
}


// Pre: edg is an N by N distance matrix with zero diagonal.
// Post: Matrix contains all-pairs shortest-path distances.

// Invariant:
// After iteration k, every entry contains the shortest
// distance using only vertices 0 through k
// as intermediate vertices.

template<class VertexType>
void GraphType<VertexType>::allPairsShortestPaths(
    VertexType* edg[50], int N)
{
    // Intermediate vertex
    for (int k = 0; k < N; k++)
    {
        // Starting vertex
        for (int i = 0; i < N; i++)
        {
            // Destination vertex
            for (int j = 0; j < N; j++)
            {
                edg[i][j] = minWithInfinity(
                    edg[i][j],
                    addWithInfinity(
                        edg[i][k],
                        edg[k][j]
                    )
                );
            }
        }
    }
}


// Original single-source shortest path function.

template<class VertexType>
void ShortestPath(GraphType<VertexType>& graph,
                  VertexType startVertex)
{
    ItemType<VertexType> item;

    int minDistance;

    PQType<ItemType<VertexType> > pq(10);

    QueType<VertexType> vertexQ;

    VertexType vertex;

    graph.ClearMarks();

    item.fromVertex = startVertex;
    item.toVertex = startVertex;
    item.distance = 0;

    pq.Enqueue(item);

    cout << "Last Vertex  Destination   Distance"
         << endl;

    cout << "-------------------------------------"
         << endl;

    do
    {
        pq.Dequeue(item);

        if (!graph.IsMarked(item.toVertex))
        {
            graph.MarkVertex(item.toVertex);

            cout << setw(15);
            cout << item.fromVertex;

            cout << setw(5);
            cout << item.toVertex;

            cout << setw(10);
            cout << "  " << item.distance << endl;

            item.fromVertex = item.toVertex;

            minDistance = item.distance;

            graph.GetToVertices(
                item.fromVertex, vertexQ);

            while (!vertexQ.IsEmpty())
            {
                vertexQ.Dequeue(vertex);

                if (!graph.IsMarked(vertex))
                {
                    item.toVertex = vertex;

                    item.distance = minDistance +
                        std::atoi(
                            graph.WeightIs(
                                item.fromVertex,
                                vertex
                            ).c_str()
                        );

                    pq.Enqueue(item);
                }
            }
        }

    } while (!pq.IsEmpty());
}


// Pre: Both values are numbers or infinity.
// Post: Returns their sum or infinity.

template<class VertexType>
VertexType GraphType<VertexType>::addWithInfinity(
    VertexType x, VertexType y)
{
    if (x == NULL_EDGE || y == NULL_EDGE)
    {
        return NULL_EDGE;
    }
    else
    {
        int num1 = std::atoi(x.c_str());
        int num2 = std::atoi(y.c_str());

        int sum = num1 + num2;

        return std::to_string(sum);
    }
}


// Pre: Both values are numbers or infinity.
// Post: Returns true if x is less than y.

template<class VertexType>
bool GraphType<VertexType>::isLessWithInfinity(
    VertexType x, VertexType y)
{
    if (x == NULL_EDGE)
    {
        return false;
    }
    else if (x != NULL_EDGE && y == NULL_EDGE)
    {
        return true;
    }
    else
    {
        int num1 = std::atoi(x.c_str());
        int num2 = std::atoi(y.c_str());

        return num1 < num2;
    }
}


// Pre: Both values are numbers or infinity.
// Post: Returns the smaller value.

template<class VertexType>
VertexType GraphType<VertexType>::minWithInfinity(
    VertexType x, VertexType y)
{
    if (isLessWithInfinity(x, y))
    {
        return x;
    }
    else
    {
        return y;
    }
}


// Creates an empty graph with space for 50 vertices.

template<class VertexType>
GraphType<VertexType>::GraphType()
{
    numVertices = 0;
    maxVertices = MAX_VERTICES;

    vertices = new VertexType[maxVertices];
    marks = new bool[50];

    edges = new VertexType*[maxVertices];

    for (int r = 0; r < maxVertices; r++)
    {
        edges[r] = new VertexType[maxVertices];

        for (int c = 0; c < maxVertices; c++)
        {
            if (r == c)
            {
                edges[r][c] = "0";
            }
            else
            {
                edges[r][c] = NULL_EDGE;
            }
        }
    }
}


// Creates an empty graph with the requested capacity.

template<class VertexType>
GraphType<VertexType>::GraphType(int maxV)
{
    numVertices = 0;
    maxVertices = maxV;

    vertices = new VertexType[maxV];
    marks = new bool[maxV];

    edges = new VertexType*[maxVertices];

    for (int r = 0; r < maxVertices; r++)
    {
        edges[r] = new VertexType[maxVertices];

        for (int c = 0; c < maxVertices; c++)
        {
            if (r == c)
            {
                edges[r][c] = "0";
            }
            else
            {
                edges[r][c] = NULL_EDGE;
            }
        }
    }
}


// Releases dynamically allocated memory.

template<class VertexType>
GraphType<VertexType>::~GraphType()
{
    delete[] vertices;
    delete[] marks;

    for (int i = 0; i < maxVertices; i++)
    {
        delete[] edges[i];
    }

    delete[] edges;
}


// Returns an edge weight.

template<class VertexType>
string GraphType<VertexType>::getEdge(
    int row, int col)
{
    return edges[row][col];
}


// Updates an edge weight.

template<class VertexType>
void GraphType<VertexType>::setEdge(
    int row, int col, string n)
{
    edges[row][col] = n;
}


// Returns the number of vertices.

template<class VertexType>
int GraphType<VertexType>::getNumVertices()
{
    return numVertices;
}


// Adds a new vertex to the graph.

template<class VertexType>
void GraphType<VertexType>::AddVertex(VertexType vertex)
{
    vertices[numVertices] = vertex;

    for (int index = 0;
         index < numVertices;
         index++)
    {
        edges[numVertices][index] = NULL_EDGE;
        edges[index][numVertices] = NULL_EDGE;
    }

    numVertices++;
}


// Finds the index of an existing vertex.

template<class VertexType>
int IndexIs(VertexType* vertices, VertexType vertex)
{
    int index = 0;

    while (!(vertex == vertices[index]))
    {
        index++;
    }

    return index;
}


// Adds a weighted edge between existing vertices.

template<class VertexType>
void GraphType<VertexType>::AddEdge(
    VertexType fromVertex,
    VertexType toVertex,
    int weight)
{
    int row;
    int col;

    row = IndexIs(vertices, fromVertex);
    col = IndexIs(vertices, toVertex);

    edges[row][col] = std::to_string(weight);
}


// Returns the weight between two vertices.

template<class VertexType>
string GraphType<VertexType>::WeightIs(
    VertexType fromVertex,
    VertexType toVertex)
{
    int row;
    int col;

    row = IndexIs(vertices, fromVertex);
    col = IndexIs(vertices, toVertex);

    return edges[row][col];
}


// Places adjacent vertices into the queue.

template<class VertexType>
void GraphType<VertexType>::GetToVertices(
    VertexType vertex,
    QueType<VertexType>& adjVertices)
{
    int fromIndex;
    int toIndex;

    fromIndex = IndexIs(vertices, vertex);

    for (toIndex = 0;
         toIndex < numVertices;
         toIndex++)
    {
        if (edges[fromIndex][toIndex] != NULL_EDGE)
        {
            adjVertices.Enqueue(vertices[toIndex]);
        }
    }
}


// Clears all vertex marks.

template<class VertexType>
void GraphType<VertexType>::ClearMarks()
{
    for (int index = 0;
         index < numVertices;
         index++)
    {
        marks[index] = false;
    }
}


// Marks a vertex as visited.

template<class VertexType>
void GraphType<VertexType>::MarkVertex(VertexType vertex)
{
    for (int index = 0;
         index < numVertices;
         index++)
    {
        if (vertices[index] == vertex)
        {
            marks[index] = true;
            break;
        }
    }
}


// Checks if a vertex is marked.

template<class VertexType>
bool GraphType<VertexType>::IsMarked(VertexType vertex)
{
    for (int index = 0;
         index < numVertices;
         index++)
    {
        if (vertices[index] == vertex)
        {
            return marks[index];
        }
    }

    return false;
}


// Original depth-first search.

template<class VertexType>
void DepthFirstSearch(
    GraphType<VertexType>& graph,
    VertexType startVertex,
    VertexType endVertex)
{
    StackType<VertexType> stack;
    QueType<VertexType> vertexQ;

    bool found = false;

    VertexType vertex;
    VertexType item;

    graph.ClearMarks();

    stack.Push(startVertex);

    do
    {
        stack.Pop(vertex);

        if (vertex == endVertex)
        {
            cout << vertex << " ";
            found = true;
        }
        else
        {
            if (!graph.IsMarked(vertex))
            {
                graph.MarkVertex(vertex);

                cout << vertex;

                graph.GetToVertices(vertex, vertexQ);

                while (!vertexQ.IsEmpty())
                {
                    vertexQ.Dequeue(item);

                    if (!graph.IsMarked(item))
                    {
                        stack.Push(item);
                    }
                }
            }
        }

    } while (!stack.IsEmpty() && !found);

    if (found)
    {
        cout << "\nPath is found." << endl;
    }
    else
    {
        cout << "\nPath not found." << endl;
    }
}


// Original breadth-first search.

template<class VertexType>
void BreadthFirstSearch(
    GraphType<VertexType>& graph,
    VertexType startVertex,
    VertexType endVertex)
{
    QueType<VertexType> queue;
    QueType<VertexType> vertexQ;

    bool found = false;

    VertexType vertex;
    VertexType item;

    graph.ClearMarks();

    queue.Enqueue(startVertex);

    do
    {
        queue.Dequeue(vertex);

        if (vertex == endVertex)
        {
            cout << vertex << " ";

            found = true;
        }
        else
        {
            if (!graph.IsMarked(vertex))
            {
                graph.MarkVertex(vertex);

                cout << vertex;

                graph.GetToVertices(vertex, vertexQ);

                while (!vertexQ.IsEmpty())
                {
                    vertexQ.Dequeue(item);

                    if (!graph.IsMarked(item))
                    {
                        queue.Enqueue(item);
                    }
                }
            }
        }

    } while (!queue.IsEmpty() && !found);

    if (found)
    {
        cout << "\nPath is found." << endl;
    }
    else
    {
        cout << "\nPath not found." << endl;
    }
}


// Prints the graph's distance matrix.

template<class VType>
ostream& operator<<(ostream& out,
                    const GraphType<VType>& g)
{
    for (int r = 0; r < g.numVertices; r++)
    {
        for (int c = 0; c < g.numVertices; c++)
        {
            out << setw(5) << left
                << g.edges[r][c] << "  ";
        }

        out << endl;
    }

    return out;
}

#endif
