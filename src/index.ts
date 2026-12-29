/**
 * The JavaScript and TypeScript client of Camp's sign-up API
 * (https://camp.qumina.com/api/v1, openapi.json in this package).
 *
 * In a browser, on one of the team's own sites, use the public key:
 *
 *   const camp = createCampClient({ key: 'camp_pk_…', language: 'nl' });
 *   const form = await camp.event(eventId);
 *   await camp.signUp(eventId, { name, email, people: [...] });
 *
 * On a server, the secret key also keeps sign-ups from the team's own
 * system and reads the numbers per meal. The ready-made form is
 * `@savage-software/toolbox-camp/form` (the element <camp-signup>).
 */

/** A language of Camp's own messages and names. */
export type MessageLanguage = 'nl' | 'it' | 'en';

/**
 * A language to ask for, such as da: the titles of an event and its meals
 * come in it when the team translated them (in one of the languages it
 * chose at Account); Camp's own messages when it is nl, it or en.
 */
export type Language = MessageLanguage | (string & {});

/** The languages of Camp's own messages. */
export const LANGUAGES = ['nl', 'it', 'en'] as const satisfies readonly MessageLanguage[];

/** A code of Camp's with its name in the language asked. */
export interface Code {
  code: string;
  name: string;
}

/** A meal of an event. */
export interface Meal {
  id: string;
  day: string;
  moment: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  title: string;
  name: string;
}

/** An event that takes sign-ups. */
export interface EventSummary {
  id: string;
  title: string;
  place: string;
  starts_on: string;
  ends_on: string;
  signup_until: string;
  /** How many more people may come; null for no limit. */
  places_left: number | null;
}

/** Everything a form needs of an event. */
export interface EventForm extends EventSummary {
  country: 'nl' | 'it';
  language: MessageLanguage;
  open: boolean;
  confirm_by: 'click' | 'payment';
  meals: Meal[];
  age_groups: Code[];
  diets: Code[];
  allergens: Code[];
  consent: { version: number; text: string; minors: string };
  /** The tick for the team's newsletter; left out when the team has none. */
  newsletter?: Newsletter;
}

/** The tick for the team's newsletter. Show it off, and apart from any other consent. */
export interface Newsletter {
  /** The sentence beside the tick, in the language asked. */
  text: string;
  /** What to send as newsletter when the tick is set: it says which sentence was shown. */
  key: string;
}

/** An allergen, severe or not: severe counts traces too. */
export interface Allergy {
  code: string;
  severe?: boolean;
}

/** A person of a sign-up. */
export interface PersonInput {
  label: string;
  age_group: 'adult' | 'teen' | 'child' | 'toddler';
  /** "all", or the IDs of the meals they eat. */
  meals?: 'all' | string[];
  own_food?: boolean;
  diets?: string[];
  diet_other?: string;
  allergies?: Allergy[];
  note?: string;
  /** Needed with diets, allergies or a note: by a parent for anyone under 18. */
  consent?: { given: boolean; by: 'self' | 'parent'; version: number } | null;
}

/** A sign-up: a household with its people. */
export interface SignupInput {
  name: string;
  /** Needed, except from the team's own system. */
  email?: string;
  language?: MessageLanguage;
  people: PersonInput[];
  /** Newsletter.key when the visitor set its tick; empty or left out otherwise. */
  newsletter?: string;
}

/** One's own sign-up, for whoever has the code of its link. */
export interface OwnSignup {
  id: string;
  status: 'waiting_click' | 'waiting_payment' | 'confirmed';
  name: string;
  email: string;
  language: MessageLanguage;
  people: (Required<Omit<PersonInput, 'consent'>> & { consent_by?: 'self' | 'parent' | 'organiser' })[];
  event: { id: string; title: string };
  changeable: boolean;
}

/** What a sign-up answers: the link is on its way. */
export interface CheckMail {
  next: 'check_mail';
  /** Until when a new sign-up waits for its click. */
  expires_at?: string;
}

