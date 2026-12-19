# Colors, icons and logos for accounts and categories

Each account and category gets a color, plus either an icon or an uploaded logo, never both. Logos are stored in a general `files` table, attached to models with a morph relation, which transaction attachments can reuse later.

## [x] Data

- [x] Migration adding `color` and `icon` (nullable strings) to `accounts` and `categories`.
- [x] `Color` enum: about 12 palette keys (slate, red, orange, amber, green, emerald, teal, sky, blue, indigo, violet, pink). Palette keys, not hex, so colors work in light and dark mode.
- [x] `Icon` enum: curated Remix icon keys (wallet, bank, cash, card, food, home, transport, health, shopping, salary, bills, travel, …).
- [x] Mirror both as `TColor` and `TIcon` in `types/enums.d.ts`, with a map from icon key to component.
- [x] Add `color`/`icon` to fillable, casts and `config/defaults`.
- [x] A subcategory with no color of its own uses the nearest parent's color. Icons are not inherited.

## [x] Files table

`php artisan make:model File -mf`

| Column                           | Notes                                                                   |
| -------------------------------- | ----------------------------------------------------------------------- |
| `id`                             | uuid                                                                    |
| `user_id`                        | owner, cascade on delete                                                |
| `fileable`                       | `uuidMorphs('fileable')`                                                |
| `collection`                     | `FileCollection` enum: `account_logos`, `category_logos`, `attachments` |
| `disk`, `path`                   | `local` disk, `files/{user_id}/{collection}/{id}.{ext}`                 |
| `name`                           | original file name                                                      |
| `mime_type`, `extension`, `size` |                                                                         |
| `checksum`                       | sha256                                                                  |
| `width`, `height`                | nullable, images only                                                   |
| `thumbnail_path`                 | nullable, images only, next to the file: `{id}-thumb.webp`              |

- [x] No morph map in `AppServiceProvider`. The morph relations live on the models, and `fileable_type` stores the model class (Laravel's default).
- [x] Relations: `File::fileable()`, `files()` on each model, `logo()` (morphOne) on accounts and categories.
- [x] Deleting a `File` deletes the stored file and its thumbnail. Deleting a model deletes its files. Deleting a user deletes `files/{user_id}`.
- [x] `files:prune` command removes orphan rows and files.
- [x] Every upload is stored as its own copy. The `checksum` is saved for each file, to use later if needed (e.g. spotting duplicates).

## [x] Storage and access

- [x] Private `local` disk. Serve through `files.show`, which checks the owner.
- [x] Images and PDFs inline, everything else as a download, always with `nosniff`.
- [x] `File::url` accessor returns `route('files.show', $file)`.

## [x] Uploading

- [x] No generic uploader. Each model's own controller handles its files in `store` and `update`:
    - [x] `AccountController` and `CategoryController`: `logo` (png/jpg/webp, max 1 MB, no SVG) and `remove_logo`. A new logo replaces the old one and clears the icon; choosing an icon deletes the logo.
    - [x] `TransactionController`: `attachments[]` (any type, max 20 MB each) and `remove_attachments[]` (file ids of that transaction).
- [x] Validate in each model's existing `Store…Request` and `Update…Request`.
- [x] One shared helper saves an upload as a `File` on a model, reading mime, size, checksum and dimensions on the server.
- [x] `FileController` only has `show`, for serving.
- [x] No per-user storage limit for now.

## [x] Images

- [x] Use Laravel's own `Image` facade (`Illuminate\Image`). It needs `composer require intervention/image:^4.2`. GD and Imagick are already installed.
- [x] Logos: `Image::fromUpload(...)->orient()->cover(256, 256)->toWebp()`, stored instead of the original.
- [x] Image attachments: keep the original, and save a thumbnail with `orient()->scale(320)->toWebp()` in a queued job.
- [x] `File::thumbnailUrl` serves the thumbnail through `files.show`. Lists use it, and fall back to the original until the job has run.

## [x] Display

- [x] `EntityAvatar`: logo, else icon, else default icon, on the chosen color.
- [x] Use on account and category pages, pickers, transaction rows and dashboard top spending.
- [x] Transaction rows show both: the category avatar with a small income/expense arrow badge in its corner. Transfers keep the ⇄ icon.
- [x] Category color on top spending bars.
- [ ] Category color on report charts, once a reports page exists.

## [x] Forms

- [x] One "Appearance" dialog, shared by the account and category forms: color swatches (plus "None"), then Icon and Logo tabs, an icon grid with search or a logo upload with preview and remove.
- [x] Validate with `Rule::enum(Color::class)` and `Rule::enum(Icon::class)`, nullable.
- [x] Forms with files go as multipart. PHP doesn't parse multipart `PATCH`, so send updates as `post` with `_method: "patch"`.
- [x] Shared `FileUpload` and `FileList` components, plus `formatFileSize` and a `TFile` type.
