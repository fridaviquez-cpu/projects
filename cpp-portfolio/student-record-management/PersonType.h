#ifndef PERSONTYPE_H
#define PERSONTYPE_H

#include <string>
#include "DateType.h"

using namespace std;

class PersonType
{
public:
    void Initialize(string newName, DateType newBirthdate);

    string NameIs();

    DateType BirthdateIs();

    RelationType ComparedTo(PersonType& somePerson);

    void Print();

private:
    string name;
    DateType birthdate;
};

#endif