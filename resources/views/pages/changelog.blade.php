@php
    $days = config('changelog');
@endphp

<x-layouts.site title="Changelog" description="What is new in Kosh: every feature and improvement, newest first.">
    <div class="mx-auto max-w-6xl px-4 pt-16 pb-28 sm:px-6 sm:pb-36 lg:pt-24 lg:pb-44">
        <h1 class="text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">What's new in Kosh</h1>
        <p class="mt-6 max-w-2xl text-lg leading-relaxed">New features and improvements, newest first.</p>

        <div class="mt-10 lg:mt-16 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
            <nav
                id="changelog-dates"
                aria-label="Changelog dates"
                class="sticky top-0 z-10 -mx-4 overflow-x-auto border-b bg-background [scrollbar-width:none] sm:-mx-6 lg:top-8 lg:mx-0 lg:max-h-[calc(100dvh-4rem)] lg:self-start lg:overflow-y-auto lg:border-b-0"
            >
                <ul class="flex w-max gap-6 px-4 sm:px-6 lg:block lg:w-auto lg:border-l lg:px-0">
                    @foreach ($days as $date => $changes)
                        <li>
                            <a
                                href="#{{ $date }}"
                                @if ($loop->first) aria-current="true" @endif
                                class="block border-b-2 border-transparent py-4 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=true]:border-primary aria-[current=true]:text-primary lg:-ml-px lg:border-b-0 lg:border-l-2 lg:py-2.5 lg:pl-4"
                            >{{ \Illuminate\Support\Carbon::parse($date)->format('M j, Y') }}</a>
                        </li>
                    @endforeach
                </ul>
            </nav>

            <div class="min-w-0">
                @foreach ($days as $date => $changes)
                    <section
                        id="{{ $date }}"
                        data-changelog-day
                        class="scroll-mt-14 border-t-2 border-foreground py-8 not-first:mt-4 first:border-t-0 lg:scroll-mt-8 lg:py-10 lg:first:border-t-2"
                    >
                        <h2 class="text-2xl font-bold tracking-tight">
                            <time datetime="{{ $date }}">{{ \Illuminate\Support\Carbon::parse($date)->format('F j, Y') }}</time>
                        </h2>
                        <div class="mt-6 grid gap-x-12 gap-y-8 sm:grid-cols-2">
                            @foreach ($changes as $change)
                                <div>
                                    <h3 class="text-lg font-semibold">{{ $change['title'] }}</h3>
                                    <p class="mt-2 leading-relaxed text-muted-foreground">{{ $change['text'] }}</p>
                                </div>
                            @endforeach
                        </div>
                    </section>
                @endforeach
            </div>
        </div>
    </div>

    <script>
        (function () {
            const nav = document.getElementById('changelog-dates');
            const days = [...document.querySelectorAll('[data-changelog-day]')];
            let currentId = days[0]?.id;

            const update = () => {
                const isAtBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
                const day = isAtBottom
                    ? days.at(-1)
                    : (days.findLast((section) => section.getBoundingClientRect().top <= 120) ?? days[0]);

                if (!day || day.id === currentId) {
                    return;
                }

                currentId = day.id;
                nav.querySelector('[aria-current]')?.removeAttribute('aria-current');

                const link = nav.querySelector(`a[href="#${day.id}"]`);
                link.setAttribute('aria-current', 'true');
                nav.scrollLeft = link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2;
            };

            window.addEventListener('scroll', update, { passive: true });
            update();
        })();
    </script>
</x-layouts.site>
