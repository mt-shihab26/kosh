<x-layouts.site title="Contact" description="How to reach the people who run Kosh about support, privacy or security.">
    <x-screens.legal.page
        title="Contact"
        intro="One email address for everything. Say what you need in the subject line so it reaches the right place."
        :updated="false"
    >
        <x-screens.legal.section title="Email">
            <p class="text-xl font-semibold"><x-screens.legal.detail name="email" /></p>
            <p>
                Kosh is run by <x-screens.legal.detail name="operator" />, based in
                <x-screens.legal.detail name="country" />.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section title="What to write about">
            <ul>
                <li>
                    <strong>Help:</strong> say what you were doing and what happened. A screenshot helps, but hide your
                    amounts first.
                </li>
                <li>
                    <strong>Your data:</strong> write from your account's email address. The
                    <a href="{{ route('privacy') }}#choices">Privacy Policy</a> says what you can do yourself.
                </li>
                <li>
                    <strong>Security:</strong> see the <a href="{{ route('security') }}#report">security page</a> for
                    what to include.
                </li>
            </ul>
            <p>Never send us your password, recovery codes or full card numbers. We will never ask for them.</p>
        </x-screens.legal.section>
    </x-screens.legal.page>
</x-layouts.site>
