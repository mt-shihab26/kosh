# Colors, icons and logos for accounts and categories

Each account and category gets a color and an icon, or an uploaded logo. Logos are stored in a general `files` table, attached to models with a morph relation, which transaction attachments can reuse later.

## Data

- Migration adding `color` and `icon` (nullable strings) to `accounts` and `categories`.
- `Color` enum: about 12 palette keys (slate, red, orange, amber, green, emerald, teal, sky, blue, indigo, violet, pink). Palette keys, not hex, so colors work in light and dark mode.
- `Icon` enum: curated Remix icon keys (wallet, bank, cash, card, food, home, transport, health, shopping, salary, bills, travel, …).
- Mirror both as `TColor` and `TIcon` in `types/enums.d.ts`, with a map from icon key to component.
- Add `color`/`icon` to fillable, casts and `config/defaults`.

## Files table

`php artisan make:model File -mf`

| Column                           | Notes                                       |
| -------------------------------- | ------------------------------------------- |
| `id`                             | uuid                                        |
| `user_id`                        | owner, cascade on delete                    |
| `fileable`                       | `uuidMorphs('fileable')`                    |
| `collection`                     | `FileCollection` enum: `logo`, `attachment` |
| `disk`, `path`                   | `local` disk, `files/{user_id}/{id}.{ext}`  |
| `name`                           | original file name                          |
| `mime_type`, `extension`, `size` |                                             |
| `checksum`                       | sha256                                      |
| `width`, `height`                | nullable, images only                       |

- Morph map in `AppServiceProvider`: `account`, `category`, `transaction`.
- Relations: `File::fileable()`, `files()` on each model, `logo()` (morphOne) on accounts and categories.
- Deleting a `File` deletes the stored file. Deleting a model deletes its files. Deleting a user deletes `files/{user_id}`.
- `files:prune` command removes orphan rows and files.

## Storage and access

- Private `local` disk. Serve through `files.show`, which checks the owner.
- Images and PDFs inline, everything else as a download, always with `nosniff`.
- `File::url` accessor returns `route('files.show', $file)`.

## Uploading

- `FileController`: `store`, `show`, `destroy`.
- `StoreFileRequest`: `file`, `fileable_type`, `fileable_id`, `collection`. The model must belong to the user.
- `logo`: png/jpg/webp, max 1 MB, no SVG, one per model (replaces the old one).
- `attachment`: any type, max 20 MB.
- Read mime, size, checksum and dimensions from the file on the server.

## Display

- `EntityAvatar`: logo, else icon, else default icon, on the chosen color.
- Use on account and category pages, pickers, transaction rows and dashboard top spending.
- Category color on top spending bars and report charts.

## Forms

- Color swatches (plus "None"), an icon picker dialog with search, and logo upload with preview and remove.
- Validate with `Rule::enum(Color::class)` and `Rule::enum(Icon::class)`, nullable.
- Shared `FileUpload` and `FileList` components, plus `formatFileSize` and a `TFile` type.

## Open questions

- Should subcategories inherit their parent's color and icon?
- Category avatar in transaction rows, instead of or next to the arrow?
- Per-user storage limit?
- Image thumbnails? Needs a new library.
- Reuse duplicate uploads by checksum?
