import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { acceptLanguage, CampError, codeFromLocation, createCampClient, ERROR_CODES, LANGUAGES } from '../src/index.js';

interface Sent {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

// fake is a fetch that answers with status and body, and keeps what it got.
function fake(status: number, body: unknown, headers: Record<string, string> = {}) {
  const sent: Sent[] = [];

  const fetcher = async (url: string | URL | Request, init?: RequestInit) => {
    sent.push({
      url: String(url),
      method: init?.method ?? 'GET',
      headers: (init?.headers ?? {}) as Record<string, string>,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    });

    return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
  };

  return { sent, fetcher: fetcher as typeof fetch };
}

test('a public key signs up, with the language and the key', async () => {
  const { sent, fetcher } = fake(202, { next: 'check_mail', expires_at: '2026-12-06T12:00:00Z' });
  const camp = createCampClient({ key: 'camp_pk_x', language: 'it', fetch: fetcher });

  const answer = await camp.signUp('ev 1', {
    name: 'Fam. Visser',
    email: 'visser@otters.test',
    people: [{ label: 'Femke', age_group: 'child', allergies: [{ code: 'peanut', severe: true }] }],
  });

  assert.equal(answer.next, 'check_mail');
  assert.equal(sent[0]?.url, 'https://camp.qumina.com/api/v1/events/ev%201/signups');
  assert.equal(sent[0]?.method, 'POST');
  assert.equal(sent[0]?.headers.Authorization, 'Bearer camp_pk_x');
  assert.equal(sent[0]?.headers['Accept-Language'], 'it');
});

// The tick of the newsletter goes along as the key of its sentence, in the
// client and in the ready-made form.
test('the tick for the newsletter goes along with the sign-up', async () => {
  const { sent, fetcher } = fake(202, { next: 'check_mail' });
  const camp = createCampClient({ key: 'camp_pk_x', fetch: fetcher });

  await camp.signUp('ev', { name: 'A', people: [{ label: 'A', age_group: 'adult' }], newsletter: 'news-1' });

  assert.deepEqual(
    sent.map((s) => (s.body as { newsletter: string }).newsletter),
    ['news-1'],
  );
  assert.match(readFileSync(new URL('../../src/form.js', import.meta.url), 'utf8'), /newsletter/);
});

// A team with Danish guests: the titles in Danish, Camp's own words in Dutch.
test('the titles in a language of the team, such as da, the messages in nl', async () => {
  const { sent, fetcher } = fake(
    200,
    { id: 'ev', title: 'Sommerlejr', meals: [{ id: 'm1', title: 'Morgenmad' }] },
    { 'Content-Language': 'da' },
  );
  const camp = createCampClient({ key: 'camp_pk_x', language: 'nl', contentLanguage: 'da', fetch: fetcher });

  const form = await camp.event('ev');

  assert.equal(form.title, 'Sommerlejr');
  assert.equal(sent[0]?.headers['Accept-Language'], 'da, nl;q=0.9');

  assert.equal(acceptLanguage('nl', 'nl'), 'nl');
  assert.equal(acceptLanguage(undefined, 'da'), 'da');
  assert.equal(acceptLanguage('it'), 'it');
  assert.equal(acceptLanguage(), '');
});

test('the own page sends its token, and the link its code', async () => {
  const { sent, fetcher } = fake(200, { signup: { id: 's', status: 'confirmed' } });
  const camp = createCampClient({ page: 'tok', baseUrl: 'http://localhost:7971/api/v1/', fetch: fetcher });

  const own = await camp.current('code-1');

  assert.equal(own.status, 'confirmed');
  assert.equal(sent[0]?.url, 'http://localhost:7971/api/v1/signups/current');
  assert.equal(sent[0]?.headers['Camp-Page'], 'tok');
  assert.equal(sent[0]?.headers['Camp-Signup'], 'code-1');
  assert.equal(sent[0]?.headers.Authorization, undefined);
});

test('a refusal is a CampError with its fields', async () => {
  const { fetcher } = fake(
    422,
    { error: 'consent', message: 'Zonder toestemming…', fields: { 'people.0.consent': 'Zeg wie.' } },
    { 'Content-Type': 'application/json' },
  );
  const camp = createCampClient({ key: 'camp_pk_x', fetch: fetcher });

  await assert.rejects(
    camp.signUp('ev', { name: 'A', people: [] }),
    (err: unknown) =>
      err instanceof CampError &&
      err.code === 'consent' &&
      err.status === 422 &&
      err.fields['people.0.consent'] === 'Zeg wie.',
  );
});

test('cancelling answers nothing; too many says when to try again', async () => {
  const none = fake(204, null);
  await createCampClient({ key: 'camp_pk_x', fetch: none.fetcher }).cancel('c');
  assert.equal(none.sent[0]?.method, 'DELETE');

  const busy = fake(429, { error: 'too_many', message: 'Later.' }, { 'Retry-After': '60' });
  await assert.rejects(
    createCampClient({ key: 'camp_pk_x', fetch: busy.fetcher }).events(),
    (err: unknown) => err instanceof CampError && err.retryAfter === 60,
  );
});

test('a client needs a key or a page', () => {
  assert.throws(() => createCampClient({}), TypeError);
  assert.equal(codeFromLocation('?camp=abc&x=1'), 'abc');
  assert.equal(codeFromLocation(''), '');
});

// The codes of the errors are the contract's, every one.
test('the error codes are those of openapi.json', () => {
  const contract = JSON.parse(readFileSync(new URL('../../openapi.json', import.meta.url), 'utf8'));
  const codes = contract.components.schemas.Problem.properties.error.enum as string[];

  assert.deepEqual([...ERROR_CODES].sort(), [...codes].sort());
});

// Camp's own messages and names come in nl, it or en; the titles in any language of the team.
test('the languages of the messages are those of openapi.json', () => {
  const contract = JSON.parse(readFileSync(new URL('../../openapi.json', import.meta.url), 'utf8'));
  const form = contract.components.schemas.EventForm.properties.language.enum as string[];

  assert.deepEqual([...form].sort(), [...LANGUAGES].sort());
  assert.match(contract.info.description, /Content-Language/);
});

// Every operation of the contract has its method in the client.
test('every operation of openapi.json is in the client', () => {
  const contract = JSON.parse(readFileSync(new URL('../../openapi.json', import.meta.url), 'utf8'));
  const operations = Object.values(contract.paths as Record<string, Record<string, { operationId: string }>>).flatMap(
    (ops) => Object.values(ops).map((op) => op.operationId),
  );
  const methods: Record<string, string> = {
    listEvents: 'events',
    getEvent: 'event',
    signUp: 'signUp',
    confirmSignup: 'confirm',
    sendLink: 'sendLink',
    getOwnSignup: 'current',
    changeOwnSignup: 'change',
    cancelOwnSignup: 'cancel',
    payOwnSignup: 'pay',
    getSignupStatus: 'status',
    putSignupByRef: 'putByRef',
    getCounts: 'counts',
  };
  const client = createCampClient({ key: 'camp_pk_x', fetch: fake(200, {}).fetcher }) as unknown as Record<
    string,
    unknown
  >;

  assert.equal(operations.length, Object.keys(methods).length);

  for (const op of operations) {
    const name = methods[op];
    assert.ok(name && typeof client[name] === 'function', `${op} has no method`);
  }
});
