// Shared by the two inquiry forms (PlanModal.astro, SpotPlanForm.astro).

/** No answer from the server for this long: tell the visitor instead of waiting forever. */
const TIMEOUT_MS = 15000;

/** Today as YYYY-MM-DD in the visitor's time zone (for `min` and the past-date check). */
export function today(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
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
