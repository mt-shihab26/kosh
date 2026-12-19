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
}
