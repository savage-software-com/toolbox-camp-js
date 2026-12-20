/*
 * Camp's sign-up form, version 1: <camp-signup>.
 *
 * On a team's own site:
 *   <script src="https://camp.savage-software.com/form/v1.js" defer></script>
 *   <camp-signup key="camp_pk_…" event="EVENT-ID" lang="nl"></camp-signup>
 *
 * lang is the language of the form: nl, en or it. content-lang is the
 * language of the team's own titles, one of the languages the team chose
 * at Account, such as da; a lang that is no language of the form is taken
 * as content-lang, with the form in English.
 *
 * Camp's own sign-up page uses the same form with the page's token (page="…")
 * instead of a key. The form talks to the sign-up API (/api/v1); the link in
 * the mail comes back to this page with ?camp=CODE, which confirms the
 * sign-up and then lets the household change or cancel it.
 *
 * Everything is built with the DOM, no HTML from text, so nothing a visitor
 * or the API sends can run as markup. The look comes from form-v1.css in the
 * element's shadow root; a site sets --camp-accent and --camp-radius.
 */
(() => {
  const script = document.currentScript;
  const origin = script?.src ? new URL(script.src).origin : location.origin;

  const words = {
    nl: {
      name: 'Naam (van het huishouden)',
      email: 'E-mailadres',
      people: 'Wie komen er',
      person: 'Persoon',
      label: 'Voornaam',
      age: 'Leeftijd',
      meals: 'Maaltijden',
      allMeals: 'Alle maaltijden',
      ownFood: 'Neemt zelf eten mee',
      diets: 'Dieet',
      other: 'Welk dieet?',
      allergies: 'Allergieën',
      severe: 'ernstig, ook sporen',
      note: 'Toelichting voor de kok',
      add: 'Persoon toevoegen',
      remove: 'Weghalen',
      consentSelf: 'Ik geef zelf toestemming',
      consentParent: 'Ik ben ouder of verzorger en geef toestemming',
      submit: 'Aanmelden',
      sending: 'Even geduld…',
      checkMail: 'Kijk in je mail',
      checkMailText: 'We stuurden een link naar %s. Klik erop om je aanmelding te bevestigen; pas dan telt ze mee.',
      until: 'Zonder klik vervalt de aanmelding op %s.',
      closed: 'Aanmelden is gesloten.',
      placesLeft: 'Nog %d plaatsen.',
      confirmed: 'Je aanmelding is bevestigd',
      yourSignup: 'Je aanmelding',
      change: 'Wijzigen',
      save: 'Opslaan',
      cancel: 'Afzeggen',
      cancelSure: 'Weet je het zeker? Je aanmelding en alle gegevens worden gewist.',
      cancelYes: 'Ja, afzeggen',
      back: 'Terug',
      cancelled: 'Je aanmelding is afgezegd en gewist.',
      lostLink: 'Link kwijt?',
      sendLink: 'Stuur de link opnieuw',
      linkSent: 'Als dit adres is aangemeld, staat er zo een nieuwe link in je mail.',
      nothing: 'geen bijzonderheden',
      allFood: 'alle maaltijden',
      failed: 'Er ging iets mis. Probeer het zo opnieuw.',
      stale: 'Deze link werkt niet (meer).',
      notChangeable: 'Aanmelden is gesloten; wijzigen kan niet meer.',
      ownFoodShort: 'eigen eten',
    },
    it: {
      name: 'Nome (della famiglia)',
      email: 'Indirizzo e-mail',
      people: 'Chi viene',
      person: 'Persona',
      label: 'Nome',
      age: 'Età',
      meals: 'Pasti',
      allMeals: 'Tutti i pasti',
      ownFood: 'Porta il proprio cibo',
      diets: 'Dieta',
      other: 'Quale dieta?',
      allergies: 'Allergie',
      severe: 'grave, anche tracce',
      note: 'Nota per il cuoco',
      add: 'Aggiungi persona',
      remove: 'Togli',
      consentSelf: 'Do io il consenso',
      consentParent: 'Sono genitore o tutore e do il consenso',
      submit: 'Iscriviti',
      sending: 'Un momento…',
      checkMail: 'Controlla la posta',
      checkMailText: "Abbiamo mandato un link a %s. Cliccalo per confermare l'iscrizione; solo allora conta.",
      until: "Senza clic l'iscrizione scade il %s.",
      closed: 'Le iscrizioni sono chiuse.',
      placesLeft: 'Ancora %d posti.',
      confirmed: 'La tua iscrizione è confermata',
      yourSignup: 'La tua iscrizione',
      change: 'Modifica',
      save: 'Salva',
      cancel: 'Annulla iscrizione',
      cancelSure: "Sei sicuro? L'iscrizione e tutti i dati vengono cancellati.",
      cancelYes: 'Sì, annulla',
      back: 'Indietro',
      cancelled: "L'iscrizione è annullata e cancellata.",
      lostLink: 'Link perso?',
      sendLink: 'Manda di nuovo il link',
      linkSent: 'Se questo indirizzo è iscritto, tra poco trovi un nuovo link nella posta.',
      nothing: 'niente di particolare',
      allFood: 'tutti i pasti',
      failed: 'Qualcosa è andato storto. Riprova tra poco.',
      stale: 'Questo link non funziona (più).',
      notChangeable: 'Le iscrizioni sono chiuse; non si può più modificare.',
      ownFoodShort: 'cibo proprio',
    },
    en: {
      name: 'Name (of the household)',
      email: 'E-mail address',
      people: 'Who is coming',
      person: 'Person',
      label: 'First name',
      age: 'Age',
      meals: 'Meals',
      allMeals: 'All meals',
      ownFood: 'Brings their own food',
      diets: 'Diet',
      other: 'Which diet?',
      allergies: 'Allergies',
      severe: 'severe, traces too',
      note: 'Note for the cook',
      add: 'Add a person',
      remove: 'Remove',
      consentSelf: 'I give my consent',
      consentParent: 'I am a parent or guardian and give consent',
      submit: 'Sign up',
      sending: 'One moment…',
      checkMail: 'Check your mail',
      checkMailText: 'We sent a link to %s. Click it to confirm your sign-up; only then does it count.',
      until: 'Without a click the sign-up lapses on %s.',
      closed: 'Signing up is closed.',
      placesLeft: '%d places left.',
      confirmed: 'Your sign-up is confirmed',
      yourSignup: 'Your sign-up',
      change: 'Change',
      save: 'Save',
      cancel: 'Cancel sign-up',
      cancelSure: 'Are you sure? Your sign-up and all its details are erased.',
      cancelYes: 'Yes, cancel',
      back: 'Back',
      cancelled: 'Your sign-up is cancelled and erased.',
      lostLink: 'Lost the link?',
      sendLink: 'Send the link again',
      linkSent: 'If this address signed up, a new link is in your mail shortly.',
      nothing: 'nothing special',
      allFood: 'all meals',
      failed: 'Something went wrong. Try again in a moment.',
      stale: 'This link does not work (any more).',
      notChangeable: 'Signing up is closed; changes are no longer possible.',
      ownFoodShort: 'own food',
    },
  };

  // h makes an element with properties, attributes and children.
  const h = (tag, props, ...children) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k in el && typeof v !== 'string') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) {
      if (c === null || c === undefined || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  };

  const fill = (text, value) => text.replace('%s', value).replace('%d', value);

  class CampSignup extends HTMLElement {
    connectedCallback() {
      if (this.root) return;
      this.root = this.attachShadow({ mode: 'open' });
      this.root.append(h('link', { rel: 'stylesheet', href: `${origin}/assets/form-v1.css` }));
      this.box = h('div', { class: 'camp', part: 'form' });
      this.root.append(this.box);
      const lang = (this.getAttribute('lang') || '').toLowerCase();
      const content = (this.getAttribute('content-lang') || '').toLowerCase();
      this.lang = words[lang] ? lang : /^[a-z]{2,3}$/.test(lang) ? 'en' : 'nl';
      this.content = /^[a-z]{2,3}$/.test(content) ? content : words[lang] || !/^[a-z]{2,3}$/.test(lang) ? '' : lang;
      this.w = words[this.lang];
      this.api = (this.getAttribute('api') || `${origin}/api/v1`).replace(/\/$/, '');
      this.code = new URLSearchParams(location.search).get('camp') || '';
      this.start();
    }

    headers(extra) {
      // The titles in content, the form's own words in lang.
      const accept = this.content && this.content !== this.lang ? `${this.content}, ${this.lang};q=0.9` : this.lang;
      const headers = { 'Accept-Language': accept, ...extra };
      if (this.getAttribute('page')) headers['Camp-Page'] = this.getAttribute('page');
      else headers.Authorization = `Bearer ${this.getAttribute('key') || ''}`;
      return headers;
    }

    async call(method, path, body, extra) {
      const options = { method, headers: this.headers(extra), credentials: 'omit' };
      if (body !== undefined) {
        options.body = JSON.stringify(body);
        options.headers['Content-Type'] = 'application/json';
      }
      const res = await fetch(this.api + path, options);
      const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
      return { ok: res.ok, status: res.status, data };
    }

    show(...children) {
      this.box.replaceChildren(...children);
    }

    problem(text) {
      return h('p', { class: 'camp__problem', role: 'alert' }, text);
    }

    async start() {
      this.show(h('p', { class: 'camp__muted' }, this.w.sending));
      const res = await this.call('GET', `/events/${encodeURIComponent(this.getAttribute('event') || '')}`);
      if (!res.ok) {
        this.show(this.problem(res.data.message || this.w.failed));
        return;
      }
      this.form = res.data;
      if (this.code) {
        await this.confirm();
        return;
      }
      this.renderForm(null);
    }

    // confirm confirms the sign-up of the link's code, and shows it.
    async confirm() {
      const res = await this.call('POST', '/signups/confirm', { code: this.code });
      if (!res.ok) {
        this.show(this.problem(res.data.message || this.w.stale), this.linkForm());
        return;
      }
      this.renderOwn(res.data.signup, true);
    }

    // renderOwn shows one's own sign-up, with the way to change or cancel it.
    renderOwn(signup, fresh) {
      const meals = new Map(this.form.meals.map((m) => [m.id, m.name]));
      const ages = new Map(this.form.age_groups.map((a) => [a.code, a.name]));
      const diets = new Map(this.form.diets.map((d) => [d.code, d.name]));
      const allergens = new Map(this.form.allergens.map((a) => [a.code, a.name]));

      const people = h(
        'ul',
        { class: 'camp__summary' },
        signup.people.map((p) => {
          const bits = [];
          for (const d of p.diets) bits.push(d === 'other' ? p.diet_other : diets.get(d));
          for (const a of p.allergies) bits.push(allergens.get(a.code) + (a.severe ? ` (${this.w.severe})` : ''));
          if (p.own_food) bits.push(this.w.ownFoodShort);
          const eats = p.meals === 'all' ? this.w.allFood : p.meals.map((id) => meals.get(id)).join(', ');
          return h(
            'li',
            {},
            h('strong', {}, p.label),
            ' · ',
            ages.get(p.age_group),
            ' · ',
            eats,
            bits.length || !p.note
              ? h('span', { class: 'camp__muted' }, ` — ${bits.length ? bits.join(', ') : this.w.nothing}`)
              : null,
            p.note ? h('span', { class: 'camp__note' }, p.note) : null,
          );
        }),
      );

      const actions = signup.changeable
        ? h(
            'div',
            { class: 'camp__buttons' },
            h(
              'button',
              { type: 'button', class: 'camp__button', onclick: () => this.renderForm(signup) },
              this.w.change,
            ),
            h(
              'button',
              { type: 'button', class: 'camp__button camp__button--ghost', onclick: () => this.askCancel(signup) },
              this.w.cancel,
            ),
          )
        : h('p', { class: 'camp__muted' }, this.w.notChangeable);

      this.show(
        h('h2', { class: 'camp__title' }, fresh ? this.w.confirmed : this.w.yourSignup),
        h('p', {}, signup.name, signup.email ? ` · ${signup.email}` : ''),
        people,
        actions,
      );
    }

    askCancel(signup) {
      this.show(
        h('p', { class: 'camp__problem' }, this.w.cancelSure),
        h(
          'div',
          { class: 'camp__buttons' },
          h(
            'button',
            { type: 'button', class: 'camp__button camp__button--danger', onclick: () => this.cancel() },
            this.w.cancelYes,
          ),
          h(
            'button',
            { type: 'button', class: 'camp__button camp__button--ghost', onclick: () => this.renderOwn(signup, false) },
            this.w.back,
          ),
        ),
      );
    }

    async cancel() {
      const res = await this.call('DELETE', '/signups/current', undefined, { 'Camp-Signup': this.code });
      this.show(
        res.ok ? h('p', { class: 'camp__done' }, this.w.cancelled) : this.problem(res.data.message || this.w.failed),
      );
    }

    // renderForm shows the form, empty or with one's own sign-up to change.
    renderForm(signup) {
      const w = this.w;
      if (!this.form.open) {
        this.show(this.problem(w.closed));
        return;
      }

      const people = h('div', { class: 'camp__people' });
      const addPerson = (p) => people.append(this.personBox(p, people));
      (signup ? signup.people : [null]).forEach(addPerson);

      const name = h('input', {
        class: 'camp__input',
        name: 'name',
        required: true,
        maxlength: '200',
        autocomplete: 'name',
        value: signup ? signup.name : '',
      });
      const email = h('input', {
        class: 'camp__input',
        name: 'email',
        type: 'email',
        required: true,
        maxlength: '254',
        autocomplete: 'email',
        value: signup ? signup.email : '',
        disabled: !!signup,
      });
      const general = h('div', {});
      const button = h('button', { type: 'submit', class: 'camp__button' }, signup ? w.save : w.submit);

      const form = h(
        'form',
        { class: 'camp__form', novalidate: true },
        this.field(w.name, name, 'name'),
        this.field(w.email, email, 'email'),
        h(
          'fieldset',
          { class: 'camp__fieldset' },
          h('legend', { class: 'camp__legend' }, w.people),
          people,
          h(
            'button',
            {
              type: 'button',
              class: 'camp__button camp__button--ghost',
              onclick: () => {
                addPerson(null);
                this.renumber(people);
              },
            },
            `+ ${w.add}`,
          ),
        ),
        general,
        h(
          'div',
          { class: 'camp__buttons' },
          button,
          signup
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'camp__button camp__button--ghost',
                  onclick: () => this.renderOwn(signup, false),
                },
                w.back,
              )
            : null,
        ),
        this.form.places_left !== null && !signup
          ? h('p', { class: 'camp__muted' }, fill(w.placesLeft, this.form.places_left))
          : null,
      );

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        button.disabled = true;
        button.textContent = w.sending;
        for (const e of this.box.querySelectorAll('.camp__error')) e.remove();
        general.replaceChildren();

        const body = {
          name: name.value,
          email: email.value,
          language: this.lang,
          people: [...people.children].map((box) => box.read()),
        };
        const res = signup
          ? await this.call('PUT', '/signups/current', body, { 'Camp-Signup': this.code })
          : await this.call('POST', `/events/${encodeURIComponent(this.form.id)}/signups`, body);

        button.disabled = false;
        button.textContent = signup ? w.save : w.submit;

        if (res.ok) {
          if (signup) this.renderOwn(res.data.signup, false);
          else this.checkMail(email.value, res.data.expires_at);
          return;
        }
        for (const [field, message] of Object.entries(res.data.fields || {})) {
          const at = this.box.querySelector(`[data-field="${CSS.escape(field)}"]`);
          (at || general).append(h('span', { class: 'camp__error' }, message));
        }
        general.append(this.problem(res.data.message || w.failed));
      });

      this.show(form, signup ? null : this.linkForm());
      this.renumber(people);
    }

    renumber(people) {
      [...people.children].forEach((box, i) => {
        box.number(i, people.children.length);
      });
    }

    field(label, input, name) {
      return h(
        'label',
        { class: 'camp__field', 'data-field': name },
        h('span', { class: 'camp__label' }, label),
        input,
      );
    }

    // personBox is the part of the form for one person, with read() for
    // what it holds and number() for its place in the list.
    personBox(p, people) {
      const w = this.w;
      const box = h('fieldset', { class: 'camp__person' });
      const legend = h('legend', { class: 'camp__legend' });
      const label = h('input', { class: 'camp__input', required: true, maxlength: '100', value: p ? p.label : '' });
      const age = h(
        'select',
        { class: 'camp__input' },
        this.form.age_groups.map((a) => h('option', { value: a.code, selected: p && p.age_group === a.code }, a.name)),
      );

      const mealBoxes = this.form.meals.map((m) =>
        h('input', { type: 'checkbox', value: m.id, checked: !p || p.meals === 'all' || p.meals.includes(m.id) }),
      );
      const allMeals = h('input', { type: 'checkbox', checked: !p || p.meals === 'all' });
      const mealList = h(
        'div',
        { class: 'camp__choices', hidden: allMeals.checked },
        mealBoxes.map((c, i) => h('label', { class: 'camp__check' }, c, ` ${this.form.meals[i].name}`)),
      );
      allMeals.addEventListener('change', () => {
        mealList.hidden = allMeals.checked;
      });
      const ownFood = h('input', { type: 'checkbox', checked: p?.own_food });

      const dietBoxes = this.form.diets.map((d) =>
        h('input', { type: 'checkbox', value: d.code, checked: p?.diets.includes(d.code) }),
      );
      const other = h('input', {
        class: 'camp__input',
        maxlength: '200',
        value: p ? p.diet_other : '',
        placeholder: w.other,
      });
      const otherBox = h('div', { 'data-field': 'diet_other' }, other);

      const allergyBoxes = this.form.allergens.map((a) => {
        const had = p?.allergies.find((x) => x.code === a.code);
        const box = h('input', { type: 'checkbox', value: a.code, checked: !!had });
        const severe = h('input', { type: 'checkbox', checked: had?.severe });
        const severeLabel = h('label', { class: 'camp__severe', hidden: !had }, severe, ` ${w.severe}`);
        box.addEventListener('change', () => {
          severeLabel.hidden = !box.checked;
          update();
        });
        return {
          box,
          severe,
          row: h(
            'div',
            { class: 'camp__allergy' },
            h('label', { class: 'camp__check' }, box, ` ${a.name}`),
            severeLabel,
          ),
        };
      });

      const note = h('textarea', { class: 'camp__input', maxlength: '500', rows: '2' }, p ? p.note : '');
      const consent = h('input', { type: 'checkbox', checked: !!p?.consent_by });
      const consentText = h('span', {});
      const consentBox = h(
        'div',
        { class: 'camp__consent', 'data-field': 'consent' },
        h('p', { class: 'camp__muted' }, this.form.consent.text),
        h('label', { class: 'camp__check' }, consent, ' ', consentText),
      );

      const minor = () => age.value !== 'adult';
      const health = () =>
        dietBoxes.some((c) => c.checked) || allergyBoxes.some((a) => a.box.checked) || note.value.trim() !== '';
      const update = () => {
        otherBox.hidden = !dietBoxes.find((c) => c.value === 'other').checked;
        consentBox.hidden = !health();
        consentText.textContent = minor() ? w.consentParent : w.consentSelf;
      };
      for (const el of [age, note, ...dietBoxes]) el.addEventListener(el === note ? 'input' : 'change', update);

      const remove = h(
        'button',
        {
          type: 'button',
          class: 'camp__link',
          onclick: () => {
            box.remove();
            this.renumber(people);
          },
        },
        w.remove,
      );

      box.number = (i, total) => {
        legend.textContent = `${w.person} ${i + 1}`;
        remove.hidden = total < 2;
        for (const el of box.querySelectorAll('[data-person-field]'))
          el.dataset.field = `people.${i}.${el.dataset.personField}`;
      };

      const at = (name, ...children) => h('div', { 'data-person-field': name }, ...children);

      box.append(
        ...[
          legend,
          h(
            'div',
            { class: 'camp__row' },
            at('label', h('label', { class: 'camp__field' }, h('span', { class: 'camp__label' }, w.label), label)),
            at('age_group', h('label', { class: 'camp__field' }, h('span', { class: 'camp__label' }, w.age), age)),
          ),
          this.form.meals.length > 1
            ? at(
                'meals',
                h('p', { class: 'camp__label' }, w.meals),
                h('label', { class: 'camp__check' }, allMeals, ` ${w.allMeals}`),
                mealList,
              )
            : null,
          h('label', { class: 'camp__check' }, ownFood, ` ${w.ownFood}`),
          at(
            'diets',
            h('p', { class: 'camp__label' }, w.diets),
            h(
              'div',
              { class: 'camp__choices' },
              dietBoxes.map((c, i) => h('label', { class: 'camp__check' }, c, ` ${this.form.diets[i].name}`)),
            ),
          ),
          at('diet_other', otherBox),
          at(
            'allergies',
            h('p', { class: 'camp__label' }, w.allergies),
            h(
              'div',
              { class: 'camp__choices camp__choices--allergies' },
              allergyBoxes.map((a) => a.row),
            ),
          ),
          at('note', h('label', { class: 'camp__field' }, h('span', { class: 'camp__label' }, w.note), note)),
          at('consent', consentBox),
          remove,
        ].filter(Boolean),
      );

      box.read = () => ({
        label: label.value,
        age_group: age.value,
        meals:
          this.form.meals.length < 2 || allMeals.checked
            ? 'all'
            : mealBoxes.filter((c) => c.checked).map((c) => c.value),
        own_food: ownFood.checked,
        diets: dietBoxes.filter((c) => c.checked).map((c) => c.value),
        diet_other: other.value,
        allergies: allergyBoxes
          .filter((a) => a.box.checked)
          .map((a) => ({ code: a.box.value, severe: a.severe.checked })),
        note: note.value,
        consent: health()
          ? { given: consent.checked, by: minor() ? 'parent' : 'self', version: this.form.consent.version }
          : null,
      });

      update();
      return box;
    }

    checkMail(address, expires) {
      const w = this.w;
      const until = expires
        ? new Date(expires).toLocaleString(this.lang, { dateStyle: 'long', timeStyle: 'short' })
        : '';
      this.show(
        h('h2', { class: 'camp__title' }, w.checkMail),
        h('p', {}, fill(w.checkMailText, address)),
        until ? h('p', { class: 'camp__muted' }, fill(w.until, until)) : null,
      );
    }

    // linkForm is the small form that sends the link again.
    linkForm() {
      const w = this.w;
      const email = h('input', {
        class: 'camp__input',
        type: 'email',
        required: true,
        autocomplete: 'email',
        placeholder: w.email,
      });
      const out = h('p', { class: 'camp__muted', role: 'status' });
      const form = h(
        'form',
        { class: 'camp__again' },
        email,
        h('button', { type: 'submit', class: 'camp__button camp__button--ghost' }, w.sendLink),
        out,
      );
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        await this.call('POST', '/signups/link', { event: this.form.id, email: email.value });
        out.textContent = w.linkSent;
      });
      return h('details', { class: 'camp__lost' }, h('summary', {}, w.lostLink), form);
    }
  }

  if (!customElements.get('camp-signup')) customElements.define('camp-signup', CampSignup);
})();
