# Launch day

What to check once Kosh is live on its real domain over `https`. None of it can be tested on `localhost`.

- [ ] **Search engines:** open `/robots.txt` and `/sitemap.xml` on the live site, then submit the sitemap in Google Search Console.
    - Both should show the real domain, not `localhost`.
    - If `/robots.txt` gives a 404, remove the `location = /robots.txt` line from the nginx config. It is a route, not a file.
- [ ] **Link preview:** share a link on WhatsApp and check that the card shows the logo, the title and the description.
- [ ] **Installed app:** install Kosh on a real iPhone and a real Android phone.
    - Check the icon, that it opens without browser bars, and that login stays after closing it.
    - Turn on airplane mode and open it: the "You're offline" page should show.
- [ ] **Secure connection:** open the site with `http://` and check that it moves to `https://`.
    - The web server has to do this redirect. The app's `Strict-Transport-Security` header only works after a first visit over `https`.
