// TEST map of all spots (src/lab/map-test.astro). Loaded only when the map block is near the screen.
// MapLibre + free OpenFreeMap tiles (no key, no cookies). Close pins join into a round one with a number.
import { Map as GlMap, Marker, NavigationControl, LngLatBounds, setWorkerUrl, type StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import Supercluster from 'supercluster';
import 'maplibre-gl/dist/maplibre-gl.css';

export interface Pin {
  id: string; name: string; area: string; note: string; href: string; lat: number; lng: number;
  img?: string; alt?: string; pos?: string;
}
interface Options { el: HTMLElement; pins: Pin[]; onPick: (pin: Pin, button: HTMLElement) => void; onFail: () => void }

const STYLE = 'https://tiles.openfreemap.org/styles/positron';
const START = { center: [-73.965, 40.745] as [number, number], zoom: 10.6 };
/** Above this zoom every pin stands alone. */
const CLUSTER_MAX = 15;
/** From this zoom pins show their names. */
const NAMES_FROM = 13;

setWorkerUrl(workerUrl);

/** Site colors on the gray base map: greener parks, calm water, softer labels. */
function tint(style: StyleSpecification) {
  const fills: Record<string, string> = { background: '#f4f6f3', park: '#d3e3d8', landcover_wood: '#d3e3d8', water: '#c3d6d8', landuse_residential: '#eef1ed' };
  for (const l of style.layers) {
    const c = fills[l.id];
    if (c) l.paint = { ...l.paint, [l.type === 'background' ? 'background-color' : 'fill-color']: c } as never;
    if (l.id.startsWith('label_')) l.paint = { ...l.paint, 'text-color': '#4a5a53' } as never;
  }
  return style;
}

export async function createSpotMap({ el, pins, onPick, onFail }: Options) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const res = await fetch(STYLE);
  if (!res.ok) throw new Error(`Map style: ${res.status}`);

  const map = new GlMap({
    container: el,
    style: tint(await res.json()),
    ...START,
    minZoom: 6,
    maxZoom: 18,
    dragRotate: false,
    pitchWithRotate: false,
    // Phones: one finger scrolls the page, two fingers move and zoom the map
    cooperativeGestures: matchMedia('(pointer: coarse)').matches,
    attributionControl: { compact: true },
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right');

  // Clusters keep the area name while all their pins are in one area: "Central Park 9"
  const index = new Supercluster<{ i: number }, { area: string }>({
    radius: 56,
    maxZoom: CLUSTER_MAX,
    map: (p) => ({ area: pins[p.i].area }),
    reduce: (acc, p) => { if (acc.area !== p.area) acc.area = ''; },
  });
  index.load(pins.map((p, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } })));

  const shown = new Map<string, Marker>();
  let active = '';

  function button(cls: string, label: string) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.setAttribute('aria-label', label);
    return b;
  }
  const span = (cls: string, text: string) => Object.assign(document.createElement('span'), { className: cls, textContent: text });

  function draw() {
    const zoom = map.getZoom();
    el.classList.toggle('names', zoom >= NAMES_FROM);
    const b = map.getBounds();
    const pad = 0.03 * (b.getEast() - b.getWest());
    const found = index.getClusters([b.getWest() - pad, b.getSouth() - pad, b.getEast() + pad, b.getNorth() + pad], Math.floor(zoom));
    const keep = new Set<string>();
    for (const f of found) {
      const [lng, lat] = f.geometry.coordinates as [number, number];
      const p = f.properties as { cluster?: boolean; cluster_id: number; point_count: number; area: string; i: number };
      const key = p.cluster ? `c${p.cluster_id}` : pins[p.i].id;
      keep.add(key);
      if (shown.has(key)) continue;
      let b: HTMLButtonElement;
      if (p.cluster) {
        b = button('mk-group', `${p.area ? `${p.area}: ` : ''}${p.point_count} spots, zoom in`);
        b.append(span('mk-n', String(p.point_count)));
        if (p.area) b.append(span('mk-name', p.area));
        b.addEventListener('click', () => {
          const to = Math.min(index.getClusterExpansionZoom(p.cluster_id) + 0.4, 17);
          map.easeTo({ center: [lng, lat], zoom: to, duration: reduced ? 0 : 500 });
        });
      } else {
        const pin = pins[p.i];
        b = button('mk-pin', `${pin.name}, ${pin.area}`);
        b.append(span('mk-dot', ''), span('mk-name', pin.name));
        b.classList.toggle('on', active === pin.id);
        b.addEventListener('click', () => { select(pin.id); onPick(pin, b); });
      }
      shown.set(key, new Marker({ element: b }).setLngLat([lng, lat]).addTo(map));
    }
    for (const [key, m] of shown) if (!keep.has(key)) { m.remove(); shown.delete(key); }
  }

  function select(id: string) {
    active = id;
    for (const [key, m] of shown) m.getElement().classList.toggle('on', key === id);
  }

  // Small screens: the credits start folded into the (i) button instead of covering the map
  if (el.clientWidth < 640) map.once('load', () => el.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
  map.on('moveend', draw);
  map.on('zoom', draw);
  map.on('webglcontextlost', onFail);
  draw();

  return {
    select,
    showAll() {
      const box = new LngLatBounds();
      for (const p of pins) box.extend([p.lng, p.lat]);
      map.fitBounds(box, { padding: 48, duration: reduced ? 0 : 700 });
    },
    showCity: () => map.easeTo({ ...START, duration: reduced ? 0 : 700 }),
    show(pin: Pin) {
      select(pin.id);
      map.jumpTo({ center: [pin.lng, pin.lat], zoom: CLUSTER_MAX + 1 });
    },
  };
}
