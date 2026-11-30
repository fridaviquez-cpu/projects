// Implementation file for class FractionType

#include "frac.h"
#include <cstdlib>
#include <stdexcept>


void FractionType::Initialize(int numerator, int denominator)
{
    if (denominator == 0)
    {
        throw std::invalid_argument("Denominator cannot be zero.");
    }

    num = numerator;
    denom = denominator;

    reduce();
}


int FractionType::NumeratorIs() const
{
    return num;
}


int FractionType::DenominatorIs() const
{
    return denom;
}


bool FractionType::IsZero() const
{
    return (num == 0);
}


bool FractionType::IsNotProper() const
{
    return (std::abs(num) >= std::abs(denom));
}


int FractionType::ConvertToProper()
{
    int result;

    result = num / denom;
    num = num % denom;

    return result;
}


// Reduces a fraction to lowest terms
void FractionType::reduce()
{
    // Keep the negative sign in the numerator
    if (denom < 0)
    {
        num = -num;
        denom = -denom;
    }

    // Store zero as 0/1
    if (num == 0)
    {
        denom = 1;
        return;
    }

    int a = std::abs(num);
    int b = std::abs(denom);

    // Euclidean algorithm to find GCD
    while (b != 0)
    {
        int remainder = a % b;
        a = b;
        b = remainder;
    }

    int greatestCommonDivisor = a;

    num = num / greatestCommonDivisor;
    denom = denom / greatestCommonDivisor;
}


// Displays the fraction
void FractionType::print() const
{
    std::cout << num << "/" << denom;
}


// Addition operator
FractionType FractionType::operator+(const FractionType& other) const
{
    FractionType result;

    result.num = (num * other.denom) + (other.num * denom);
    result.denom = denom * other.denom;

    result.reduce();

    return result;
}


// Subtraction operator
FractionType FractionType::operator-(const FractionType& other) const
{
    FractionType result;

    result.num = (num * other.denom) - (other.num * denom);
    result.denom = denom * other.denom;

    result.reduce();

    return result;
}


// Multiplication operator
FractionType FractionType::operator*(const FractionType& other) const
{
    FractionType result;

    result.num = num * other.num;
    result.denom = denom * other.denom;

    result.reduce();

    return result;
}


// Division operator
FractionType FractionType::operator/(const FractionType& other) const
{
    if (other.num == 0)
    {
        throw std::invalid_argument("Cannot divide by zero.");
    }

    FractionType result;

    result.num = num * other.denom;
    result.denom = denom * other.num;

    result.reduce();

    return result;
}


// Creative Final Feature
// Comparison operators

bool FractionType::operator==(const FractionType& other) const
{
    return num == other.num && denom == other.denom;
}


bool FractionType::operator!=(const FractionType& other) const
{
    return !(*this == other);
}


bool FractionType::operator<(const FractionType& other) const
{
    return (num * other.denom) < (other.num * denom);
}


bool FractionType::operator>(const FractionType& other) const
{
    return other < *this;
}


bool FractionType::operator<=(const FractionType& other) const
{
    return !(*this > other);
}


bool FractionType::operator>=(const FractionType& other) const
{
    return !(*this < other);
}


// Output operator
std::ostream& operator<<(std::ostream& output, const FractionType& fraction)
{
    output << fraction.NumeratorIs()
           << "/"
           << fraction.DenominatorIs();

    return output;
}