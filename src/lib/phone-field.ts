// The phone field of both forms (components/PhoneField.astro): country list, number check.
import { DIAL, countryName, countryOf, toIntl } from './phone';

const FIRST = ['US', 'CA', 'GB', 'AU'];
let where: Promise<string> | null = null;
/** Country the visitor is in (worker/index.js, /api/country; nothing is stored). US when unknown. */
const here = () => (where ??= fetch('/api/country').then((r) => (r.ok ? r.json() : {})).then((j) => (DIAL[j.country] ? j.country : 'US')).catch(() => 'US'));

/** Country of the browser's language: "en-AU" → AU. Helps when a visitor is already in New York. */
const home = () => navigator.languages.map((l) => l.split('-').pop()!.toUpperCase()).find((c) => c !== 'US' && DIAL[c]);

/** Call once per form. `ok()` = the number fits its country; `set()` = bring back a saved country. */
export function phoneField(form: HTMLFormElement) {
  const input = form.elements.namedItem('phone') as HTMLInputElement;
  const select = form.elements.namedItem('phone_country') as HTMLSelectElement;
  const code = form.querySelector<HTMLElement>('[data-phone-code]')!;
  const note = form.querySelector<HTMLElement>('[data-phone-note]')!;
  let chosen = false;
  let insisted = '';

  const rest = Object.keys(DIAL).filter((c) => !FIRST.includes(c)).map((c) => [countryName(c), c]).sort((a, b) => a[0].localeCompare(b[0]));
  select.replaceChildren(...[...FIRST.map((c) => [countryName(c), c]), ...rest].map(([n, c]) => new Option(`${n} +${DIAL[c]}`, c)));

  const show = () => {
    code.textContent = `${select.value} +${DIAL[select.value]}`;
    input.placeholder = DIAL[select.value] === '1' ? input.dataset.us! : input.dataset.abroad!;
    const intl = toIntl(input.value, select.value);
    note.textContent = intl && !intl.startsWith('+1 ') ? note.dataset.text!.replace('{phone}', intl) : '';
  };
  /** A full number, or one that can't be American, tells the country itself. */
  const guess = () => {
    const v = input.value;
    const intl = toIntl(v, select.value);
    if (intl) select.value = countryOf(intl, select.value);
    else if (!chosen && v.replace(/\D/g, '').length > 6) {
      const c = home();
      if (c && toIntl(v, c)) select.value = c;
    }
    show();
  };

  const set = (c: string) => { if (DIAL[c]) select.value = c; guess(); chosen = true; };

  select.value = 'US';
  show();
  here().then((c) => { if (!chosen && !input.value) { select.value = c; show(); } });
  select.addEventListener('change', () => { chosen = true; insisted = ''; show(); input.focus(); input.dispatchEvent(new Event('input', { bubbles: true })); });
  input.addEventListener('input', show);
  input.addEventListener('change', guess);

  return {
    set,
    /** An unusual number is questioned once; the same number sent again is accepted, so no request is lost. */
    ok(): boolean {
      guess();
      if (toIntl(input.value, select.value)) return true;
      const again = insisted === input.value && input.value.replace(/\D/g, '').length >= 7;
      insisted = input.value;
      return again;
    },
  };
}
