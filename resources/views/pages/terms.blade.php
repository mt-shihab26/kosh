<x-layouts.site
    title="Terms of Service"
    description="The rules for using Kosh: what it does, what it doesn't do, and what you and we are responsible for."
>
    <x-screens.legal.page
        title="Terms of Service"
        intro="These are the rules for using Kosh. By creating an account, you agree to them. If you don't agree, please don't use Kosh."
    >
        <x-screens.legal.section title="Who you are agreeing with">
            <p>
                Kosh is run by {{ config('legal.operator') }}, based in {{ config('legal.country') }}. "We" and "us" on
                this page mean them.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="service" title="What Kosh is, and isn't">
            <p>Kosh is a tool for keeping records of your own money.</p>
            <ul>
                <li>It is not a bank. It never holds or moves money, and never connects to your bank.</li>
                <li>
                    It does not give financial, tax, investment or legal advice. What you do with your money is your
                    decision.
                </li>
            </ul>
        </x-screens.legal.section>

        <x-screens.legal.section id="accuracy" title="Check the numbers">
            <p>
                Balances, budgets, reports and exchange rates depend on what was entered or imported, and they can be
                wrong or out of date. Check them against your bank or another source before you rely on them, for
                example for a tax return or a large payment.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="account" title="Your account">
            <ul>
                <li>You must be at least 18.</li>
                <li>Give an email address that is yours and that works.</li>
                <li>
                    Keep your password and devices safe. Tell us quickly if you think someone else got into your
                    account.
                </li>
            </ul>
        </x-screens.legal.section>

        <x-screens.legal.section id="content" title="Your records and files">
            <p>
                What you put into Kosh stays yours. You let us store and process it only so that Kosh can work for you.
                You are responsible for what you enter and upload, and for having the right to upload it.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="rules" title="What you may not do">
            <ul>
                <li>Break the law with Kosh, or upload illegal or harmful files.</li>
                <li>Try to get into other people's accounts or data.</li>
                <li>Overload Kosh, disrupt it or get around its limits.</li>
            </ul>
            <p>
                If you find a security problem, see the <a href="{{ route('security') }}">security page</a> for how to
                report it.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="ending" title="Closing an account">
            <p>
                You can delete your account at any time in your profile settings. Your data is then erased as the
                <a href="{{ route('privacy') }}#delete">Privacy Policy</a> describes.
            </p>
            <p>
                We can suspend or close an account that breaks these terms or puts Kosh or its users at risk. Unless the
                law or a safety risk prevents it, we tell you by email first and give you a chance to download your
                data. If we ever shut Kosh down, we give you notice and time to do the same.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="warranty" title="No guarantee">
            <p>
                Kosh is provided "as is" and "as available". As far as the law allows, we make no promise that it will
                always work, be free of errors or never lose data, and we give no implied warranties, including
                merchantability, fitness for a particular purpose and non-infringement. Download a copy of your data now
                and then.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="liability" title="Limit of liability">
            <p>
                As far as the law allows, we are not liable for indirect or consequential losses, lost profits, lost
                data, or decisions you make based on what Kosh shows. Our total liability is limited to what you paid us
                for Kosh in the 12 months before the claim.
            </p>
            <p>Some places don't allow these limits. There, they apply only as far as the law permits.</p>
        </x-screens.legal.section>

        <x-screens.legal.section id="law" title="Law and disputes">
            <p>
                These terms follow the law of {{ config('legal.governing_law') }}, and its courts settle disputes. You
                keep any consumer rights that the law where you live gives you. Please write to us first, since most
                problems can be solved that way.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section id="changes" title="Changes to these terms">
            <p>
                When these terms change, we update the date at the top. We email you about important changes before they
                take effect. If you don't agree with them, you can delete your account.
            </p>
        </x-screens.legal.section>

        <x-screens.legal.section title="Contact">
            <p>
                Questions about these terms? Write to
                <a href="mailto:{{ config('legal.email') }}">{{ config('legal.email') }}</a>.
            </p>
        </x-screens.legal.section>
    </x-screens.legal.page>
</x-layouts.site>
