#ifndef DATETYPE_H
#define DATETYPE_H

#include <string>
using namespace std;

enum RelationType {LESS, EQUAL, GREATER};

class DateType
{
public:
    void Initialize(int newMonth, int newDay, int newYear);

    int GetMonth() const;
    int GetYear() const;
    int GetDay() const;

    string GetMonthAsString() const;

    DateType Adjust(int daysAway) const;

    RelationType ComparedTo(DateType someDate) const;

private:
    int year;
    int month;
    int day;
};

#endif