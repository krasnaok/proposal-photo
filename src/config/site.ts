// ЕДИНЫЕ ДАННЫЕ О БИЗНЕСЕ.
// Используются в шапке/подвале, мета-тегах и разметке Schema.org на всех страницах.
// Меняются в админке (раздел «Настройки сайта»), хранятся в src/data/site.json.
//
import raw from '../data/site.json';

// Правило ТЗ: никаких выдуманных фактов. Пока данных нет — значение null
// и пометка TODO-ДАННЫЕ. Поля со значением null в разметку не попадают.

export interface SiteConfig {
  url: string;
  /** Название бизнеса, как в Google Business Profile. */
  name: string | null;
  /** Добавляется к title страниц: "Заголовок | {titleSuffix}". */
  titleSuffix: string;
  /** Короткое описание бизнеса (1–2 предложения) для разметки. */
  description: string | null;
  email: string | null;
  /** В международном формате: +1 212 555 0100 */
  phone: string | null;
  /** Ссылки на профили: Instagram, Facebook, The Knot, WeddingWire, Google Business... */
  sameAs: string[];
  /** Логотип: путь к файлу в public/, квадрат или прямоугольник ≥ 112 px. */
  logo: string | null;
  /** Картинка превью для соцсетей по умолчанию (1200×630), путь из public/images/. */
  defaultOgImage: string | null;
  /** Адрес студии. Если студии нет — null, тогда указываем только areaServed. */
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  } | null;
  /** Районы и города, где проходят съёмки. */
  areaServed: string[];
  priceRange: string | null;
  /** Владелец/фотограф — для разметки Person и автора статей. */
  owner: {
    name: string;
    jobTitle: string | null;
    image: string | null;
    sameAs: string[];
  } | null;
  /** Ник в X/Twitter для Twitter Card, например "@proposalphoto". */
  twitterHandle: string | null;
}

// Значения редактируются в админке: «Настройки сайта» -> src/data/site.json.
// Пустые поля превращаются в null и в разметку не попадают.
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const list = (v: unknown) => (Array.isArray(v) ? v.map(str).filter((x): x is string => !!x) : []);

const addr = raw.address;
const ownerName = str(raw.owner?.name);

export const SITE: SiteConfig = {
  url: 'https://proposal.photo',
  name: str(raw.name), // TODO-ДАННЫЕ
  titleSuffix: str(raw.titleSuffix) ?? 'proposal.photo',
  description: str(raw.description), // TODO-ДАННЫЕ
  email: str(raw.email), // TODO-ДАННЫЕ
  phone: str(raw.phone), // TODO-ДАННЫЕ
  sameAs: list(raw.sameAs), // TODO-ДАННЫЕ
  logo: str(raw.logo), // TODO-ДАННЫЕ
  defaultOgImage: str(raw.defaultOgImage), // TODO-ДАННЫЕ
  // Адрес учитывается, только если заполнены улица и город
  address:
    addr && str(addr.streetAddress) && str(addr.addressLocality)
      ? {
          streetAddress: addr.streetAddress.trim(),
          addressLocality: addr.addressLocality.trim(),
          addressRegion: addr.addressRegion?.trim() ?? '',
          postalCode: addr.postalCode?.trim() ?? '',
          addressCountry: addr.addressCountry?.trim() || 'US',
        }
      : null,
  areaServed: list(raw.areaServed), // TODO-ДАННЫЕ
  priceRange: str(raw.priceRange), // TODO-ДАННЫЕ
  owner: ownerName
    ? { name: ownerName, jobTitle: str(raw.owner.jobTitle), image: str(raw.owner.image), sameAs: list(raw.owner.sameAs) }
    : null, // TODO-ДАННЫЕ
  twitterHandle: str(raw.twitterHandle),
};
