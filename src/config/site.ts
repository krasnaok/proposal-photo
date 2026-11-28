// ЕДИНЫЕ ДАННЫЕ О БИЗНЕСЕ.
// Используются в шапке/подвале, мета-тегах и разметке Schema.org на всех страницах.
// Меняются только здесь (позже — через админку, раздел «Настройки сайта»).
//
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

export const SITE: SiteConfig = {
  url: 'https://proposal.photo',
  name: null, // TODO-ДАННЫЕ: точное название бизнеса
  titleSuffix: 'proposal.photo', // TODO-ДАННЫЕ: уточнить, что показывать в конце заголовков
  description: null, // TODO-ДАННЫЕ
  email: null, // TODO-ДАННЫЕ
  phone: null, // TODO-ДАННЫЕ
  sameAs: [], // TODO-ДАННЫЕ: соцсети и каталоги
  logo: null, // TODO-ДАННЫЕ: файл логотипа
  defaultOgImage: null, // TODO-ДАННЫЕ: картинка превью 1200×630
  address: null, // TODO-ДАННЫЕ: адрес студии или оставить null
  areaServed: [], // TODO-ДАННЫЕ: например ["Manhattan", "Brooklyn", "Central Park"]
  priceRange: null, // TODO-ДАННЫЕ: например "$$" или "$500–$1500"
  owner: null, // TODO-ДАННЫЕ: имя фотографа, должность, фото, соцсети
  twitterHandle: null,
};
