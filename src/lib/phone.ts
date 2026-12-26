// Phone numbers in international form. Used by both forms (lib/phone-field.ts) and by the Worker.
// Americans type a number as usual; visitors from abroad type it the way they dial it at home
// ("0491 570 006") and the country they chose gives the code: "+61 491570006".

/** ISO country → calling code. */
const LIST =
  'AF93 AL355 DZ213 AS1 AD376 AO244 AI1 AG1 AR54 AM374 AW297 AU61 AT43 AZ994 BS1 BH973 BD880 BB1 BY375 BE32 BZ501 BJ229 BM1 BT975 BO591 BA387 BW267 BR55 VG1 BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 BQ599 KY1 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FO298 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1 GP590 GU1 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 IT39 JM1 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 MK389 MP1 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 RE262 RO40 RU7 RW250 KN1 LC1 VC1 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1 TN216 TR90 TM993 TC1 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 VI1 YE967 ZM260 ZW263';
export const DIAL: Record<string, string> = Object.fromEntries(LIST.split(' ').map((x) => [x.slice(0, 2), x.slice(2)]));

/** Countries where the first 0 is part of the number and stays after the code. */
const KEEP_ZERO = ['IT', 'SM', 'VA', 'CI', 'CG'];

/** The number in international form, or null when it doesn't fit the country. */
export function toIntl(typed: string, country = 'US'): string | null {
  const s = typed.replace(/(ext\.?|x|#).*$/i, '').trim();
  let d = s.replace(/\D/g, '');
  const code = DIAL[country] ?? '1';
  const abroad = s.startsWith('+') || d.startsWith('00') || (code === '1' && d.startsWith('011'));
  if (abroad) {
    // "+44 (0)7700 900123": the 0 in brackets is only for calls inside the country
    d = s.replace('(0)', '').replace(/\D/g, '').replace(/^(00|011)/, '');
    if (d.startsWith('1')) return us(d);
    return /^[2-9]\d{7,14}$/.test(d) ? `+${split(d)}` : null;
  }
  if (code === '1') return us(d);
  if (d.length > 10 && d.startsWith(code)) d = d.slice(code.length); // the code typed without "+"
  else if (country === 'HU') d = d.replace(/^06/, '');
  else if (code === '7') d = d.replace(/^8(?=\d{10}$)/, '');
  else if (!KEEP_ZERO.includes(country)) d = d.replace(/^0/, '');
  return d.length >= 6 && d.length + code.length <= 15 ? `+${code} ${d}` : null;
}

/** US, Canada and the Caribbean share +1 and one format. */
function us(d: string): string | null {
  const m = d.replace(/^1(?=\d{10}$)/, '').match(/^([2-9]\d\d)(\d{3})(\d{4})$/);
  return m && `+1 (${m[1]}) ${m[2]}-${m[3]}`;
}

/** "61491570006" → "61 491570006". */
function split(d: string): string {
  const code = [3, 2, 1].map((n) => d.slice(0, n)).find((c) => Object.values(DIAL).includes(c));
  return code ? `${code} ${d.slice(code.length)}` : d;
}

/** Country of a full number ("+61 491…" → AU). `current` wins when it has the same code (US and Canada). */
export function countryOf(intl: string, current: string): string {
  const code = intl.match(/^\+(\d+) /)?.[1];
  if (!code || DIAL[current] === code) return current;
  const main: Record<string, string> = { '1': 'US', '44': 'GB', '7': 'RU', '39': 'IT', '262': 'RE', '599': 'CW' };
  return main[code] ?? Object.keys(DIAL).find((c) => DIAL[c] === code) ?? current;
}

export const countryName = (iso: string) => new Intl.DisplayNames(['en'], { type: 'region' }).of(iso) ?? iso;
