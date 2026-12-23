@php
    $questions = [
        ['question' => 'Does Kosh connect to my bank?', 'answer' => 'No. You add transactions yourself or import them from a CSV file, so Kosh never asks for your bank login. It keeps records only, and it never holds or moves your money.'],
        ['question' => 'How much does it cost?', 'answer' => 'Kosh is free to use right now, with every feature included. You don\'t need a card to create an account.'],
        ['question' => 'Can I bring in my old records?', 'answer' => 'Yes, from a CSV file with up to 5,000 rows at a time. You match the columns and check a preview before anything is saved.'],
        ['question' => 'Which currencies can I use?', 'answer' => 'US dollar, Bangladeshi taka, euro, British pound, Indian rupee, Saudi riyal and UAE dirham. Each account can have its own.'],
        ['question' => 'Does it work on my phone?', 'answer' => 'Yes, in your browser. You can also add Kosh to your home screen and open it like an app.'],
        ['question' => 'Can other people see my money?', 'answer' => 'Other users can\'t see your records. Add a passkey or two-factor authentication to protect your login, and hide all amounts when someone is near.'],
        ['question' => 'Can I take my data out?', 'answer' => 'Yes. Download a complete copy of your data from your settings at any time, or export just the transactions you need as a CSV file.'],
        ['question' => 'What happens if I delete my account?', 'answer' => 'You can download a complete copy of your data first, then delete the account from your settings. You lose access right away, and your data is erased for good after 90 days.'],
        ['question' => 'Does Kosh give financial advice?', 'answer' => 'No. It shows you where your money goes, and the decisions stay with you.'],
    ];
@endphp

<section id="questions" class="mx-auto max-w-6xl scroll-mt-6 px-4 py-16 sm:px-6 sm:py-20 lg:py-28">
    <h2 class="max-w-2xl text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
        Questions, answered.
    </h2>
    <div class="mt-10 border-b">
        @foreach ($questions as $question)
            <details name="questions" class="group border-t" @if ($loop->first) open @endif>
                <summary class="[&::-webkit-details-marker]:hidden flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold transition-colors group-open:text-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    <h3>{{ $question['question'] }}</h3>
                    <svg viewBox="0 0 16 16" class="size-4 shrink-0 fill-current" aria-hidden="true">
                        <path d="M0 7H16V9H0Z" />
                        <path d="M7 0H9V16H7Z" class="group-open:hidden" />
                    </svg>
                </summary>
                <p class="max-w-3xl pb-8 leading-relaxed">{{ $question['answer'] }}</p>
            </details>
        @endforeach
    </div>
</section>
