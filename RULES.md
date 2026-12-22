# Tests

- Do not write, add or update tests until the user explicitly asks for them. This overrides the Boost "Test Enforcement" and Pest rules below.

# Local Environment Notes

- `composer run dev` (which runs `bun run dev` / Vite alongside `php artisan serve`) is always running in this environment. Do not run `bun run build` to check that a frontend change works — the dev server already serves the latest code via Vite HMR. Only run `bun run build` if the user explicitly asks for a production build.
- Do not run code formatters, for either PHP or TypeScript/JavaScript — this includes `vendor/bin/pint` and `bunx prettier`/`bun run format`. This overrides the Boost "Laravel Pint Code Formatter" rule elsewhere in this file. Only run a formatter if the user explicitly asks for it. (Type-checking with `bun run lint`/`tsc` is unaffected — that's not formatting.)
- Do not use Python (e.g. `python3 - <<EOF` scripts) to edit or generate files. Use Bash (sed, heredocs, etc.) or the Edit/Write tools instead.

## Generating Files

- Create files with `php artisan make:*` commands whenever one exists, never by writing a new file by hand. Run `php artisan list make` to see them all. Always pass `--no-interaction`.
    - Models together with their migration and factory: `php artisan make:model X -mf` (add `-c`/`-r` for a controller, `-s` for a seeder).
    - Migrations: `php artisan make:migration create_x_table`, or `--table=<table>` to change an existing table.
    - Controllers: `php artisan make:controller Admin/XController`.
    - Tests: `php artisan make:test --pest Http/Controllers/Admin/XControllerTest` (add `--unit` for unit tests).
    - Also `make:enum`, `make:request`, `make:class`, `make:job`, `make:notification`, `make:mail`, `make:command`, `make:middleware`, `make:policy`, `make:rule`, `make:seeder`, `make:factory`.
- After generating, fill in the generated file. Only write a file by hand when no artisan command exists for it, such as frontend `.tsx` files.
