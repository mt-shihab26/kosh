<x-layouts.site
    title="Privacy Policy"
    description="What Kosh stores about you, why, who can see it, how long it is kept and how to download or delete it."
>
    <x-screens.legal.page
        title="Privacy Policy"
        intro="Kosh keeps records of your money, so it holds personal information. This page says what is stored, why, and what you can do about it. We don't sell your data, show ads or track you."
    >
        <x-screens.legal.section title="Who runs Kosh">
            <p>
                Kosh is run by {{ config('legal.operator') }}, based in {{ config('legal.country') }}. For any question
                about your data, write to <a href="mailto:{{ config('legal.email') }}">{{ config('legal.email') }}</a>.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="collect" title="What we store, and why">
            <ul>
                <li>
                    <strong>Your account:</strong> name, email address, password, and any two-factor codes or passkeys
                    you set up. We use these to log you in and keep others out. Your password is stored only as a hash,
                    which can't be read back.
                </li>
                <li>
                    <strong>Your money records:</strong> accounts, balances, transactions, categories, tags, budgets,
                    recurring transactions and exchange rates. You type these in or import them, and we use them to show
                    your totals and reports. Kosh can also get daily exchange rates from a public service, which
                    receives nothing about you. Kosh never connects to your bank.
                </li>
                <li>
                    <strong>Your files:</strong> receipts, logos and other uploads. A receipt can show an address or
                    part of a card number, so check a file before you upload it.
                </li>
                <li>
                    <strong>Technical details:</strong> the IP address and browser of each login session, and your
                    timezone. We use these to keep you logged in, protect your account, show the right dates and send
                    notifications at a good time.
                </li>
                <li>
                    <strong>Your notification settings:</strong> what you want to get by push and email, and an address
                    from your browser for each device you turn push on for. We delete that address when you turn push
                    off, log out on the device or delete your account.
                </li>
                <li><strong>Your messages:</strong> what you write to us, so we can answer.</li>
            </ul>
            <p>
                We use this information only to run Kosh, keep it secure and answer you. We don't use it for
                advertising.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="sharing" title="Who else handles it">
            <p>Other Kosh users can't see your records. These companies handle data for us so that Kosh can work:</p>
            <ul>
                <li>
                    <strong>Hosting:</strong> {{ config('legal.hosting_company') }} runs the servers that store your
                    data.
                </li>
                <li>
                    <strong>Email:</strong> {{ config('legal.email_provider') }} delivers our emails: the ones about
                    your account and security, and the notifications you choose to get by email. Those can name a
                    category or account and show amounts. Amounts are left out while you hide them in Kosh.
                </li>
                <li>
                    <strong>Push notifications:</strong> only if you turn them on. Your browser's push service, run by
                    Google, Apple, Mozilla or Microsoft, delivers them. The text is encrypted, so only your device can
                    read it.
                </li>
            </ul>
            <p>
                We may also have to share information when the law requires it. We don't sell your personal information.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="location" title="Where it is stored">
            <p>
                Your data is stored in {{ config('legal.data_country') }}. If you live somewhere else, it is kept
                outside your own country.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="keep" title="How long we keep it">
            <ul>
                <li>
                    <strong>Your records and files:</strong> for as long as you have an account. Something you delete
                    goes to the trash and stays there until you delete it for good.
                </li>
                <li><strong>A deleted account:</strong> erased for good after 90 days.</li>
                <li><strong>Notifications:</strong> removed 90 days after you read them.</li>
                <li>
                    <strong>Backups:</strong> kept for up to {{ config('legal.backup_days') }} days, so erased data can
                    stay in a backup for that long.
                </li>
            </ul>
        </x-screens.legal.section>

        <x-screens.legal.section id="choices" title="See, correct and download your data">
            <ul>
                <li>
                    <strong>See and correct it:</strong> your records can be edited in Kosh, and your name and email in
                    your profile settings.
                </li>
                <li>
                    <strong>Download it:</strong> your profile settings have a complete copy of your records and files
                    in one ZIP file. You can also export only your transactions as a CSV file.
                </li>
                <li>
                    <strong>Ask us:</strong> write to
                    <a href="mailto:{{ config('legal.email') }}">{{ config('legal.email') }}</a> if you can't do
                    something yourself. We may ask you to prove the account is yours.
                </li>
            </ul>
        </x-screens.legal.section>

        <x-screens.legal.section id="delete" title="Delete your account and data">
            <p>
                Choose "Delete account" in your profile settings and confirm with your password. You lose access right
                away, and your records and files are erased for good after 90 days. Until then, your email address can't
                be used for a new account.
            </p>
            <p>
                To have it erased sooner, write to
                <a href="mailto:{{ config('legal.email') }}">{{ config('legal.email') }}</a> from your account's email
                address. Download a copy first if you want to keep your records.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="cookies" title="Cookies">
            <p>Kosh only uses cookies that make it work. There are no advertising or analytics cookies.</p>
            <ul>
                <li><strong>Session:</strong> keeps you logged in while you use Kosh.</li>
                <li><strong>Remember me:</strong> keeps you logged in for longer, only if you choose it.</li>
                <li><strong>Form protection (XSRF-TOKEN):</strong> stops other sites from sending forms as you.</li>
                <li><strong>Appearance:</strong> your light or dark theme.</li>
                <li><strong>Sidebar:</strong> whether the sidebar is open.</li>
                <li><strong>Timezone:</strong> shows dates in your local time.</li>
                <li><strong>Push device:</strong> which push address is this device's, only if you turn push on.</li>
            </ul>
        </x-screens.legal.section>

        <x-screens.legal.section id="tracking" title="Do Not Track">
            <p>
                We don't track you across other websites, and we don't let anyone else track you on Kosh. That is true
                for everyone, so a "Do Not Track" signal from your browser changes nothing.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="children" title="Children">
            <p>
                Kosh is for adults. You must be at least 18 to have an account, and we don't knowingly collect
                information from children under 13. If you think a child has signed up, tell us and we will erase the
                account.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="changes" title="Changes to this policy">
            <p>
                When this policy changes, we update the date at the top. If a change affects how we use your data, we
                email you before it takes effect.
            </p>
        </x-screens.legal.section>
    </x-screens.legal.page>
</x-layouts.site>