/** The numbers of an event per meal: never per person. */
export interface Counts {
  people: number;
  signups: number;
  waiting: number;
  erased: boolean;
  meals: {
    id: string;
    day: string;
    moment: string;
    eaters: number;
    own_food: number;
    portions: number;
    waiting: number;
    ages: Record<string, number>;
    diets: Record<string, number>;
    allergies: Record<string, number>;
    severe: Record<string, number>;
  }[];
}

/** The codes of the API's errors (CampError.code). */
export const ERROR_CODES = [
  'bad_key',
  'origin',
  'secret_in_browser',
  'secret_key',
  'ended',
  'too_many',
  'bad_json',
  'invalid',
  'consent',
  'not_found',
  'closed',
  'full',
  'expired',
  'not_payable',
  'failed',
] as const;

/** A code of the API's errors. */
export type ErrorCode = (typeof ERROR_CODES)[number];

/**
 * A request the API refused or could not do. `message` is a sentence for
 * the person, in the language asked; `code` is what to act on; `fields`
 * says per field what is wrong, such as `people.1.consent`.
 */
export class CampError extends Error {
  override readonly name = 'CampError';
  readonly status: number;
  readonly code: ErrorCode | '' | (string & Record<never, never>);
  readonly fields: Readonly<Record<string, string>>;
  readonly retryAfter: number | undefined;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>, retryAfter?: number) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields ?? {};
    this.retryAfter = retryAfter;
  }
}

/** How the client talks to Camp. */
export interface CampOptions {
  /** A key of the team: camp_pk_… in a browser, camp_sk_… on a server. */
  key?: string;
  /** The token of an event's own sign-up page, on Camp's own page only. */
  page?: string;
  /** The language of the names and messages: nl, it or en. */
  language?: Language;
  /**
   * The language of the titles of an event and its meals, such as da: one
   * of the languages the team chose at Account. They come in it when the
   * team translated them, otherwise as the team wrote them.
   */
  contentLanguage?: Language;
  /** Camp's API; https://camp.qumina.com/api/v1 when absent. */
  baseUrl?: string;
  /** The fetch to use; the global one when absent. */
  fetch?: typeof fetch;
}

/** The default address of the API. */
export const DEFAULT_BASE_URL = 'https://camp.qumina.com/api/v1';

/** The client of Camp's sign-up API. */
export interface CampClient {
  /** The team's events that take sign-ups today. */
  events(): Promise<EventSummary[]>;
  /** The form of an event. */
  event(eventId: string): Promise<EventForm>;
  /** Sign a household up; it waits for the click on the link in its mail. */
  signUp(eventId: string, signup: SignupInput): Promise<CheckMail>;
  /** Confirm the sign-up of the code in the link (?camp=…); later it shows it. */
  confirm(code: string): Promise<OwnSignup>;
  /** One's own sign-up. */
  current(code: string): Promise<OwnSignup>;
  /** Change one's own sign-up, while the event takes sign-ups. */
  change(code: string, signup: SignupInput): Promise<OwnSignup>;
  /** Cancel one's own sign-up: its people and their diets go at once. */
  cancel(code: string): Promise<void>;
  /** The page where what is still open of one's own sign-up is paid online; empty when it is paid. */
  pay(code: string): Promise<string>;
  /** Mail the link again; the answer is the same whether the address signed up or not. */
  sendLink(eventId: string, email: string): Promise<CheckMail>;
  /** The state of a sign-up of the team. */
  status(signupId: string): Promise<OwnSignup['status'] | 'cancelled'>;
  /** Secret key: keep a sign-up of the team's own system under its own code, confirmed at once. */
  putByRef(
    eventId: string,
    ref: string,
    signup: SignupInput,
  ): Promise<{ id: string; status: 'confirmed'; ref: string }>;
  /** Secret key: the numbers of an event per meal. */
  counts(eventId: string): Promise<Counts>;
}

