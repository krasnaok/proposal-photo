// Shared by the two inquiry forms (PlanModal.astro, SpotPlanForm.astro).

/** No answer from the server for this long: tell the visitor instead of waiting forever. */
const TIMEOUT_MS = 15000;

/** Today as YYYY-MM-DD in the visitor's time zone (for `min` and the past-date check). */
export function today(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/** A click anywhere in a date field opens the calendar, not only the small icon. */
export function calendarOnClick(input: HTMLInputElement) {
  input.addEventListener('click', () => { try { input.showPicker(); } catch {} });
}

/** A date from today on, or "Not sure yet". */
export const dateOk = (date: string, unsure: boolean) => unsure || (/^\d{4}-\d{2}-\d{2}$/.test(date) && date >= today());

export async function sendLead(form: HTMLFormElement): Promise<'ok' | 'fail' | 'slow'> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: ctl.signal });
    // Local Astro dev server has no /api: still go to /thanks/ so the flow can be checked
    return res.ok || (res.status === 404 && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) ? 'ok' : 'fail';
  } catch {
    return ctl.signal.aborted ? 'slow' : 'fail';
  } finally {
    clearTimeout(timer);
  }
}

/** Google Analytics lead event. No personal data: only which form was sent. No-op when GA is off (draft site). */
export function trackLead(form: 'plan' | 'spot') {
  (window as any).gtag?.('event', 'generate_lead', { form });
}

const MAIL = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'];
/** Real mail services one letter away from the ones above. */
const REAL = ['mail.com', 'email.com', 'ymail.com', 'gmx.com', 'hotmail.co', 'yahoo.co'];

/** One wrong, missing, extra or swapped letter. */
function oneTypo(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

/** "john@gmial.com" → "john@gmail.com"; null when the address looks fine. */
export function suggestEmail(value: string): string | null {
  const at = value.trim().lastIndexOf('@');
  if (at < 1) return null;
  const user = value.trim().slice(0, at);
  const typed = value.trim().slice(at + 1).toLowerCase();
  if (MAIL.includes(typed) || REAL.includes(typed)) return null;
  const domain = typed.replace(/\.(con|cpm|vom|xom|comm|cmo|ocm)$/, '.com'); // endings that don't exist
  const fixed = MAIL.find((m) => m === domain || oneTypo(domain, m)) ?? domain;
  return fixed !== typed && fixed.includes('.') ? `${user}@${fixed}` : null;
}

/** "Did you mean …?" under an email field. It only asks: a tap fixes the address, anything else keeps it.
 *  Returns pause(): true the first time "Next"/"Send" is pressed with a hint the visitor hasn't seen yet. */
export function emailHint(input: HTMLInputElement, btn: HTMLButtonElement): () => boolean {
  let seen = '';
  let timer = 0;
  const update = () => {
    const s = suggestEmail(input.value);
    btn.hidden = !s;
    btn.textContent = s ? btn.dataset.text!.replace('{email}', s) : '';
    if (s) seen = input.value;
    return s;
  };
  input.addEventListener('input', () => {
    btn.hidden = true;
    clearTimeout(timer);
    timer = window.setTimeout(update, 900);
  });
  btn.addEventListener('click', () => {
    const s = suggestEmail(input.value);
    if (s) input.value = s;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });
  return () => {
    clearTimeout(timer);
    const before = seen;
    return !!update() && before !== input.value;
  };
}
