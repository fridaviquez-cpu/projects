/*
Creative Final Feature Documentation

1. What does your feature do?

My Creative Final Feature adds comparison operators to FractionType.
The program can compare two fractions using ==, !=, <, >, <=, and >=.
For example, the program can determine whether 1/2 is less than 3/4.


2. What concept from your AI Learning Query did it use?

My feature uses const member functions and const references. During my
AI Learning Query, I learned that an operation such as comparing two
fractions should not modify either fraction. I therefore passed the
other FractionType as a const reference and made the comparison
operators const member functions.


3. What did you try that did not work?

At first I tried adding fractions by adding the two numerators and
adding the two denominators. I realized that this gives the wrong
mathematical answer because fractions need a common denominator.
I also originally tried reducing a fraction by dividing the numerator
by the denominator, but that changed the value of the fraction instead
of reducing it.


4. What would you do next if you had another week?

If I had another week, I would add mixed-mode arithmetic so a fraction
could be used directly with an integer. For example, I would like both
fraction + 2 and 2 + fraction to work.
*/


#include <iostream>
#include "frac.h"

int main()
{
    FractionType one;
    FractionType two;

    one.Initialize(2, 3);
    two.Initialize(4, 5);

    std::cout << "Fraction 1: ";
    one.print();
    std::cout << std::endl;

    std::cout << "Fraction 2: ";
    two.print();
    std::cout << std::endl;


    // Test operator+
    FractionType sum = one + two;

    std::cout << "\nAddition: ";
    one.print();
    std::cout << " + ";
    two.print();
    std::cout << " = ";
    sum.print();
    std::cout << std::endl;


    // Test operator-
    FractionType difference = one - two;

    std::cout << "Subtraction: ";
    one.print();
    std::cout << " - ";
    two.print();
    std::cout << " = ";
    difference.print();
    std::cout << std::endl;


    // Test operator*
    FractionType product = one * two;

    std::cout << "Multiplication: ";
    one.print();
    std::cout << " * ";
    two.print();
    std::cout << " = ";
    product.print();
    std::cout << std::endl;


    // Test operator/
    FractionType quotient = one / two;

    std::cout << "Division: ";
    one.print();
    std::cout << " / ";
    two.print();
    std::cout << " = ";
    quotient.print();
    std::cout << std::endl;


    // Test reduction required by the lab
    FractionType x;
    FractionType y;

    x.Initialize(1, 3);
    y.Initialize(2, 3);

    FractionType z = x + y;

    std::cout << "\nReduction test:" << std::endl;
    std::cout << x << " + " << y << " = " << z << std::endl;


    FractionType g;
    g.Initialize(15, 20);

    std::cout << "15/20 reduced = " << g << std::endl;


    // Professor's sample calculation: 3/5 + 5/6
    FractionType fraction1;
    FractionType fraction2;

    fraction1.Initialize(3, 5);
    fraction2.Initialize(5, 6);

    FractionType fractionSum = fraction1 + fraction2;

    std::cout << "\nProfessor sample:" << std::endl;
    std::cout << fraction1 << " + "
              << fraction2 << " = "
              << fractionSum << std::endl;


    // Creative Final Feature tests
    FractionType comparison1;
    FractionType comparison2;

    comparison1.Initialize(1, 2);
    comparison2.Initialize(3, 4);

    std::cout << "\nCreative Final Feature - Comparisons:"
              << std::endl;

    std::cout << comparison1 << " == "
              << comparison2 << ": "
              << (comparison1 == comparison2)
              << std::endl;

    std::cout << comparison1 << " != "
              << comparison2 << ": "
              << (comparison1 != comparison2)
              << std::endl;

    std::cout << comparison1 << " < "
              << comparison2 << ": "
              << (comparison1 < comparison2)
              << std::endl;

    std::cout << comparison1 << " > "
              << comparison2 << ": "
              << (comparison1 > comparison2)
              << std::endl;

    std::cout << comparison1 << " <= "
              << comparison2 << ": "
              << (comparison1 <= comparison2)
              << std::endl;

    std::cout << comparison1 << " >= "
              << comparison2 << ": "
              << (comparison1 >= comparison2)
              << std::endl;


    return 0;
}