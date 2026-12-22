<?php

namespace App\Support;

use RuntimeException;

class CsvFile
{
    /**
     * Create a new class instance.
     *
     * @param  array<int, string>  $header
     * @param  array<int, array<int, string>>  $rows  The rows keyed by their row number in the file, where the header is row 1.
     */
    public function __construct(public readonly array $header, public readonly array $rows) {}

    /**
     * Read a CSV file whose first row holds the column names.
     *
     * The delimiter is whichever of comma, semicolon, tab or pipe the first row has most of. A
     * byte order mark is dropped, a file that isn't UTF-8 is read as Windows-1252, every value
     * is trimmed and blank rows are left out.
     */
    public static function read(string $path): self
    {
        $contents = preg_replace('/^\xEF\xBB\xBF/', '', (string) file_get_contents($path)) ?? '';

        if (! mb_check_encoding($contents, 'UTF-8')) {
            $contents = mb_convert_encoding($contents, 'UTF-8', 'Windows-1252');
        }

        $firstLine = strtok($contents, "\r\n") ?: '';
        $delimiter = collect([',', ';', "\t", '|'])->sortByDesc(fn (string $candidate): int => substr_count($firstLine, $candidate))->first();

        $stream = fopen('php://temp', 'r+');

        if ($stream === false) {
            throw new RuntimeException('The CSV file could not be read.');
        }

        fwrite($stream, $contents);
        rewind($stream);

        $header = null;
        $rows = [];
        $number = 0;

        while (($fields = fgetcsv($stream, null, $delimiter, '"', '')) !== false) {
            $number++;
            $fields = array_map(fn (?string $field): string => trim((string) $field), $fields);

            if (implode('', $fields) === '') {
                continue;
            }

            if ($header === null) {
                $header = $fields;

                continue;
            }

            $rows[$number] = $fields;
        }

        fclose($stream);

        return new self($header ?? [], $rows);
    }
}
