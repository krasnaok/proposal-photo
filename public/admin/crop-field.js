// "Crop" field for main photos in the admin: a frame you drag over the photo.
// Bright = shown on the site, dark = cut off. It saves CSS object-position ("63% 50%"), the same
// value the site already reads (src/components/Photo.astro). The shapes come from `frames` in config.yml:
//   frames: [{ label: Blog list, ratio: 1.5 }, { label: Stories list, ratio: 0.8, top: 0.14 }]
// `top` = share of the cropped photo hidden above the tile (story tiles lift the photo by 14%).
(() => {
  const { useState, useRef, useEffect } = CMS.React;
  const { html } = window; // set by Sveltia CMS
  const clamp = (n) => Math.min(100, Math.max(0, n));
  const parse = (v) => {
    const m = /^(\d+(?:\.\d+)?)% (\d+(?:\.\d+)?)%$/.exec(v || '');
    return m ? [Number(m[1]), Number(m[2])] : [50, 50];
  };

  // Where the frame sits on the photo, in shares of the photo (0–1).
  const place = (photo, ratio, [x, y]) => {
    const w = Math.min(1, ratio / photo);
    const h = Math.min(1, photo / ratio);
    return { w, h, left: ((1 - w) * x) / 100, top: ((1 - h) * y) / 100 };
  };

  // "cover.position" → the value of "cover.src" in the entry being edited.
  const siblingSrc = (entry, keyPath) => {
    if (!keyPath) return undefined;
    const parts = keyPath.split('.').slice(0, -1).concat('src');
    let node = entry && entry.get('data');
    node = node && node.toJS ? node.toJS() : node;
    if (!node) return undefined;
    if (node[parts.join('.')] !== undefined) return node[parts.join('.')];
    return parts.reduce((o, k) => (o == null ? undefined : o[k]), node);
  };

  const CropControl = ({ forID, value, field, entry, getAsset, onChange }) => {
    const root = useRef(null);
    const drag = useRef(null);
    const [keyPath, setKeyPath] = useState('');
    const [picked, setActive] = useState(-1); // -1 = not chosen yet
    const [photo, setPhoto] = useState(null); // { src, ratio }

    useEffect(() => {
      const el = root.current && root.current.closest('[data-key-path]');
      setKeyPath(el ? el.getAttribute('data-key-path') : '');
    }, []);

    const raw = field.get('frames');
    const frames = raw && raw.toJS ? raw.toJS() : raw || [{ label: 'Photo', ratio: 0.8 }];
    const src = siblingSrc(entry, keyPath);
    const asset = src && getAsset(src);
    const url = asset && (asset.url || String(asset));
    const pos = parse(value);
    const ratio = photo && photo.url === url ? photo.ratio : 0;
    // Open on the first shape that really cuts this photo.
    const cuts = frames.findIndex((f) => ratio && Math.abs(f.ratio / ratio - 1) > 0.01);
    const active = picked >= 0 ? picked : Math.max(0, cuts);
    const frame = frames[active];
    const box = ratio && place(ratio, frame.ratio, pos);
    const cut = frame.top || 0;
    const movesX = box && box.w < 0.99;
    const movesY = box && box.h < 0.99;

    const move = (x, y) => onChange(`${Math.round(clamp(x))}% ${Math.round(clamp(y))}%`);
    const onDown = (e) => {
      if (!movesX && !movesY) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus();
      drag.current = { x: e.clientX, y: e.clientY, pos, area: e.currentTarget.parentElement.getBoundingClientRect() };
    };
    const onMove = (e) => {
      const d = drag.current;
      if (!d) return;
      const x = movesX ? d.pos[0] + ((e.clientX - d.x) / (d.area.width * (1 - box.w))) * 100 : d.pos[0];
      const y = movesY ? d.pos[1] + ((e.clientY - d.y) / (d.area.height * (1 - box.h))) * 100 : d.pos[1];
      move(x, y);
    };
    const onUp = () => { drag.current = null; };
    const onKey = (e) => {
      const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
      if (!step) return;
      e.preventDefault();
      move(movesX ? pos[0] + step[0] : pos[0], movesY ? pos[1] + step[1] : pos[1]);
    };

    const pct = (n) => `${n * 100}%`;
    const hint = movesX || movesY
      ? `Drag the frame ${movesX && movesY ? '' : movesX ? 'left or right' : 'up or down'}. The bright part is what the site shows.`
      : 'The whole photo is shown here, nothing to move.';

    return html`
      <div ref=${root} id=${forID} class="crop-field">
        ${!url && html`<p class="crop-hint">Choose a photo above, then set its crop here.</p>`}
        ${url && html`
          <div class="crop-tabs">
            ${frames.map((f, i) => html`<button key=${f.label} type="button" aria-pressed=${i === active} onClick=${() => setActive(i)}>${f.label}</button>`)}
          </div>
          <div class="crop-row">
            <div class="crop-photo">
              <img src=${url} alt="" draggable="false" onLoad=${(e) => setPhoto({ url, ratio: e.target.naturalWidth / e.target.naturalHeight })} />
              ${box && html`
                <div class="crop-frame" tabIndex="0" role="group" aria-label="Crop frame, move it with the arrow keys"
                  style=${{ left: pct(box.left), width: pct(box.w), top: pct(box.top + box.h * cut), height: pct(box.h * (1 - cut)), cursor: movesX || movesY ? 'move' : 'default' }}
                  onPointerDown=${onDown} onPointerMove=${onMove} onPointerUp=${onUp} onPointerCancel=${onUp} onKeyDown=${onKey}></div>`}
            </div>
            <div class="crop-views">
              ${frames.map((f) => html`
                <figure key=${f.label}>
                  <div style=${{ aspectRatio: String(f.ratio / (1 - (f.top || 0))) }}>
                    <img src=${url} alt="" style=${{ height: pct(1 / (1 - (f.top || 0))), objectPosition: `${pos[0]}% ${pos[1]}%` }} />
                  </div>
                  <figcaption>${f.label}</figcaption>
                </figure>`)}
            </div>
          </div>
          <p class="crop-hint">${box ? hint : 'Loading the photo…'} ${value && html`<button type="button" class="crop-reset" onClick=${() => onChange('50% 50%')}>Back to center</button>`}</p>`}
      </div>`;
  };

  const css = document.createElement('style');
  css.textContent = `
    .crop-field { font-size: 14px; }
    .crop-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .crop-tabs button { padding: 6px 14px; border: 1px solid #8a948f; border-radius: 20px; background: transparent; color: inherit; font: inherit; cursor: pointer; }
    .crop-tabs button[aria-pressed="true"] { background: #0f3d2e; border-color: #0f3d2e; color: #fff; }
    .crop-row { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
    .crop-photo { position: relative; overflow: hidden; border-radius: 4px; line-height: 0; }
    .crop-photo > img { display: block; max-width: 100%; max-height: 285px; width: auto; height: auto; user-select: none; }
    .crop-frame { position: absolute; box-shadow: 0 0 0 2000px rgb(0 0 0 / .6); outline: 3px solid #fff; outline-offset: -3px; touch-action: none; }
    .crop-frame:focus-visible { outline-color: #ffc83d; }
    .crop-views { display: flex; flex-wrap: wrap; gap: 14px; }
    .crop-views figure { margin: 0; width: 116px; }
    .crop-views figure > div { position: relative; overflow: hidden; border-radius: 6px; }
    .crop-views img { position: absolute; left: 0; bottom: 0; width: 100%; object-fit: cover; }
    .crop-views figcaption { margin-top: 4px; font-size: 12px; }
    .crop-hint { margin: 10px 0 0; }
    .crop-reset { border: 0; padding: 0; background: none; color: inherit; font: inherit; text-decoration: underline; cursor: pointer; }`;
  document.head.append(css);

  CMS.registerFieldType('crop', CropControl);
})();
