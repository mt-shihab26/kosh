# Colors, icons and logos for accounts and categories

Give each account and category a color and an icon, or an uploaded logo instead of the icon, so they are easy to tell apart in lists, pickers and charts.

Logos are stored through a general `files` table. It records every uploaded file in storage and attaches each one to a model with a polymorphic relation, so transaction attachments (plan 01, section 7) can use it too.

## Data

- `php artisan make:migration add_appearance_to_accounts_table --table=accounts`, and the same for `categories`. Each table gets:
    - `color`: nullable string, a key from a fixed palette.
    - `icon`: nullable string, a key from a curated icon list.
- `php artisan make:enum Color` with about 12 palette keys (slate, red, orange, amber, green, emerald, teal, sky, blue, indigo, violet, pink). Use palette keys rather than free hex values, so every color stays readable in light and dark mode. Mirror it as `TColor` in `types/enums.d.ts`.
- `php artisan make:enum Icon` with a curated set of Remix icon keys (wallet, bank, cash, card, mobile, food, home, transport, health, education, shopping, gift, salary, business, bills, travel, …). Mirror it as `TIcon`, with a map from each key to its `@remixicon/react` component.
- Add `color` and `icon` to the `#[Fillable]` lists and casts on `Account` and `Category`, and add `color`/`icon` to `config/defaults` so new users start with colored default accounts and categories.
- Logos have no column. They live in the `files` table below, as `$account->logo` and `$category->logo`.

## Files table

`php artisan make:model File -mf`

| Column           | Type                      | Notes                                                       |
| ---------------- | ------------------------- | ----------------------------------------------------------- |
| `id`             | uuid                      |                                                             |
| `user_id`        | foreignUuid               | cascade on delete; the owner, for access checks             |
| `fileable`       | `uuidMorphs('fileable')`  | `fileable_type` + `fileable_id`; every model uses UUIDs     |
| `collection`     | string                    | the file's role on the model: `logo`, `attachment`, …       |
| `disk`           | string                    | `local` for now, so S3 can come later without a migration   |
| `path`           | string                    | `files/{user_id}/{id}.{extension}`, never the original name |
| `name`           | string                    | the original file name, for display and downloads           |
| `mime_type`      | string                    |                                                             |
| `extension`      | string                    |                                                             |
| `size`           | unsignedBigInteger        | bytes                                                       |
| `checksum`       | string(64)                | sha256, to spot duplicates                                  |
| `width`/`height` | unsignedInteger, nullable | images only                                                 |
| `timestamps`     |                           |                                                             |

Index `(fileable_type, fileable_id, collection)` and `user_id`.

- `php artisan make:enum FileCollection` (`Logo`, `Attachment`), and cast `collection` to it.
- Register a morph map with `Relation::enforceMorphMap(['account' => Account::class, 'category' => Category::class, 'transaction' => Transaction::class])` in `AppServiceProvider`. The database then stores short aliases instead of class names, and a request can only attach files to these models.
- The model is called `File`, so import it with an alias anywhere the `File` facade is also used.

### Relations

- `File::fileable(): MorphTo`, `File::user(): BelongsTo`.
- `Account`, `Category` and `Transaction` get `files(): MorphMany`. Accounts and categories also get `logo(): MorphOne` (`->where('collection', FileCollection::Logo)`), and transactions get `attachments(): MorphMany`.
- In `File`'s `deleted` event, delete the stored file from its disk.
- Morph relations have no foreign key to cascade, so in the `deleting` event of `Account`, `Category` and `Transaction`, delete their files one by one so the `File` event runs.
- When a user is deleted, the `user_id` cascade removes the rows without running events, so also delete the user's folder `files/{user_id}` from the disk.

### Storage and access

- Store every file on the private `local` disk. Receipts and statements are financial documents and shouldn't sit at a guessable public URL.
- Serve files through `GET /files/{file}` (`files.show`). It checks that `file.user_id` is the current user, then streams the file:
    - images and PDFs `inline`, so they can be previewed;
    - everything else as a download (`Content-Disposition: attachment`);
    - always with `X-Content-Type-Options: nosniff`.
- Give `File` a `url` accessor that returns `route('files.show', $file)`, so the frontend never builds paths itself.

### Uploading

- `FileController` with `store` and `destroy` (`POST /files`, `DELETE /files/{file}`), plus `show` above.
- `StoreFileRequest` takes `file`, `fileable_type` (a morph map alias), `fileable_id` and `collection`. It checks that the fileable model exists and belongs to the user.
- Validation depends on the collection:
    - `logo`: `image`, `mimes:png,jpg,jpeg,webp`, `max:1024`. Leave out SVG, because uploaded SVG can carry scripts. One per model: uploading a new logo replaces and deletes the old one.
    - `attachment`: any type, `max:20480`. Because non-image, non-PDF files are only served as downloads, other types are safe to accept.
- Work out `mime_type`, `size`, `checksum` and the image size on the server from the upload, never from what the client sends.
- Uploads are multipart, so send them with `useForm` (it reports progress), with `post`.

### Cleanup

- A scheduled `files:prune` command (`make:command`) that deletes rows whose `fileable` no longer exists, and files on the disk with no row.

## Display

- A shared `EntityAvatar` in `components/elements/`: show the logo (`logo.url`) if there is one, else the icon, else the current default (`RiWallet3Line` for accounts, `RiPriceTag3Line` for categories), on a tinted background in the chosen color. Show logos square with `object-cover`.
- Use it on `accounts/index` and `accounts/show`, `categories/index` and `categories/show`, the account and category pickers, the transaction rows (index, show, dashboard recent transactions), and the dashboard's top spending.
- Use the category color for the top spending share bars, and later for the report charts.

## Forms

- Add to the account and category create and edit forms:
    - A color picker: a row of swatches as a radio group, plus "None".
    - An icon picker: a grid of icons in a dialog, with a search box.
    - A logo upload with preview and remove. Choosing a logo hides the icon picker.
- Validate `color` and `icon` with `Rule::enum(Color::class)` and `Rule::enum(Icon::class)`, nullable.
- Shared upload components in `components/elements/`, also for transaction attachments later:
    - `FileUpload`: drag and drop or browse, a progress bar, and validation errors.
    - `FileList` and `FileItem`: a thumbnail for images, a type icon otherwise, name and size (add `formatFileSize` to `lib/formats.ts`), plus download and delete with a confirm dialog.
- Add `TFile` to `types/models.d.ts`.

## Open questions

- Should a subcategory with no color or icon inherit its parent's?
- Should transaction rows show the category's avatar in place of the income/expense arrow, or next to it?
- Should each user have a storage limit, and should it show in settings?
- Should we keep image thumbnails? That needs an image library, which is a new dependency and needs approval.
- Should the same upload be allowed on several models (checksum match → reuse the stored file), or always be stored again?
