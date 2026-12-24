// Phone "Back" closes what is open on top of the page (form, photo viewer, video)
// instead of leaving the page. Each layer adds one history entry while it is open.
//   const layer = backLayer(() => dlg.close());
//   layer.opened();  // after opening
//   layer.closed();  // after closing in any way (safe to call twice)
type Layer = { close: () => void };
let current: Layer | null = null;
/** We called history.back() ourselves and wait for its popstate. */
let popping = false;
let wantsEntry = false;

const push = () => history.pushState({ ...history.state, layer: true }, '');

window.addEventListener('popstate', () => {
  if (popping) {
    popping = false;
    if (wantsEntry && current) push();
    wantsEntry = false;
    return;
  }
  const layer = current;
  current = null;
  layer?.close();
});

export function backLayer(close: () => void) {
  const me: Layer = { close };
  return {
    opened() {
      if (current === me) return;
      const reuse = current !== null; // another layer already holds the entry
      current = me;
      if (reuse) return;
      if (popping) wantsEntry = true;
      else push();
    },
    closed() {
      if (current !== me) return;
      current = null;
      if (wantsEntry) { wantsEntry = false; return; }
      popping = true;
      history.back();
    },
  };
}
