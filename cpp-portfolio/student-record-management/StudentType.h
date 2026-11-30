#ifndef STUDENTTYPE_H
#define STUDENTTYPE_H

#include "PersonType.h"

enum StudentStatus
{
    NON_ATTENDING,
    ENROLLED,
    GRADUATED
};

class StudentType : public PersonType
{
public:
    void Initialize(
        string newName,
        DateType newBirthdate,
        int newStatus
    );

    int GetStatus() const;

    RelationType ComparedTo(StudentType& someStudent);

    DateType BirthdateIs();

    void Print();

private:
    int status;
};

typedef StudentType ItemType;

#endif