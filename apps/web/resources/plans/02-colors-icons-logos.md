# Colors, icons and logos for accounts and categories

Give each account and category a color and an icon, or an uploaded logo instead of the icon, so they are easy to tell apart in lists, pickers and charts.

## Data

- `php artisan make:migration add_appearance_to_accounts_table --table=accounts`, and the same for `categories`. Each table gets:
    - `color`: nullable string, a key from a fixed palette.
    - `icon`: nullable string, a key from a curated icon list.
    - `logo_path`: nullable string, the stored file path.
- `php artisan make:enum Color` with about 12 palette keys (slate, red, orange, amber, green, emerald, teal, sky, blue, indigo, violet, pink). Use palette keys rather than free hex values, so every color stays readable in light and dark mode. Mirror it as `TColor` in `types/enums.d.ts`.
- `php artisan make:enum Icon` with a curated set of Remix icon keys (wallet, bank, cash, card, mobile, food, home, transport, health, education, shopping, gift, salary, business, bills, travel, …). Mirror it as `TIcon`, with a map from each key to its `@remixicon/react` component.
- Add `color` and `icon` to the `#[Fillable]` lists and casts on `Account` and `Category`, and add `color`/`icon` to `config/defaults` so new users start with colored default accounts and categories.

## Logo upload

- Validate as `image`, `mimes:png,jpg,jpeg,webp`, `max:1024`. Leave out SVG, because uploaded SVG can carry scripts.
- Store on the `public` disk under `logos/{user_id}/` (needs `php artisan storage:link`). Expose a `logo_url` accessor (`Storage::url`).
- Delete the old file when the logo is replaced or removed, and when the account or category is deleted.
- Show logos square with `object-cover`. Resizing on upload would need a new image library, which needs approval.
- Inertia file uploads go as multipart, and PHP doesn't parse multipart `PATCH` bodies. Send the update as `post` with `_method: "patch"` (or `forceFormData`).

## Display

- A shared `EntityAvatar` in `components/elements/`: show the logo if there is one, else the icon, else the current default (`RiWallet3Line` for accounts, `RiPriceTag3Line` for categories), on a tinted background in the chosen color.
- Use it on `accounts/index` and `accounts/show`, `categories/index` and `categories/show`, the account and category pickers, the transaction rows (index, show, dashboard recent transactions), and the dashboard's top spending.
- Use the category color for the top spending share bars, and later for the report charts.

## Forms

- Add to the account and category create and edit forms:
    - A color picker: a row of swatches as a radio group, plus "None".
    - An icon picker: a grid of icons in a dialog, with a search box.
    - A logo upload with preview and remove. Choosing a logo hides the icon picker.
- Validate `color` and `icon` with `Rule::enum(Color::class)` and `Rule::enum(Icon::class)`, nullable.

## Open questions

- Should a subcategory with no color or icon inherit its parent's?
- Should transaction rows show the category's avatar in place of the income/expense arrow, or next to it?
