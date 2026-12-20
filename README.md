# @savage-software/toolbox-camp

The JavaScript and TypeScript client of the sign-up API of
[Camp](https://camp.savage-software.com), the tool of the Savage Software
Toolbox for cooking for groups, with its ready-made form `<camp-signup>`.

## The form

On a page of a site the team added in Camp (Settings › Own site), with the
team's public key:

```html
<script src="https://camp.savage-software.com/form/v1.js" defer></script>
<camp-signup key="camp_pk_…" event="EVENT-ID" lang="nl"></camp-signup>
```

Or from this package: `import '@savage-software/toolbox-camp/form';`. The
link in the confirmation mail comes back to the page with `?camp=CODE`; the
form then confirms the sign-up and lets the household change or cancel it.
Set `--camp-accent`, `--camp-radius` and `--camp-font` on the element for
the site's own look.

## The client

```js
import { createCampClient, codeFromLocation } from '@savage-software/toolbox-camp';

const camp = createCampClient({ key: 'camp_pk_…', language: 'it' });
const form = await camp.event(eventId);
await camp.signUp(eventId, {
  name: 'Fam. Visser',
  email: 'visser@example.com',
  people: [
    {
      label: 'Femke',
      age_group: 'child',
      meals: 'all',
      allergies: [{ code: 'peanut', severe: true }],
      consent: { given: true, by: 'parent', version: form.consent.version },
    },
  ],
});

const code = codeFromLocation(location.search);
if (code) await camp.confirm(code);
```

On a server, the secret key (`camp_sk_…`) also keeps sign-ups of the
team's own system under their own code (`putByRef`), and reads the numbers
per meal (`counts`). A refusal is a `CampError` with `code`, `message` (in
the language asked) and `fields`.

## Languages

Camp's own messages and names come in `nl`, `en` or `it` (`language`, or
`lang` on the form). The titles of an event and its meals come in one of
the team's languages (chosen at Account) when the team translated them,
such as `da`: `contentLanguage` in the client, `content-lang` on the form.
The client sends both as `Accept-Language: da, nl;q=0.9`.

```js
const camp = createCampClient({ key: 'camp_pk_…', language: 'en', contentLanguage: 'da' });
```

`openapi.json` is the contract of the API; `npm run sync` takes it and the
form from Camp's repository next to this one.

## Development

```bash
npm test
npm run lint
```
