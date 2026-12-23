<?php

namespace App\Support;

class Decimal
{
    /**
     * Turn a database amount, such as a sum, into a decimal string with two places.
     *
     * Null and anything that is not a finite number count as zero.
     *
     * @return numeric-string
     */
    public static function from(mixed $value): string
    {
        if (is_int($value) || (is_float($value) && is_finite($value))) {
            $value = number_format($value, 2, '.', '');
        }

        return is_string($value) && is_numeric($value) ? bcadd($value, '0', 2) : '0.00';
    }

    /**
     * Add up decimal strings with two places, zero when there are none.
     *
     * @param  iterable<numeric-string>  $values
     * @return numeric-string
     */
    public static function sum(iterable $values): string
    {
        $sum = '0.00';

        foreach ($values as $value) {
            $sum = bcadd($sum, $value, 2);
        }

        return $sum;
    }

    /**
     * Multiply an amount by a rate and round to two places, halves away from zero, so 10.005 USD at
     * a rate of 1 is 10.01. For example:
     *
     *     Decimal::multiply('100.00', '121.500000'); // "12150.00"
     *
     * @param  numeric-string  $amount
     * @param  numeric-string  $rate
     * @return numeric-string
     */
    public static function multiply(string $amount, string $rate): string
    {
        $product = bcmul($amount, $rate, 6);
        $half = str_starts_with($product, '-') ? '-0.005' : '0.005';

        return bcadd(bcadd($product, $half, 6), '0', 2);
    }

    /**
     * Divide two amounts into a rate with up to ten places. For example:
     *
     *     Decimal::rate('12300.00', '100.00'); // "123"
     *
     * @param  numeric-string  $amount
     * @param  numeric-string  $divisor
     * @return numeric-string
     */
    public static function rate(string $amount, string $divisor): string
    {
        return self::trim(bcdiv($amount, $divisor, 10));
    }

    /**
     * Remove the zeros at the end of a decimal string's places, so "125.0400" is "125.04".
     *
     * @param  numeric-string  $value
     * @return numeric-string
     */
    public static function trim(string $value): string
    {
        $places = rtrim(explode('.', $value)[1] ?? '', '0');

        return bcadd($value, '0', strlen($places));
    }
}
