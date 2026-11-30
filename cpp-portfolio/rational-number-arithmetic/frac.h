#ifndef FRAC_H
#define FRAC_H

#include <iostream>

class FractionType
{
public:
    // Class invariant:
    // The denominator is always positive and never zero.
    // Fractions are stored in lowest terms after initialization
    // and after every arithmetic operation.

    void Initialize(int numerator, int denominator);
    // Function: Initializes the fraction
    // Pre: denominator must not be zero
    // Post: numerator and denominator are stored and fraction
    //       is reduced to lowest terms

    int NumeratorIs() const;
    // Function: Returns the numerator
    // Pre: Fraction has been initialized
    // Post: numerator is returned

    int DenominatorIs() const;
    // Function: Returns the denominator
    // Pre: Fraction has been initialized
    // Post: denominator is returned

    bool IsZero() const;
    // Function: Determines whether the fraction equals zero
    // Pre: Fraction has been initialized
    // Post: Returns true if numerator is zero

    bool IsNotProper() const;
    // Function: Determines whether fraction is improper
    // Pre: Fraction has been initialized
    // Post: Returns true if absolute numerator is greater
    //       than or equal to absolute denominator

    int ConvertToProper();
    // Function: Converts an improper fraction into a whole
    //       number and remaining fractional part
    // Pre: Fraction has been initialized and is improper
    // Post: Whole-number portion is returned and num stores
    //       the remaining numerator

    void reduce();
    // Function: Reduces the fraction to lowest terms
    // Pre: denominator is not zero
    // Post: numerator and denominator have no common factor
    //       greater than 1 and denominator is positive

    void print() const;
    // Function: Displays the fraction
    // Pre: Fraction has been initialized
    // Post: Fraction is displayed as numerator/denominator

    FractionType operator+(const FractionType& other) const;
    // Function: Adds two fractions
    // Pre: Both fractions have valid nonzero denominators
    // Post: A new reduced FractionType containing the sum is returned

    FractionType operator-(const FractionType& other) const;
    // Function: Subtracts two fractions
    // Pre: Both fractions have valid nonzero denominators
    // Post: A new reduced FractionType containing the difference is returned

    FractionType operator*(const FractionType& other) const;
    // Function: Multiplies two fractions
    // Pre: Both fractions have valid nonzero denominators
    // Post: A new reduced FractionType containing the product is returned

    FractionType operator/(const FractionType& other) const;
    // Function: Divides two fractions
    // Pre: Both fractions have valid denominators and other is not zero
    // Post: A new reduced FractionType containing the quotient is returned

    // Creative Final Feature: comparison operators

    bool operator==(const FractionType& other) const;
    // Function: Tests whether two fractions are equal
    // Pre: Both fractions have been initialized
    // Post: Returns true if fractions have equal values

    bool operator!=(const FractionType& other) const;
    // Function: Tests whether two fractions are not equal
    // Pre: Both fractions have been initialized
    // Post: Returns true if fractions have different values

    bool operator<(const FractionType& other) const;
    // Function: Tests whether this fraction is less than another
    // Pre: Both fractions have been initialized
    // Post: Returns true if this fraction is smaller

    bool operator>(const FractionType& other) const;
    // Function: Tests whether this fraction is greater than another
    // Pre: Both fractions have been initialized
    // Post: Returns true if this fraction is larger

    bool operator<=(const FractionType& other) const;
    // Function: Tests whether this fraction is less than or equal to another
    // Pre: Both fractions have been initialized
    // Post: Returns true if this fraction is less than or equal to other

    bool operator>=(const FractionType& other) const;
    // Function: Tests whether this fraction is greater than or equal to another
    // Pre: Both fractions have been initialized
    // Post: Returns true if this fraction is greater than or equal to other

private:
    int num;
    int denom;
};

std::ostream& operator<<(std::ostream& output, const FractionType& fraction);
// Function: Outputs a fraction using <<
/* Pre: Fraction has been initialized
   Post: Fraction is written to output as numerator/denominator */

#endif