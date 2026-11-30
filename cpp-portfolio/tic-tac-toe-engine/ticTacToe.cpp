// Tic-Tac-Toe Implementation file

#include <iostream>
#include <cstdlib>
#include <ctime>
#include "ticTacToe.h"

using namespace std;

// Invariant: Every square on the board contains either 'X', 'O', or a blank
// space, and an occupied square is never overwritten during play.
void ticTacToe::play()
{
    srand(time(0)); // set the random seed based on time.

    bool done = false;
    char player;

    if (rand() % 2 == 0)
    {
        player = 'X';
    }
    else
    {
        player = 'O';
    }

    displayBoard();

    // tournament loop here before while !done.
    while (!done)
    {
        done = getXOMove(player);

        if (player == 'X')
            player = 'O';
        else
            player = 'X';
    }
}
// Precondition: The board has been initialized.
// Postcondition: The current Tic-Tac-Toe board is displayed.
void ticTacToe::displayBoard() const
{
    cout << "     1   2   3" << endl;
    cout << "   +---+---+---+" << endl;

    for (int row = 0; row < 3; row++)
    {
        cout << " " << row + 1
             << " | " << board[row][0]
             << " | " << board[row][1]
             << " | " << board[row][2]
             << " |" << endl;

        cout << "   +---+---+---+" << endl;
    }

    cout << endl;
}
// Precondition: row and col contain the coordinates entered by the player.
// Postcondition: Returns true only if the coordinates are within the board
// and the selected square is empty.
bool ticTacToe::isValidMove(int row, int col) const
{
    if (row < 1 || row > 3 || col < 1 || col > 3)
    {
        return false;
    }

    if (board[row - 1][col - 1] != ' ')
    {
        return false;
    }

    return true;
}
// Precondition: playerSymbol is 'X' or 'O'.
// Postcondition: A valid move is placed on the board and the game status
// is checked. Returns true if the game has ended.
bool ticTacToe::getXOMove(char playerSymbol)
{
    int row;
    int col;

    cout << "Player " << playerSymbol << " enter move: ";
    cin >> row >> col;

    while (!isValidMove(row, col))
    {
        cout << "That square is already taken. Try again." << endl;
        cout << endl;

        cout << "Player " << playerSymbol << " enter move: ";
        cin >> row >> col;
    }

    board[row - 1][col - 1] = playerSymbol;
    noOfMoves++;

    cout << endl;
    displayBoard();
// Precondition: The board represents the current state of the game.
// Postcondition: Returns WIN, DRAW, or CONTINUE based on the board.

    status currentStatus = gameStatus();

    if (currentStatus == WIN)
    {
        cout << "Player " << playerSymbol << " wins!" << endl;
        return true;
    }

    if (currentStatus == DRAW)
    {
        cout << "The game is a draw." << endl;
        return true;
    }

    return false;
}

status ticTacToe::gameStatus()
{
    // Check rows
    for (int row = 0; row < 3; row++)
    {
        if (board[row][0] != ' ' &&
            board[row][0] == board[row][1] &&
            board[row][1] == board[row][2])
        {
            return WIN;
        }
    }

    // Check columns
    for (int col = 0; col < 3; col++)
    {
        if (board[0][col] != ' ' &&
            board[0][col] == board[1][col] &&
            board[1][col] == board[2][col])
        {
            return WIN;
        }
    }

    // Check diagonal from top-left to bottom-right
    if (board[0][0] != ' ' &&
        board[0][0] == board[1][1] &&
        board[1][1] == board[2][2])
    {
        return WIN;
    }

    // Check diagonal from top-right to bottom-left
    if (board[0][2] != ' ' &&
        board[0][2] == board[1][1] &&
        board[1][1] == board[2][0])
    {
        return WIN;
    }

    // Check for draw
    if (noOfMoves == 9)
    {
        return DRAW;
    }

    return CONTINUE;
}

void ticTacToe::reStart()
{
    for (int row = 0; row < 3; row++)
    {
        for (int col = 0; col < 3; col++)
        {
            board[row][col] = ' ';
        }
    }

    noOfMoves = 0;
}

ticTacToe::ticTacToe()
{
    for (int row = 0; row < 3; row++)
    {
        for (int col = 0; col < 3; col++)
        {
            board[row][col] = ' ';
        }
    }

    noOfMoves = 0;
}