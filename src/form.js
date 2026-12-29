/*
 * Camp's sign-up form, version 1: <camp-signup>.
 *
 * On a team's own site:
 *   <script src="https://camp.qumina.com/form/v1.js" defer></script>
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
 * On a site of the team the form starts with what the event says of itself:
 * its photos, when and where, the description and the map. info="off" leaves
 * that out, for a page that says it already.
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
      name: 'Naam',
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
      checkMailPay: 'We stuurden een link naar %s. Klik erop om je aanmelding te bevestigen. Daarna betaal je online.',
      until: 'Zonder klik vervalt de aanmelding op %s.',
      closed: 'Aanmelden is gesloten.',
      full: 'Dit evenement is vol.',
      placeLeft: 'Nog 1 plaats.',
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
      diet: 'Dieet of allergie',
      total: 'Totaal',
      payBoth: 'Je betaalt op locatie, contant of met pin.',
      payCash: 'Je betaalt op locatie, contant.',
      payCard: 'Je betaalt op locatie, met pin.',
      paid: 'Betaald.',
      due: 'Nog te betalen',
      calledOff: 'Dit evenement gaat niet door.',
      meet: 'Verzamelen',
      price: 'Prijs',
      route: 'Route ernaartoe',
      map: 'Kaart van het startpunt',
      noFood: 'geen eten',
      payOnline: 'Je betaalt online, nadat je je mail hebt bevestigd.',
      payOnlineToo: 'Je kunt online betalen, of op locatie.',
      payNow: 'Nu online betalen',
      toPay: 'Nog één stap: betalen',
      toPayText: 'Je plaatsen staan voor je klaar tot %s. Je aanmelding telt zodra je betaalt.',
      paidOnline: 'Online betaald',
      processing: 'Je betaling is onderweg. Dat kan een paar dagen duren; je plaatsen blijven staan.',
      orOnSite: 'Op locatie betalen kan ook, contant of met pin.',
      orCash: 'Op locatie betalen kan ook, contant.',
      orCard: 'Op locatie betalen kan ook, met pin.',
      getsBack: 'Je krijgt %s terug, op de manier waarop je betaalde.',
      noBack: 'Geld terug kon tot en met %s. Je krijgt het online betaalde bedrag niet vanzelf terug.',
      backUntil: 'Zeg je af tot en met %s, dan krijg je je geld terug.',
      cancelledBack: 'Je aanmelding is afgezegd en gewist. Je krijgt %s terug; dat duurt meestal een paar dagen.',
    },
    it: {
      name: 'Nome e cognome',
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
      checkMailPay: "Abbiamo mandato un link a %s. Cliccalo per confermare l'iscrizione. Poi paghi online.",
      until: "Senza clic l'iscrizione scade il %s.",
      closed: 'Le iscrizioni sono chiuse.',
      full: 'Questo evento è pieno.',
      placeLeft: 'Ancora 1 posto.',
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
      diet: 'Dieta o allergia',
      total: 'Totale',
      payBoth: 'Paghi sul posto, in contanti o con carta.',
      payCash: 'Paghi sul posto, in contanti.',
      payCard: 'Paghi sul posto, con carta.',
      paid: 'Pagato.',
      due: 'Ancora da pagare',
      calledOff: 'Questo evento non si fa.',
      meet: 'Ritrovo',
      price: 'Prezzo',
      route: 'Indicazioni stradali',
      map: 'Mappa del punto di partenza',
      noFood: 'niente cibo',
      payOnline: 'Paghi online, dopo aver confermato dalla mail.',
      payOnlineToo: 'Puoi pagare online, oppure sul posto.',
      payNow: 'Paga ora online',
      toPay: 'Ancora un passo: il pagamento',
      toPayText: "I tuoi posti sono riservati fino al %s. L'iscrizione conta appena paghi.",
      paidOnline: 'Pagato online',
      processing: 'Il pagamento è in corso. Può richiedere qualche giorno; i tuoi posti restano riservati.',
      orOnSite: 'Puoi anche pagare sul posto, in contanti o con carta.',
      orCash: 'Puoi anche pagare sul posto, in contanti.',
      orCard: 'Puoi anche pagare sul posto, con carta.',
      getsBack: 'Ti rimborsiamo %s con lo stesso metodo di pagamento.',
      noBack: 'Il rimborso era possibile fino al %s. La somma pagata online non viene rimborsata automaticamente.',
      backUntil: 'Se annulli fino al %s, ricevi il rimborso.',
      cancelledBack: "L'iscrizione è annullata e cancellata. Ti rimborsiamo %s; di solito ci vuole qualche giorno.",
    },
    en: {
      name: 'Name',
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
      checkMailPay: 'We sent a link to %s. Click it to confirm your sign-up. You pay online after that.',
      until: 'Without a click the sign-up lapses on %s.',
      closed: 'Signing up is closed.',
      full: 'This event is full.',
      placeLeft: '1 place left.',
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
      diet: 'Diet or allergy',
      total: 'Total',
      payBoth: 'You pay on location, in cash or by card.',
      payCash: 'You pay on location, in cash.',
      payCard: 'You pay on location, by card.',
      paid: 'Paid.',
      due: 'Still to pay',
      calledOff: 'This event does not go on.',
      meet: 'Meet at',
      price: 'Price',
      route: 'Directions',
      map: 'Map of the starting point',
      noFood: 'no food',
      payOnline: 'You pay online, after you confirm from your mail.',
      payOnlineToo: 'You can pay online, or on location.',
      payNow: 'Pay online now',
      toPay: 'One more step: paying',
      toPayText: 'Your places are held for you until %s. Your sign-up counts once you pay.',
      paidOnline: 'Paid online',
      processing: 'Your payment is on its way. That can take a few days; your places stay yours.',
      orOnSite: 'You can also pay on location, in cash or by card.',
      orCash: 'You can also pay on location, in cash.',
      orCard: 'You can also pay on location, by card.',
      getsBack: 'You get %s back, the way you paid.',
      noBack: 'Money back was possible until %s. What you paid online is not returned automatically.',
      backUntil: 'If you cancel by %s, you get your money back.',
      cancelledBack: 'Your sign-up is cancelled and erased. You get %s back; that usually takes a few days.',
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

  // euros is an amount in cents as Camp writes it: € 1.074,00, or €1,074.00
  // in English.
  const euros = (lang, cents) => {
    const text = (cents / 100).toLocaleString(lang === 'en' ? 'en-GB' : 'nl-NL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return lang === 'en' ? `€${text}` : `€\u00a0${text}`;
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
      const headers = { 'Accept-Language': this.lang, ...extra };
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
      let res;
      try {
        res = await fetch(this.api + path, options);
      } catch {
        // No answer at all, such as without a connection: say so, and do
        // not leave the visitor waiting.
        return { ok: false, status: 0, data: { message: this.w.failed } };
      }
      const data = res.status === 204 ? {} : await res.json().catch(() => ({}));
      return { ok: res.ok, status: res.status, data };
    }

    show(...children) {
      this.box.replaceChildren(...[this.info, ...children].filter(Boolean));
    }

    // toTitle brings what is shown now into view: above it may be photos
    // and a map.
    toTitle() {
      const title = this.box.querySelector('.camp__title');
      if (title) title.scrollIntoView({ block: 'start' });
    }

    // about is what the event says of itself, for a page that is not Camp's
    // own; null when it says nothing, as before.
    about() {
      const f = this.form;
      const w = this.w;
      const says = f.description || f.meeting_point || f.start || f.attributes.length || f.photos.length;
      if (this.getAttribute('page') || this.getAttribute('info') === 'off' || !says) return null;
      const lang = this.content || undefined;
      const link = (href, text, props) => h('a', { href, target: '_blank', rel: 'noopener', ...props }, text);
      const fact = (name, value) => value && h('div', {}, h('dt', {}, name), h('dd', {}, value));

      return h(
        'section',
        { class: 'camp__about', lang },
        f.photos.length
          ? h(
              'div',
              { class: 'camp__photos' },
              f.photos.map((p) =>
                h('img', { src: p.url, alt: p.caption, title: p.caption, width: `${p.width}`, height: `${p.height}` }),
              ),
            )
          : null,
        h('p', { class: 'camp__when' }, f.when),
        f.description ? h('p', { class: 'camp__description' }, f.description) : null,
        h(
          'dl',
          { class: 'camp__facts' },
          fact(w.meet, f.meeting_point && f.start ? link(f.start.route_url, f.meeting_point) : f.meeting_point),
          f.attributes.map((a) => fact(a.name, a.value)),
          fact(w.price, f.price_text),
        ),
        f.start?.map_url
          ? h(
              'div',
              { class: 'camp__map' },
              h('img', { src: f.start.map_url, alt: w.map }),
              h('span', { class: 'camp__pin' }),
              link(f.start.map_by_url, f.start.map_by, { class: 'camp__map-by' }),
            )
          : null,
        f.start ? h('p', { class: 'camp__route' }, link(f.start.route_url, w.route)) : null,
      );
    }

    problem(text) {
      return h('p', { class: 'camp__problem', role: 'alert' }, text);
    }

    async start() {
      this.show(h('p', { class: 'camp__muted' }, this.w.sending));
      const res = await this.call(
        'GET',
        // The titles in content; the diets, the allergens and the rest in lang.
        `/events/${encodeURIComponent(this.getAttribute('event') || '')}${this.content ? `?content=${this.content}` : ''}`,
      );
      if (!res.ok) {
        this.show(this.problem(res.data.message || this.w.failed));
        return;
      }
      this.form = res.data;
      this.info = this.about();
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
      const meals = new Map(this.form.meals.map((m) => [m.id, this.mealName(m)]));
      const ages = new Map(this.form.age_groups.map((a) => [a.code, a.name]));
      const diets = new Map(this.form.diets.map((d) => [d.code, d.name]));
      const allergens = new Map(this.form.allergens.map((a) => [a.code, a.name]));
      const w = this.w;

      const people = h(
        'ul',
        { class: 'camp__summary' },
        signup.people.map((p) => {
          const bits = [];
          for (const d of p.diets) bits.push(d === 'other' ? p.diet_other : diets.get(d));
          for (const a of p.allergies) bits.push(allergens.get(a.code) + (a.severe ? ` (${this.w.severe})` : ''));
          if (p.own_food) bits.push(this.w.ownFoodShort);
          const eats = this.eats(p, meals);
          return h(
            'li',
            {},
            h('strong', {}, p.label),
            ' · ',
            ages.get(p.age_group) || p.age_name,
            eats ? ` · ${eats}` : null,
            eats && eats !== w.noFood && (bits.length || !p.note)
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
              {
                type: 'button',
                class: `camp__button${signup.online.due ? ' camp__button--ghost' : ''}`,
                onclick: () => this.renderForm(signup),
              },
              this.w.change,
            ),
            h(
              'button',
              { type: 'button', class: 'camp__button camp__button--ghost', onclick: () => this.askCancel(signup) },
              this.w.cancel,
            ),
          )
        : h('p', { class: 'camp__muted' }, this.w.notChangeable);

      const toPay = signup.status === 'waiting_payment' && !signup.online.processing;
      const title = toPay ? w.toPay : fresh && signup.status === 'confirmed' ? w.confirmed : w.yourSignup;

      this.show(
        h('h2', { class: 'camp__title' }, title),
        toPay && signup.online.pay_by ? h('p', {}, fill(w.toPayText, this.moment(signup.online.pay_by))) : null,
        h('p', {}, signup.name, signup.email ? ` · ${signup.email}` : ''),
        people,
        this.cost(signup),
        this.form.called_off === null
          ? null
          : h('p', { class: 'camp__problem' }, w.calledOff, ' ', this.form.called_off),
        this.form.called_off === null ? actions : null,
      );
      if (fresh) this.toTitle();
    }

    // moment is a day and time in words.
    moment(at) {
      return new Date(at).toLocaleString(this.lang, { dateStyle: 'long', timeStyle: 'short' });
    }

    // day is a day in words.
    day(day) {
      return new Date(`${day}T12:00:00`).toLocaleDateString(this.lang, { dateStyle: 'long' });
    }

    // pay opens the page in the team's Shop where what is open is paid.
    async pay(button, out) {
      button.disabled = true;
      out.replaceChildren();
      const res = await this.call('POST', '/signups/current/pay', undefined, { 'Camp-Signup': this.code });
      if (res.ok && res.data.pay_url) {
        location.assign(res.data.pay_url);
        return;
      }
      if (res.ok) {
        await this.confirm();
        return;
      }
      button.disabled = false;
      out.replaceChildren(this.problem(res.data.message || this.w.failed));
    }

    // payButton is the way to pay online, with what else is possible.
    payButton(signup) {
      const w = this.w;
      if (signup.online.processing) return h('p', { class: 'camp__muted' }, w.processing);
      if (!signup.online.due) return null;
      const pay = this.form.pay;
      const out = h('div', {});
      const button = h('button', { type: 'button', class: 'camp__button' }, w.payNow);
      button.addEventListener('click', () => this.pay(button, out));
      const onSite = pay.cash && pay.card ? w.orOnSite : pay.cash ? w.orCash : pay.card ? w.orCard : null;
      return h(
        'div',
        { class: 'camp__pay' },
        button,
        onSite && signup.status === 'confirmed' ? h('p', { class: 'camp__muted' }, onSite) : null,
        out,
      );
    }

    // mealName is a meal's name, without its day when all are on one.
    mealName(m) {
      const oneDay = new Set(this.form.meals.map((x) => x.day)).size < 2;
      return oneDay ? m.title || m.name.split(' · ').pop() : m.name;
    }

    // eats is what a person eats, in words; "" at an event without food.
    eats(p, meals) {
      if (!this.form.food) return '';
      const included = this.form.meals.filter((m) => m.price === 0);
      const extras = p.extras.map((id) => meals.get(id));
      const all = p.meals === 'all' && included.length > 0;
      const some = p.meals === 'all' ? [] : p.meals.map((id) => meals.get(id));
      return [all ? this.w.allFood : null, ...some, ...extras].filter(Boolean).join(', ') || this.w.noFood;
    }

    // payText is how people pay.
    payText() {
      const pay = this.form.pay;
      if (pay.online) return pay.cash || pay.card ? this.w.payOnlineToo : this.w.payOnline;
      if (pay.cash && pay.card) return this.w.payBoth;
      return pay.card ? this.w.payCard : this.w.payCash;
    }

    // cost is what one's own sign-up costs and what is still to pay.
    cost(signup) {
      if (!signup.amount || this.form.called_off !== null) return null;
      const line = (name, cents) => h('div', {}, h('span', {}, name), h('span', {}, euros(this.lang, cents)));
      return h(
        'div',
        { class: 'camp__sum' },
        line(this.w.total, signup.amount),
        signup.due && signup.due !== signup.amount ? line(this.w.due, signup.due) : null,
        signup.online.paid ? line(this.w.paidOnline, signup.online.paid) : null,
        signup.online.due || signup.online.processing
          ? this.payButton(signup)
          : signup.status === 'confirmed' && !(signup.online.paid && !signup.due)
            ? h('p', { class: 'camp__muted' }, signup.due ? this.payText() : this.w.paid)
            : null,
        signup.online.back
          ? h('p', { class: 'camp__muted' }, fill(this.w.backUntil, this.day(signup.online.back_until)))
          : null,
      );
    }

    askCancel(signup) {
      this.show(
        h('p', { class: 'camp__problem' }, this.w.cancelSure),
        signup.online.back ? h('p', {}, fill(this.w.getsBack, euros(this.lang, signup.online.back))) : null,
        signup.online.paid && !signup.online.back && signup.online.back_until
          ? h('p', {}, fill(this.w.noBack, this.day(signup.online.back_until)))
          : null,
        h(
          'div',
          { class: 'camp__buttons' },
          h(
            'button',
            { type: 'button', class: 'camp__button camp__button--danger', onclick: () => this.cancel(signup) },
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

    async cancel(signup) {
      const res = await this.call('DELETE', '/signups/current', undefined, { 'Camp-Signup': this.code });
      this.show(
        res.ok
          ? h(
              'p',
              { class: 'camp__done' },
              signup.online.back ? fill(this.w.cancelledBack, euros(this.lang, signup.online.back)) : this.w.cancelled,
            )
          : this.problem(res.data.message || this.w.failed),
      );
    }

    // renderForm shows the form, empty or with one's own sign-up to change.
    renderForm(signup) {
      const w = this.w;
      if (!this.form.open) {
        // Camp's own page says above it that the event is off, and why.
        const off = this.form.called_off !== null && !this.getAttribute('page');
        this.show(this.problem(off ? `${w.calledOff} ${this.form.called_off}` : w.closed));
        return;
      }

      // One's own sign-up keeps the prices it was made with.
      this.prices = signup ? signup.prices : null;
      const people = h('div', { class: 'camp__people' });
      const sum = h('div', { class: 'camp__sum', 'aria-live': 'polite' });
      const count = () => this.count(people, sum);
      const addPerson = (p) => people.append(this.personBox(p, people, count));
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
      // Apart from every consent for diets, and never set beforehand.
      const newsletter = !signup && this.form.newsletter ? h('input', { type: 'checkbox', name: 'newsletter' }) : null;
      const general = h('div', {});
      const left = this.form.places_left;
      const room =
        left === null
          ? null
          : h('p', { class: 'camp__muted' }, left < 1 ? w.full : left === 1 ? w.placeLeft : fill(w.placesLeft, left));
      const button = h('button', { type: 'submit', class: 'camp__button' }, signup ? w.save : w.submit);

      const form = h(
        'form',
        { class: 'camp__form', novalidate: true },
        this.field(w.name, name, 'name'),
        this.field(w.email, email, 'email'),
        h(
          'div',
          { class: 'camp__who', role: 'group', 'aria-label': w.people },
          h('h2', { class: 'camp__heading' }, w.people),
          this.form.ages ? h('p', { class: 'camp__muted' }, this.form.ages) : null,
          people,
          h(
            'button',
            {
              type: 'button',
              class: 'camp__add',
              onclick: () => {
                addPerson(null);
                this.renumber(people);
                count();
                people.lastElementChild.querySelector('input').focus();
              },
            },
            `+ ${w.add}`,
          ),
        ),
        sum,
        newsletter ? h('label', { class: 'camp__check' }, newsletter, ' ', this.form.newsletter.text) : null,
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
        signup ? null : room,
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
          people: [...people.children].map((box) => {
            const { age_name: _, ...person } = box.read();
            return person;
          }),
        };
        if (newsletter?.checked) body.newsletter = this.form.newsletter.key;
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
          const closed = at?.closest('.camp__health[hidden]');
          if (closed) closed.hidden = false;
        }
        // The message says that it is full, and more.
        if (res.data.error === 'full') room?.remove();
        general.append(this.problem(res.data.message || w.failed));
      });

      this.show(form, signup ? null : this.linkForm());
      this.renumber(people);
      count();
    }

    // count writes what the people of the form cost, for an event that costs
    // something. Camp counts again when it takes the sign-up.
    count(people, sum) {
      const of = (list, key, kind) =>
        list.map((x) => ({ name: x.name, key: x[key], price: this.prices?.[kind][x[key]] ?? x.price }));
      const ages = of(this.form.age_groups, 'code', 'age_groups').map((a) => ({ ...a, name: a.name.split(' (')[0] }));
      const meals = of(this.form.meals, 'id', 'meals').map((m, i) => ({
        ...m,
        name: this.mealName(this.form.meals[i]),
      }));
      const persons = [...people.children].map((box) => box.read());
      const lines = [];
      const add = (part, n) => {
        if (n && part.price) lines.push({ text: `${n} × ${part.name}`, amount: n * part.price });
      };
      for (const p of persons) {
        // An age group that may not come any more, of who was there before.
        if (!ages.some((a) => a.key === p.age_group))
          ages.push({ key: p.age_group, name: p.age_name, price: this.prices?.age_groups[p.age_group] ?? 0 });
      }
      for (const a of ages) add(a, persons.filter((p) => p.age_group === a.key).length);
      for (const m of meals) add(m, persons.filter((p) => p.extras.includes(m.key)).length);

      this.sum = lines.reduce((all, l) => all + l.amount, 0);
      const costs = [...ages, ...meals].some((part) => part.price);
      sum.hidden = !costs;
      if (!costs) return;
      const line = (l, props) => h('div', props, h('span', {}, l.text), h('span', {}, euros(this.lang, l.amount)));
      sum.replaceChildren(
        ...lines.map((l) => line(l)),
        line({ text: this.w.total, amount: this.sum }, { class: 'camp__total' }),
        h('p', { class: 'camp__muted' }, this.payText()),
      );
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
    // what it holds and number() for its place in the list. changed is
    // called when what they cost may be different.
    personBox(p, people, changed) {
      const w = this.w;
      const box = h('div', { class: 'camp__person', role: 'group' });
      const label = h('input', {
        class: 'camp__input',
        required: true,
        maxlength: '100',
        'aria-label': w.label,
        placeholder: w.label,
        value: p ? p.label : '',
      });

      const groups = [...this.form.age_groups];
      if (p && !groups.some((a) => a.code === p.age_group)) groups.push({ code: p.age_group, name: p.age_name });
      const age = h(
        'select',
        { class: 'camp__input', 'aria-label': w.age, hidden: groups.length < 2 },
        groups.map((a) => h('option', { value: a.code, selected: p && p.age_group === a.code }, a.name)),
      );

      // The included meals: all of them, or some; the others one by one.
      const included = this.form.meals.filter((m) => m.price === 0);
      const extra = this.form.meals.filter((m) => m.price > 0);
      const mealBoxes = included.map((m) =>
        h('input', { type: 'checkbox', value: m.id, checked: !p || p.meals === 'all' || p.meals.includes(m.id) }),
      );
      const allMeals = h('input', { type: 'checkbox', checked: !p || p.meals === 'all' });
      const mealList = h(
        'div',
        { class: 'camp__choices', hidden: allMeals.checked },
        mealBoxes.map((c, i) => h('label', { class: 'camp__check' }, c, ` ${included[i].name}`)),
      );
      const choosesMeals = included.length > 1;
      const extraBoxes = extra.map((m) =>
        h('input', { type: 'checkbox', value: m.id, checked: !!p?.extras.includes(m.id) }),
      );
      const extraPrice = (m) => euros(this.lang, this.prices?.meals[m.id] ?? m.price);

      const health = this.healthBox(p, () => age.value !== 'adult');
      const diet = h(
        'button',
        {
          type: 'button',
          class: 'camp__diet',
          'aria-expanded': 'false',
          onclick: () => open(health.el.hidden),
        },
        w.diet,
      );
      const open = (on) => {
        health.el.hidden = !on;
        diet.setAttribute('aria-expanded', on ? 'true' : 'false');
      };

      const eats = () =>
        (included.length > 0 && (!choosesMeals || allMeals.checked || mealBoxes.some((c) => c.checked))) ||
        extraBoxes.some((c) => c.checked);
      const update = () => {
        mealList.hidden = allMeals.checked;
        // Who eats nothing has no diet to give.
        diet.hidden = !eats();
        if (diet.hidden) open(false);
        health.update();
        changed();
      };
      for (const el of [age, allMeals, ...mealBoxes, ...extraBoxes]) el.addEventListener('change', update);

      const remove = h(
        'button',
        {
          type: 'button',
          class: 'camp__remove',
          'aria-label': w.remove,
          title: w.remove,
          onclick: () => {
            box.remove();
            this.renumber(people);
            changed();
          },
        },
        '×',
      );

      box.number = (i, total) => {
        box.setAttribute('aria-label', `${w.person} ${i + 1}`);
        remove.hidden = total < 2;
        for (const el of box.querySelectorAll('[data-person-field]'))
          el.dataset.field = `people.${i}.${el.dataset.personField}`;
      };

      const at = (name, ...children) => h('div', { 'data-person-field': name }, ...children);
      box.append(
        h('div', { class: 'camp__row' }, at('label', label), at('age_group', age), remove),
        ...(this.form.food && this.form.meals.length
          ? [
              h(
                'div',
                { class: 'camp__food' },
                at(
                  'meals',
                  choosesMeals ? h('label', { class: 'camp__check' }, allMeals, ` ${w.allMeals}`) : null,
                  extraBoxes.map((c, i) =>
                    h('label', { class: 'camp__check' }, c, ` ${this.mealName(extra[i])} (+ ${extraPrice(extra[i])})`),
                  ),
                ),
                diet,
              ),
              choosesMeals ? mealList : null,
              health.el,
            ].filter(Boolean)
          : []),
      );

      box.read = () => ({
        label: label.value,
        age_group: age.value,
        age_name: age.selectedOptions[0]?.textContent.split(' (')[0],
        meals: !choosesMeals || allMeals.checked ? 'all' : mealBoxes.filter((c) => c.checked).map((c) => c.value),
        extras: extraBoxes.filter((c) => c.checked).map((c) => c.value),
        ...health.read(eats()),
      });

      if (health.filled()) open(true);
      update();
      return box;
    }

    // healthBox is what a person may not or does not want to eat, with the
    // consent to keep it; closed until someone opens it.
    healthBox(p, minor) {
      const w = this.w;
      const ownFood = h('input', { type: 'checkbox', checked: p?.own_food });
      const dietBoxes = this.form.diets.map((d) =>
        h('input', { type: 'checkbox', value: d.code, checked: p?.diets.includes(d.code) }),
      );
      const other = h('input', {
        class: 'camp__input',
        maxlength: '200',
        value: p ? p.diet_other : '',
        placeholder: w.other,
        'aria-label': w.other,
      });
      const otherBox = h('div', { 'data-person-field': 'diet_other' }, other);

      const allergyBoxes = this.form.allergens.map((a) => {
        const had = p?.allergies.find((x) => x.code === a.code);
        const check = h('input', { type: 'checkbox', value: a.code, checked: !!had });
        const severe = h('input', { type: 'checkbox', checked: had?.severe });
        const severeLabel = h('label', { class: 'camp__severe', hidden: !had }, severe, ` ${w.severe}`);
        check.addEventListener('change', () => {
          severeLabel.hidden = !check.checked;
          update();
        });
        return {
          box: check,
          severe,
          row: h(
            'div',
            { class: 'camp__allergy' },
            h('label', { class: 'camp__check' }, check, ` ${a.name}`),
            severeLabel,
          ),
        };
      });

      const note = h('textarea', { class: 'camp__input', maxlength: '500', rows: '2' }, p ? p.note : '');
      const consent = h('input', { type: 'checkbox', checked: !!p?.consent_by });
      const consentText = h('span', {});
      const consentBox = h(
        'div',
        { class: 'camp__consent', 'data-person-field': 'consent' },
        h('p', { class: 'camp__muted' }, this.form.consent.text),
        h('label', { class: 'camp__check' }, consent, ' ', consentText),
      );

      const health = () =>
        dietBoxes.some((c) => c.checked) || allergyBoxes.some((a) => a.box.checked) || note.value.trim() !== '';
      const update = () => {
        otherBox.hidden = !dietBoxes.find((c) => c.value === 'other')?.checked;
        consentBox.hidden = !health();
        consentText.textContent = minor() ? w.consentParent : w.consentSelf;
      };
      for (const el of [note, ...dietBoxes]) el.addEventListener(el === note ? 'input' : 'change', update);

      const at = (name, ...children) => h('div', { 'data-person-field': name }, ...children);
      const el = h(
        'div',
        { class: 'camp__health', hidden: true },
        at(
          'diets',
          h('p', { class: 'camp__label' }, w.diets),
          h(
            'div',
            { class: 'camp__choices' },
            dietBoxes.map((c, i) => h('label', { class: 'camp__check' }, c, ` ${this.form.diets[i].name}`)),
          ),
        ),
        otherBox,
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
        h('label', { class: 'camp__check' }, ownFood, ` ${w.ownFood}`),
        consentBox,
      );

      return {
        el,
        update,
        filled: () => health() || ownFood.checked,
        // Who eats nothing gives nothing about what they eat.
        read: (eats) => {
          const given = eats && health();
          return {
            own_food: eats && ownFood.checked,
            diets: eats ? dietBoxes.filter((c) => c.checked).map((c) => c.value) : [],
            diet_other: eats ? other.value : '',
            allergies: eats
              ? allergyBoxes.filter((a) => a.box.checked).map((a) => ({ code: a.box.value, severe: a.severe.checked }))
              : [],
            note: eats ? note.value : '',
            consent: given
              ? { given: consent.checked, by: minor() ? 'parent' : 'self', version: this.form.consent.version }
              : null,
          };
        },
      };
    }

    checkMail(address, expires) {
      const w = this.w;
      const { online, cash, card } = this.form.pay;
      const until = expires
        ? new Date(expires).toLocaleString(this.lang, { dateStyle: 'long', timeStyle: 'short' })
        : '';
      this.show(
        h('h2', { class: 'camp__title' }, w.checkMail),
        h('p', {}, fill(this.sum && online && !cash && !card ? w.checkMailPay : w.checkMailText, address)),
        until ? h('p', { class: 'camp__muted' }, fill(w.until, until)) : null,
      );
      this.toTitle();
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