/** The code of the link in the address of this page (?camp=…), or "". */
export function codeFromLocation(search: string): string {
  return new URLSearchParams(search).get('camp') ?? '';
}

/**
 * The Accept-Language of a call: the titles in content, the messages in
 * language (`da, nl;q=0.9`).
 */
export function acceptLanguage(language?: Language, content?: Language): string {
  if (content && language && content !== language) return `${content}, ${language};q=0.9`;
  return content || language || '';
}

/** Makes a client of Camp's sign-up API. */
export function createCampClient(options: CampOptions): CampClient {
  const base = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, '');
  const fetcher = options.fetch ?? globalThis.fetch.bind(globalThis);

  if (!options.key && !options.page) {
    throw new TypeError('toolbox-camp: give a key (camp_pk_…, camp_sk_…) or the token of a page');
  }

  if (options.key?.startsWith('camp_sk_') && typeof (globalThis as { document?: unknown }).document !== 'undefined') {
    throw new TypeError('toolbox-camp: a secret key belongs on a server, never in a browser');
  }

  const call = async <T>(method: string, path: string, body?: unknown, signup?: string): Promise<T> => {
    const headers: Record<string, string> = { Accept: 'application/json' };

    const accept = acceptLanguage(options.language, options.contentLanguage);
    if (accept) headers['Accept-Language'] = accept;
    if (options.key) headers.Authorization = `Bearer ${options.key}`;
    else if (options.page) headers['Camp-Page'] = options.page;
    if (signup !== undefined) headers['Camp-Signup'] = signup;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const init: RequestInit = { method, headers, credentials: 'omit' };
    if (body !== undefined) init.body = JSON.stringify(body);

    const res = await fetcher(base + path, init);
    if (res.status === 204) return undefined as T;

    const text = await res.text();
    let data: unknown;

    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = undefined;
    }

    if (!res.ok) {
      const problem = (data ?? {}) as { error?: string; message?: string; fields?: Record<string, string> };
      const retry = Number(res.headers.get('Retry-After'));

      throw new CampError(
        res.status,
        problem.error ?? '',
        problem.message ?? (text || res.statusText),
        problem.fields,
        Number.isFinite(retry) && retry > 0 ? retry : undefined,
      );
    }

    return data as T;
  };

  const path = (id: string) => encodeURIComponent(id);

  return {
    events: async () => (await call<{ events: EventSummary[] }>('GET', '/events')).events,
    event: (eventId) => call<EventForm>('GET', `/events/${path(eventId)}`),
    signUp: (eventId, signup) => call<CheckMail>('POST', `/events/${path(eventId)}/signups`, signup),
    confirm: async (code) => (await call<{ signup: OwnSignup }>('POST', '/signups/confirm', { code })).signup,
    current: async (code) => (await call<{ signup: OwnSignup }>('GET', '/signups/current', undefined, code)).signup,
    change: async (code, signup) => (await call<{ signup: OwnSignup }>('PUT', '/signups/current', signup, code)).signup,
    cancel: (code) => call<void>('DELETE', '/signups/current', undefined, code),
    pay: async (code) => (await call<{ pay_url: string }>('POST', '/signups/current/pay', undefined, code)).pay_url,
    sendLink: (eventId, email) => call<CheckMail>('POST', '/signups/link', { event: eventId, email }),
    status: async (signupId) =>
      (await call<{ status: OwnSignup['status'] | 'cancelled' }>('GET', `/signups/${path(signupId)}`)).status,
    putByRef: async (eventId, ref, signup) =>
      (
        await call<{ signup: { id: string; status: 'confirmed'; ref: string } }>(
          'PUT',
          `/events/${path(eventId)}/signups/by-ref/${path(ref)}`,
          signup,
        )
      ).signup,
    counts: (eventId) => call<Counts>('GET', `/events/${path(eventId)}/counts`),
  };
}
