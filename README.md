# Tanu Friendship Day Surprise

A static blue digital Friendship Day surprise created for Tanishka by JUPJEET.

The site is friendship-only, respectful, playful and built as a private online surprise for Tanu. It uses Livnixx only as her Discord name and does not include real Discord messages, Discord IDs, private server information or copied photo assets.

## Run Locally

From the repository root:

```bash
python -m http.server 5000
```

Open:

```text
http://localhost:5000
```

No build command is required.

## Deploy To Vercel

Create a separate Vercel project for this current repository.

Use static settings:

- Framework preset: `Other`
- Build command: leave empty
- Output directory: leave empty
- Environment variables: none

Create a separate Vercel project for this repository instead of reusing another site's project.

## Edit Content

All editable website content is in `content.js`.

Main sections:

- names
- page metadata
- opening
- hero
- friendship stages
- first meeting
- timeline
- Discord era
- photo placeholders
- appreciation
- difficult chapters
- friendship quiz
- message capsules
- main message
- melody
- final sequence
- privacy settings
- footer

## Photos

Photo placeholders are configured for:

```text
assets/photos/livnixx-photo1.jpg
assets/photos/livnixx-photo2.jpg
assets/photos/livnixx-photo3.jpg
```

By default the photo entries have `enabled: false`, so the site shows polished placeholders and does not request missing files.

When adding real photos later:

1. Add the files to `assets/photos/`.
2. Set the matching photo entry in `content.js` to `enabled: true`.
3. Update captions, alt text and rotation if needed.

Do not add private Discord messages or screenshots without permission.

## Melody

The melody is stored locally at:

```text
assets/music/friendship-melody.mp3
```

The player uses native HTML audio, loops the file, starts at low volume, and never autoplays before interaction.

## Privacy

Privacy settings are prepared in `content.js` but disabled by default:

```js
privacy: {
  enabled: false
}
```

Enable privacy only after choosing an access code and adding the required validation details. No access code is included in this version.

## Project Structure

```text
.
|-- index.html
|-- style.css
|-- script.js
|-- content.js
|-- README.md
|-- .gitignore
`-- assets/
    |-- music/
    |   `-- friendship-melody.mp3
    `-- photos/
        `-- .gitkeep
```
