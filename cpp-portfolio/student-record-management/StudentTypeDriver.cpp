#include "unsorted.h"

#include <iostream>
using namespace std;

int main()
{
    StudentType student1;
    StudentType student2;
    StudentType student3;

    DateType student1DOB;
    DateType student2DOB;
    DateType student3DOB;

    student1DOB.Initialize(7, 15, 1978);
    student2DOB.Initialize(6, 23, 1980);
    student3DOB.Initialize(3, 4, 1945);

    student1.Initialize(
        "Ivan",
        student1DOB,
        ENROLLED
    );

    student2.Initialize(
        "Jim",
        student2DOB,
        GRADUATED
    );

    student3.Initialize(
        "Billy",
        student3DOB,
        NON_ATTENDING
    );

    UnsortedType classList;

    classList.PutItem(student1);
    classList.PutItem(student2);

    cout << "Compare student1 to student1: "
         << student1.ComparedTo(student1)
         << endl;

    cout << "Compare student1 to student2: "
         << student1.ComparedTo(student2)
         << endl;

    cout << "Print list 0:" << endl;

    classList.ResetList();
    classList.Print();

    cout << "Print list 1:" << endl;

    classList.DeleteItem(student1);
    classList.ResetList();
    classList.Print();

    cout << "Print list 2:" << endl;

    classList.PutItem(student3);
    classList.ResetList();
    classList.Print();

    cout << "Print list 3:" << endl;

    classList.DeleteItem(student2);
    classList.DeleteItem(student3);
    classList.ResetList();
    classList.Print();

    return 0;
}