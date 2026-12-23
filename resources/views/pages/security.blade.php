<x-layouts.site
    title="Security"
    description="How Kosh protects your records, what you can do, and how to report a security problem."
>
    <x-screens.legal.page
        title="Security"
        intro="Your records say a lot about you. This is how Kosh protects them, and what you can do to help."
    >
        <x-screens.legal.section title="What Kosh does">
            <ul>
                <li><strong>No bank login:</strong> Kosh never asks for it, so it can't be stolen from here.</li>
                <li><strong>Passwords:</strong> stored only as a hash, which can't be read back.</li>
                <li>
                    <strong>Private files:</strong> receipts and other uploads open only for the account that owns them.
                </li>
                <li><strong>Limited login attempts:</strong> repeated wrong passwords are blocked for a while.</li>
                <li>
                    <strong>Protected changes:</strong> changing your email address or deleting your account needs your
                    password.
                </li>
            </ul>
            <p>No service can promise perfect security. If a leak affects your data, we will tell you.</p>
        </x-screens.legal.section>

        <x-screens.legal.section title="What you can do">
            <ul>
                <li>Use a password you don't use anywhere else.</li>
                <li>
                    Add a passkey or two-factor authentication in your security settings, and keep your recovery codes
                    somewhere safe.
                </li>
                <li>Log out on devices you share, and hide amounts when someone is near.</li>
            </ul>
        </x-screens.legal.section>

        <x-screens.legal.section id="report" title="Report a security problem">
            <p>
                Write to <a href="mailto:{{ config('legal.email') }}">{{ config('legal.email') }}</a> with "Security" in
                the subject. Say what you found and how to repeat it.
            </p>
            <p>
                Please test only with your own account, don't open or change other people's data, and give us time to
                fix the problem before you make it public.
            </p>
        </x-screens.legal.section>
    </x-screens.legal.page>
</x-layouts.site>
