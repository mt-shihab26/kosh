<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Console\ServeCommand;
use Illuminate\Foundation\DevCommands;
use Illuminate\Http\Request;
use Illuminate\Mail\Markdown;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use InvalidArgumentException;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureSearch();
        $this->configureMail();
        $this->configureImportLimits();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        DevCommands::inline();

        if (app()->isLocal()) {
            ServeCommand::$passthroughVariables[] = 'STATIC_PHP_PREFIX';
        }

        Date::use(CarbonImmutable::class);

        Inertia::disableSsr(fn (): bool => Vite::isRunningHot());

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => ! app()->environment(['local', 'testing'])
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    /**
     * Show the user's own text in emails as it is. An imported description could hold Markdown, such as
     * a link to another site, which would otherwise become a real link.
     */
    protected function configureMail(): void
    {
        Markdown::withSecuredEncoding();
    }

    /**
     * Limit how often a user can import a file, and upload one to read its columns or preview it. The
     * import page shows the message under the file.
     */
    protected function configureImportLimits(): void
    {
        RateLimiter::for('imports', fn (Request $request): Limit => Limit::perHour(config()->integer('limits.imports_per_hour'))
            ->by($request->user()?->id)
            ->response(fn () => throw ValidationException::withMessages(['file' => __('You have imported a lot of files. Try again in an hour.')])));

        RateLimiter::for('import-previews', fn (Request $request): Limit => Limit::perMinute(config()->integer('limits.import_previews_per_minute'))
            ->by($request->user()?->id)
            ->response(fn () => throw ValidationException::withMessages(['file' => __('Too many tries. Wait a minute, then try again.')])));
    }

    /**
     * Add whereContains and orWhereContains, which match a column that contains the search text.
     *
     * Unlike whereLike with "%{$search}%", a % or _ in the search matches itself rather than any
     * text, and the match ignores case on every database. The escape character is ! rather than a
     * backslash, which MySQL would read as an escape inside the string literal.
     *
     * The column goes into raw SQL, so only the columns the app searches (name and description)
     * are allowed, each written out in full; any other column throws.
     */
    protected function configureSearch(): void
    {
        EloquentBuilder::macro('whereContains', function (string $column, string $search, string $boolean = 'and'): EloquentBuilder {
            /** @var EloquentBuilder<Model> $this */
            $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($search));

            $sql = match ($column) {
                'name' => "lower(name) like ? escape '!'",
                'description' => "lower(description) like ? escape '!'",
                default => throw new InvalidArgumentException("Searching the {$column} column isn't supported."),
            };

            return $this->whereRaw($sql, ["%{$escaped}%"], $boolean);
        });

        EloquentBuilder::macro('orWhereContains', function (string $column, string $search): EloquentBuilder {
            /** @var EloquentBuilder<Model> $this */
            return $this->whereContains($column, $search, 'or');
        });
    }
}
