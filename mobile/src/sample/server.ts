import * as A from '../api/types';
import raw from './catalog.json';

interface RawProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: string;
  kind: string;
  price: string;
  sale_price: string | null;
  condition: string;
  stock: number;
  low: number;
  f: boolean;
  t: boolean;
  n: boolean;
  views: number;
  created: string;
  color: string;
  weight: string | null;
  warranty: string;
  short: string;
  desc: string;
  specs: string[][];
  variants: { id: number; name: string; mod: string; stock: number; color_code: string; sku: string }[];
  faqs: string[][];
  reviews: A.Review[];
}
interface Account {
  user: A.User;
  password: string;
  wishlist: string[];
  reset?: string;
  reviews: A.MyReview[];
}
type Result = { status: number; data?: unknown };
type Body = Record<string, unknown>;

const db = raw as unknown as {
  products: RawProduct[];
  categories: {
    id: number;
    name: string;
    slug: string;
    parent: number | null;
    icon: string;
    color: string;
    description: string;
  }[];
  brands: { id: number; name: string; slug: string; is_featured: boolean; description: string }[];
  why: A.Feature[];
  testimonials: A.Testimonial[];
  social: { platform: string; url: string }[];
  availability: A.Availability[];
  store: Record<string, string>;
  services: (A.Service & { description: string; features: A.Feature[] })[];
  areas: (A.Area & {
    description: string;
    contact_phone: string;
    contact_email: string;
    address: string;
    pincodes: string;
  })[];
  faqcats: { id: number; name: string; slug: string; icon: string }[];
  faqs: { id: number; category: number; question: string; answer: string }[];
  pages: A.PageDetail[];
  blogcats: Omit<A.BlogCategory, 'post_count'>[];
  posts: {
    id: number;
    title: string;
    slug: string;
    category: number;
    excerpt: string;
    content: string;
    is_featured: boolean;
    allow_comments: boolean;
    views_count: number;
    published_at: string;
    updated_at: string;
  }[];
};

const bySlug = new Map(db.products.map((p) => [p.slug, p]));
const byId = new Map(db.products.map((p) => [p.id, p]));
const catBySlug = new Map(db.categories.map((c) => [c.slug, c]));
const catById = new Map(db.categories.map((c) => [c.id, c]));
const brandBySlug = new Map(db.brands.map((b) => [b.slug, b]));

/** Which illustration stands in for a photo: sample products have no pictures. */
const kindById = new Map(db.products.map((p) => [p.id, { kind: p.kind, color: p.color }]));
export const sampleLook = (id: string) => kindById.get(id);

const ok = (data?: unknown, status = 200): Result => ({ status, data });
const bad = (data: object, status = 400): Result => ({ status, data });
const missing = (what: string) => bad({ detail: `No ${what} matches the given query.` }, 404);

const accounts = new Map<string, Account>();
const tokens = new Map<string, Account>();
const voted = new Set<string>();
const subscribers = new Set<string>();
let nextId = 5000;
const secret = () => Array.from({ length: 20 }, () => Math.floor(Math.random() * 36).toString(36)).join('');

export const SAMPLE_LOGIN = { email: 'shopper@example.com', password: 'sample-pass-24' };
accounts.set(SAMPLE_LOGIN.email, {
  user: {
    id: 1,
    username: SAMPLE_LOGIN.email,
    email: SAMPLE_LOGIN.email,
    first_name: 'Sample',
    last_name: 'Shopper',
    date_joined: '2026-09-01T10:00:00+05:30',
  },
  password: SAMPLE_LOGIN.password,
  wishlist: [],
  reviews: [],
});
/** Stands in for the reset email, which the sample store cannot send. */
export function sampleResetEmail(email: string) {
  const a = accounts.get(email.trim().toLowerCase());
  return a?.reset ? { uid: String(a.user.id), token: a.reset } : null;
}

const priceOf = (p: RawProduct) => p.sale_price ?? p.price;
const rating = (p: RawProduct) =>
  p.reviews.length
    ? Math.round((p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length) * 10) / 10
    : 0;

function card(p: RawProduct, me?: Account): A.ProductCard {
  const c = catBySlug.get(p.category)!;
  const parent = c.parent ? catById.get(c.parent) : null;
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    brand: brandBySlug.get(p.brand)?.name ?? null,
    brand_slug: p.brand,
    category: parent ? `${parent.name} › ${c.name}` : c.name,
    category_slug: c.slug,
    price: p.price,
    sale_price: p.sale_price,
    effective_price: priceOf(p),
    discount_percent: p.sale_price ? Math.floor((1 - Number(p.sale_price) / Number(p.price)) * 100) : 0,
    condition: p.condition,
    is_in_stock: p.stock > 0,
    average_rating: rating(p),
    review_count: p.reviews.length,
    is_featured: p.f,
    is_trending: p.t,
    is_new_arrival: p.n,
    primary_image: null,
    is_wishlisted: !!me?.wishlist.includes(p.id),
  };
}
function category(c: (typeof db.categories)[number]): A.Category {
  return {
    ...c,
    parent_slug: c.parent ? catById.get(c.parent)!.slug : null,
    image: null,
    banner: null,
    banner_mobile: null,
    is_featured: !c.parent,
    product_count: db.products.filter((p) => p.category === c.slug).length,
  };
}
const crumbs = (slug: string): A.Crumb[] => {
  const c = catBySlug.get(slug)!;
  const own = { name: c.name, slug: c.slug };
  return c.parent ? [...crumbs(catById.get(c.parent)!.slug), own] : [own];
};
const brand = (b: (typeof db.brands)[number]): A.Brand => ({ ...b, logo: null, website: '' });
const service = ({ description, features, ...s }: (typeof db.services)[number]): A.Service => ({
  ...s,
  image: null,
});
const area = ({ id, city, slug, state, is_featured }: A.Area): A.Area => ({
  id,
  city,
  slug,
  state,
  is_featured,
});

const banner = (
  id: number,
  slug: string,
  title: string,
  subtitle: string,
  badge_text: string,
  banner_type: string,
): A.Banner => ({
  id,
  title,
  subtitle,
  badge_text,
  banner_type,
  image: null,
  mobile_image: null,
  link: `/products/${slug}/`,
  button_text: 'See details',
});
const banners: A.Banner[] = [
  banner(
    1,
    'sony-wh-1000xm5',
    'Quiet, wherever you are',
    'Sony WH-1000XM5 with 30-hour battery',
    'Audio',
    'hero',
  ),
  banner(2, 'lg-55inch-c4-oled', 'Movie night, perfected', 'LG 55-inch C4 OLED', 'TVs', 'hero'),
  banner(3, 'apple-macbook-air-13-inch-m3', 'Light work', 'MacBook Air 13-inch with M3', 'Laptops', 'hero'),
  banner(
    4,
    'canon-eos-r50',
    'Start shooting better',
    'Canon EOS R50 mirrorless, ready to travel',
    'Cameras',
    'promo',
  ),
  banner(
    5,
    'samsung-8kg-front-load-with-ai-ecobubble',
    'Laundry that thinks',
    'Samsung 8 kg front load with AI Ecobubble',
    'Home appliances',
    'category',
  ),
];

function page<T>(items: T[], q: URLSearchParamsLike, path: string): Result {
  const size = 24;
  const n = Math.max(1, Number(q.get('page')) || 1);
  if (n > 1 && (n - 1) * size >= items.length) return bad({ detail: 'Invalid page.' }, 404);
  const link = (k: number) => `https://sample.invalid/api/v1/${path}?page=${k}`;
  return ok({
    count: items.length,
    next: n * size < items.length ? link(n + 1) : null,
    previous: n > 1 ? link(n - 1) : null,
    results: items.slice((n - 1) * size, n * size),
  });
}

interface URLSearchParamsLike {
  get(k: string): string;
}
function parse(url: string): { path: string; q: URLSearchParamsLike } {
  const [path, search = ''] = url.split('?');
  const m = new Map(
    search
      .split('&')
      .filter(Boolean)
      .map((s) => {
        const i = s.indexOf('=');
        return [s.slice(0, i), decodeURIComponent(s.slice(i + 1))] as const;
      }),
  );
  return { path, q: { get: (k) => m.get(k) ?? '' } };
}
const list = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
const text = (b: Body, k: string) => String(b[k] ?? '').trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkForm(
  b: Body,
  me: Account | undefined,
  rules: Record<string, [number, number] | 'email' | 'phone'>,
): object | null {
  const data: Body = { ...b };
  if (me) {
    data.name = text(b, 'name') || `${me.user.first_name} ${me.user.last_name}`.trim() || me.user.username;
    data.email = text(b, 'email') || me.user.email;
  }
  const errors: Record<string, string[]> = {};
  for (const [field, rule] of Object.entries(rules)) {
    const v = text(data, field);
    if (rule === 'phone') {
      if (
        (v && !/^[\d+()\-.\s]{7,}$/.test(v)) ||
        (v && (v.replace(/\D/g, '').length < 7 || v.replace(/\D/g, '').length > 15))
      )
        errors[field] = ['Enter a valid phone number.'];
    } else if (!v) {
      if (rule === 'email' || rule[0] > 0) errors[field] = ['This field is required.'];
    } else if (rule === 'email') {
      if (!EMAIL.test(v)) errors[field] = ['Enter a valid email address.'];
    } else if (v.length < rule[0])
      errors[field] = [`Ensure this value has at least ${rule[0]} characters (it has ${v.length}).`];
    else if (v.length > rule[1])
      errors[field] = [`Ensure this value has at most ${rule[1]} characters (it has ${v.length}).`];
  }
  return Object.keys(errors).length ? errors : null;
}
const PERSON = { name: [2, 100] as [number, number], email: 'email' as const };
const MESSAGE: [number, number] = [10, 2000];

function passwordProblems(pw: string, email: string): string[] {
  const out: string[] = [];
  if (pw.length < 8) out.push('This password is too short. It must contain at least 8 characters.');
  if (/^\d+$/.test(pw)) out.push('This password is entirely numeric.');
  if (['password', 'password1', '12345678', 'qwertyui', 'qwerty123'].includes(pw.toLowerCase()))
    out.push('This password is too common.');
  if (email && pw.toLowerCase().includes(email.split('@')[0].toLowerCase()))
    out.push('The password is too similar to the email.');
  return out;
}
function open(a: Account, status = 200): Result {
  let token = [...tokens].find(([, v]) => v === a)?.[0];
  if (!token) {
    token = secret();
    tokens.set(token, a);
  }
  return ok({ token, user: a.user }, status);
}
const revoke = (a: Account) => {
  for (const [t, v] of tokens) if (v === a) tokens.delete(t);
};

function filterProducts(q: URLSearchParamsLike): RawProduct[] {
  let ps = [...db.products];
  const on = (k: string) => ['1', 'true', 'yes'].includes(q.get(k));
  if (q.get('ids')) {
    const ids = list(q.get('ids'));
    ps = ps.filter((p) => ids.includes(p.id));
  }
  if (q.get('category')) {
    const c = catBySlug.get(q.get('category'));
    if (!c) return [];
    const slugs = new Set([c.slug, ...db.categories.filter((x) => x.parent === c.id).map((x) => x.slug)]);
    ps = ps.filter((p) => slugs.has(p.category));
  }
  const brands = list(q.get('brand'));
  if (brands.length) ps = ps.filter((p) => brands.includes(p.brand));
  const colors = list(q.get('color')).map((c) => c.toLowerCase());
  if (colors.length) ps = ps.filter((p) => colors.includes(p.color.toLowerCase()));
  if (q.get('condition')) ps = ps.filter((p) => p.condition === q.get('condition'));
  if (q.get('min_price')) ps = ps.filter((p) => Number(p.price) >= Number(q.get('min_price')));
  if (q.get('max_price')) ps = ps.filter((p) => Number(p.price) <= Number(q.get('max_price')));
  if (q.get('min_rating'))
    ps = ps.filter((p) => p.reviews.length > 0 && rating(p) >= Number(q.get('min_rating')));
  if (q.get('min_discount'))
    ps = ps.filter(
      (p) =>
        p.sale_price &&
        Number(p.sale_price) <= (Number(p.price) * (100 - Number(q.get('min_discount')))) / 100,
    );
  if (on('in_stock')) ps = ps.filter((p) => p.stock > 0);
  if (on('on_sale')) ps = ps.filter((p) => p.sale_price);
  if (on('new_arrival')) ps = ps.filter((p) => p.n);
  if (on('featured')) ps = ps.filter((p) => p.f);
  if (on('trending')) ps = ps.filter((p) => p.t);
  if (q.get('search')) {
    const words = q.get('search').toLowerCase().split(/\s+/);
    ps = ps.filter((p) => {
      const hay =
        `${p.name} ${p.short} ${p.sku} ${brandBySlug.get(p.brand)?.name} ${catBySlug.get(p.category)?.name}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }
  const order = q.get('ordering') || '-created_at';
  const key = order.replace('-', '');
  const value = (p: RawProduct): number | string =>
    key === 'price'
      ? Number(p.price)
      : key === 'name'
        ? p.name.toLowerCase()
        : key === 'views_count'
          ? p.views
          : key === 'avg_rating'
            ? rating(p)
            : p.created;
  const dir = order.startsWith('-') ? -1 : 1;
  return ps.sort((a, b) => {
    const x = value(a),
      y = value(b);
    return x < y ? -dir : x > y ? dir : 0;
  });
}

const GOES_WITH: Record<string, string[]> = {
  phone: ['earbuds', 'powerbank', 'charger', 'watch'],
  tablet: ['keyboard', 'earbuds', 'charger'],
  laptop: ['mouse', 'keyboard', 'ssd', 'monitor'],
  desktop: ['monitor', 'keyboard', 'mouse'],
  aio: ['keyboard', 'mouse', 'printer'],
  mini: ['monitor', 'keyboard'],
  monitor: ['keyboard', 'mouse', 'desktop'],
  tv: ['soundbar', 'console'],
  console: ['gamepad', 'headset', 'tv'],
  handheld: ['headset', 'powerbank'],
  camera: ['ssd', 'powerbank'],
  soundbar: ['tv'],
};
function related(p: RawProduct, me?: Account): A.Related {
  const score = (o: RawProduct) =>
    (o.brand === p.brand && o.category === p.category ? 50 : 0) +
    (o.category === p.category ? 20 : 0) +
    (o.brand === p.brand ? 15 : 0) +
    (o.category === p.category && Math.abs(Number(o.price) - Number(p.price)) <= Number(p.price) * 0.3
      ? 30
      : 0);
  const others = db.products.filter((o) => o !== p);
  const cards = (ps: RawProduct[], n: number) => ps.slice(0, n).map((o) => card(o, me));
  return {
    related: cards(
      others.filter((o) => score(o) > 0).sort((a, b) => score(b) - score(a)),
      8,
    ),
    frequently_viewed_together: cards(
      (GOES_WITH[p.kind] ?? [])
        .map((k) => others.find((o) => o.kind === k && o.f) ?? others.find((o) => o.kind === k))
        .filter((o): o is RawProduct => !!o),
      4,
    ),
    popular_in_category: cards(
      others.filter((o) => o.category === p.category).sort((a, b) => b.views - a.views),
      4,
    ),
    same_brand: cards(
      others.filter((o) => o.brand === p.brand),
      4,
    ),
  };
}

function detail(p: RawProduct, me?: Account): A.ProductDetail {
  return {
    ...card(p, me),
    short_description: p.short,
    description: p.desc,
    stock: p.stock,
    is_low_stock: p.stock > 0 && p.stock <= p.low,
    savings_amount: p.sale_price ? (Number(p.price) - Number(p.sale_price)).toFixed(2) : '0.00',
    warranty: p.warranty,
    color: p.color,
    weight: p.weight,
    images: [],
    specifications: p.specs.map(([name, value]) => ({ name, value })),
    variants: p.variants.map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku,
      price_modifier: v.mod,
      price: (Number(priceOf(p)) + Number(v.mod)).toFixed(2),
      stock: v.stock,
      image: null,
      color_code: v.color_code,
    })),
    faqs: p.faqs.map(([question, answer]) => ({ question, answer })),
    rating_distribution: [5, 4, 3, 2, 1].map((stars) => {
      const count = p.reviews.filter((r) => r.rating === stars).length;
      return { stars, count, percent: p.reviews.length ? Math.round((count / p.reviews.length) * 100) : 0 };
    }),
    reviews: p.reviews.slice(0, 10),
    breadcrumbs: crumbs(p.category),
    web_url: `https://sample.invalid/products/${p.slug}/`,
  };
}

function compare(ids: string[], me?: Account): A.Comparison {
  const ps = [...new Set(ids)]
    .slice(0, 3)
    .map((id) => byId.get(id))
    .filter((p): p is RawProduct => !!p);
  const row = (label: string, values: (string | null | undefined)[]): A.CompareRow => {
    const v = values.map((x) => x || null);
    return { label, values: v, differs: new Set(v).size > 1 };
  };
  const names = [...new Set(ps.flatMap((p) => p.specs.map((s) => s[0])))].sort();
  const prices = ps.map((p) => Number(priceOf(p)));
  return {
    products: ps.map((p) => card(p, me)),
    general_rows: [
      row(
        'Brand',
        ps.map((p) => brandBySlug.get(p.brand)?.name),
      ),
      row(
        'Category',
        ps.map((p) => catBySlug.get(p.category)?.name),
      ),
      row(
        'Condition',
        ps.map((p) => CONDITIONS.find((c) => c.value === p.condition)?.label),
      ),
      row(
        'Warranty',
        ps.map((p) => p.warranty),
      ),
      row(
        'Color',
        ps.map((p) => p.color),
      ),
      row(
        'Weight',
        ps.map((p) => p.weight && `${Number(p.weight)} kg`),
      ),
      row(
        'SKU',
        ps.map((p) => p.sku),
      ),
    ].filter((r) => r.values.some(Boolean)),
    spec_rows: names.map((n) =>
      row(
        n,
        ps.map((p) => p.specs.find((s) => s[0] === n)?.[1]),
      ),
    ),
    best_price: ps.length > 1 ? Math.min(...prices).toFixed(2) : null,
    price_differs: new Set(prices).size > 1,
    max_products: 3,
  };
}

const CONDITIONS = [
  { value: 'new', label: 'New' },
  { value: 'refurbished', label: 'Refurbished' },
  { value: 'open_box', label: 'Open Box' },
];
const LABELS: Record<string, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  whatsapp: 'WhatsApp',
};
const config = (): A.Config => ({
  store: { ...(db.store as unknown as A.Config['store']), logo: null, favicon: null },
  social_links: db.social.map((s) => ({ ...s, label: LABELS[s.platform] ?? s.platform })),
  pages: db.pages.map(({ title, slug, icon }) => ({ title, slug, icon })),
  choices: {
    product_condition: CONDITIONS,
    product_ordering: [
      ['-created_at', 'Newest'],
      ['price', 'Price: low to high'],
      ['-price', 'Price: high to low'],
      ['-views_count', 'Popular'],
      ['-avg_rating', 'Top rated'],
      ['name', 'Name A–Z'],
    ].map(([value, label]) => ({ value, label })),
    contact_inquiry_type: [
      ['general', 'General'],
      ['product', 'Product'],
      ['service', 'Service'],
      ['bulk', 'Bulk Order'],
      ['support', 'Support'],
    ].map(([value, label]) => ({ value, label })),
    banner_type: [
      ['hero', 'Hero Banner'],
      ['promo', 'Promotional Banner'],
      ['category', 'Category Banner'],
      ['sidebar', 'Sidebar Banner'],
    ].map(([value, label]) => ({ value, label })),
  },
});
/** Take turns between categories so a home row isn't eight of the same thing. */
function mixed(ps: RawProduct[], n = 8): RawProduct[] {
  const seen = new Map<string, number>();
  return ps
    .map((p, i) => {
      const k = seen.get(p.kind) ?? 0;
      seen.set(p.kind, k + 1);
      return { p, k, i };
    })
    .sort((a, b) => a.k - b.k || a.i - b.i)
    .slice(0, n)
    .map((x) => x.p);
}

const postCard = (p: (typeof db.posts)[number]): A.BlogPost => {
  const c = db.blogcats.find((x) => x.id === p.category);
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: c?.name ?? null,
    category_slug: c?.slug ?? null,
    author: `${db.store.name} Team`,
    featured_image: null,
    excerpt: p.excerpt,
    is_featured: p.is_featured,
    reading_minutes: Math.max(1, Math.round(p.content.split(/\s+/).length / 200)),
    views_count: p.views_count ?? 0,
    published_at: p.published_at,
  };
};
const TAGS: Record<number, string[]> = {
  1: ['laptops', 'buying-guide', '2026'],
  2: ['apple', 'iphone', 'review'],
  3: ['5g', 'networking', 'gujarat'],
  4: ['battery', 'tips', 'smartphones'],
  5: ['tv', 'oled', 'qled'],
};

export function handle(method: string, url: string, body: Body = {}, token: string | null = null): Result {
  const { path, q } = parse(url);
  const me = token ? tokens.get(token) : undefined;
  if (token && !me) return bad({ detail: 'Invalid token.' }, 401);
  const seg = path.split('/').filter(Boolean).map(decodeURIComponent);
  const [a, b, c] = seg;
  const get = method === 'GET';
  const needLogin = () => bad({ detail: 'Authentication credentials were not provided.' }, 401);

  if (a === 'auth') {
    const route = `${method} ${seg.slice(1).join('/')}`;
    const email = text(body, 'email').toLowerCase();
    const pw = String(body.password ?? '');
    switch (route) {
      case 'POST register': {
        if (!EMAIL.test(email)) return bad({ email: ['Enter a valid email address.'] });
        if (accounts.has(email)) return bad({ email: ['An account with this email already exists.'] });
        const problems = passwordProblems(pw, email);
        if (problems.length) return bad({ password: problems });
        const acc: Account = {
          user: {
            id: ++nextId,
            username: email,
            email,
            first_name: text(body, 'first_name'),
            last_name: text(body, 'last_name'),
            date_joined: new Date().toISOString(),
          },
          password: pw,
          wishlist: [],
          reviews: [],
        };
        accounts.set(email, acc);
        return open(acc, 201);
      }
      case 'POST login': {
        const login = text(body, 'login').toLowerCase();
        if (!login || !pw) return bad({ detail: 'Enter your email and password.' });
        const acc = accounts.get(login);
        return acc && acc.password === pw ? open(acc) : bad({ detail: 'Incorrect email or password.' });
      }
      case 'POST password-reset': {
        const acc = accounts.get(email);
        if (acc) acc.reset = secret().slice(0, 12);
        return ok({
          detail: 'If an account exists for that email, we have sent password reset instructions to it.',
        });
      }
      case 'POST password-reset/confirm': {
        const acc = [...accounts.values()].find((x) => String(x.user.id) === text(body, 'uid'));
        if (!acc?.reset || acc.reset !== text(body, 'token'))
          return bad({ detail: 'This reset code is invalid or has expired. Please request a new one.' });
        const problems = passwordProblems(String(body.new_password ?? ''), acc.user.email);
        if (problems.length) return bad({ new_password: problems });
        acc.password = String(body.new_password);
        acc.reset = undefined;
        revoke(acc);
        return open(acc);
      }
    }
    if (!me) return needLogin();
    switch (route) {
      case 'POST logout':
        revoke(me);
        return ok(undefined, 204);
      case 'GET me':
        return ok(me.user);
      case 'PATCH me': {
        if ('email' in body) {
          if (!EMAIL.test(email)) return bad({ email: ['Enter a valid email address.'] });
          if (email !== me.user.email && accounts.has(email))
            return bad({ email: ['An account with this email already exists.'] });
          accounts.delete(me.user.email);
          accounts.set(email, me);
        }
        me.user = {
          ...me.user,
          ...('email' in body ? { email } : null),
          ...('first_name' in body ? { first_name: text(body, 'first_name') } : null),
          ...('last_name' in body ? { last_name: text(body, 'last_name') } : null),
        };
        return ok(me.user);
      }
      case 'GET me/reviews':
        return page(me.reviews, q, path);
      case 'POST change-password': {
        if (body.old_password !== me.password)
          return bad({ old_password: ['Your current password is incorrect.'] });
        const problems = passwordProblems(String(body.new_password ?? ''), me.user.email);
        if (problems.length) return bad({ new_password: problems });
        me.password = String(body.new_password);
        revoke(me);
        return open(me);
      }
      case 'POST delete-account':
        if (pw !== me.password) return bad({ password: ['Your password is incorrect.'] });
        revoke(me);
        accounts.delete(me.user.email);
        return ok(undefined, 204);
    }
  }

  if (a === 'wishlist') {
    if (!me) return needLogin();
    if (get && b === 'ids') return ok(me.wishlist);
    if (get)
      return page(
        me.wishlist.map((id) => ({ product: card(byId.get(id)!, me), added_at: new Date().toISOString() })),
        q,
        path,
      );
    if (method === 'DELETE') {
      me.wishlist = me.wishlist.filter((id) => id !== b);
      return ok(undefined, 204);
    }
    if (b === 'sync') {
      for (const id of (body.product_ids as string[] | undefined) ?? [])
        if (byId.has(id) && !me.wishlist.includes(id)) me.wishlist = [...me.wishlist, id];
      return ok(me.wishlist);
    }
    const id = text(body, 'product_id');
    if (!byId.has(id)) return bad({ product_id: ['A valid product id is required.'] });
    const had = me.wishlist.includes(id);
    if (!had) me.wishlist = [id, ...me.wishlist];
    return ok({ detail: 'Saved to your wishlist.', ids: me.wishlist }, had ? 200 : 201);
  }

  if (a === 'products') {
    if (!b)
      return page(
        filterProducts(q).map((p) => card(p, me)),
        q,
        path,
      );
    if (b === 'compare') return ok(compare(list(q.get('ids')), me));
    if (b === 'search-suggestions') {
      const s = q.get('q').trim().toLowerCase();
      if (s.length < 2) return ok({ products: [], categories: [], brands: [] });
      const named = <T extends { name: string; slug: string }>(xs: T[]) =>
        xs
          .filter((x) => x.name.toLowerCase().includes(s))
          .slice(0, 5)
          .map(({ name, slug }) => ({ name, slug }));
      return ok({
        products: db.products
          .filter(
            (p) =>
              `${p.name} ${brandBySlug.get(p.brand)?.name}`.toLowerCase().includes(s) ||
              p.sku.toLowerCase() === s,
          )
          .sort((x, y) => Number(y.f) - Number(x.f) || y.views - x.views)
          .slice(0, 6)
          .map((p) => card(p, me)),
        categories: named(db.categories),
        brands: named(db.brands),
      });
    }
    const p = bySlug.get(b);
    if (!p) return missing('Product');
    if (!c) {
      p.views += 1;
      return ok(detail(p, me));
    }
    if (c === 'related') return ok(related(p, me));
    if (c === 'reviews' && get) {
      const s = q.get('sort');
      const recent = (x: A.Review, y: A.Review) => y.created_at.localeCompare(x.created_at);
      return page(
        [...p.reviews].sort(
          (x, y) =>
            (s === 'helpful'
              ? y.helpful_count - x.helpful_count
              : s === 'rating_high'
                ? y.rating - x.rating
                : s === 'rating_low'
                  ? x.rating - y.rating
                  : 0) || recent(x, y),
        ),
        q,
        path,
      );
    }
    if (c === 'reviews') {
      const errors = checkForm(body, me, {
        ...PERSON,
        content: MESSAGE,
        title: [0, 200],
        pros: [0, 1000],
        cons: [0, 1000],
      });
      const stars = Number(body.rating);
      if (errors || !(stars >= 1 && stars <= 5))
        return bad({
          ...errors,
          ...(stars >= 1 && stars <= 5 ? null : { rating: ['Please select a rating between 1 and 5.'] }),
        });
      const review: A.MyReview = {
        id: ++nextId,
        name: text(body, 'name') || me?.user.first_name || '',
        rating: stars,
        title: text(body, 'title'),
        content: text(body, 'content'),
        pros: text(body, 'pros'),
        cons: text(body, 'cons'),
        is_verified_purchase: false,
        helpful_count: 0,
        created_at: new Date().toISOString(),
        is_approved: false,
        product: { id: p.id, name: p.name, slug: p.slug },
      };
      if (me) me.reviews = [review, ...me.reviews];
      return ok({ detail: 'Thank you! Your review is pending approval.', review }, 201);
    }
    if (c === 'inquiry') {
      const errors = checkForm(body, me, { ...PERSON, phone: 'phone', message: MESSAGE });
      return errors ? bad(errors) : ok({ detail: 'Enquiry sent! We will respond within 24 hours.' }, 201);
    }
  }
  if (a === 'reviews' && c === 'helpful') {
    const r = db.products.flatMap((p) => p.reviews).find((x) => x.id === Number(b));
    if (!r) return missing('Review');
    const key = `${me?.user.id ?? 'guest'}:${b}`;
    const counted = !voted.has(key);
    if (counted) {
      voted.add(key);
      r.helpful_count += 1;
    }
    return ok({ helpful_count: r.helpful_count, counted });
  }
  if (a === 'categories') {
    if (b === 'tree')
      return ok(
        db.categories
          .filter((x) => !x.parent)
          .map((x) => ({
            ...category(x),
            children: db.categories
              .filter((k) => k.parent === x.id)
              .map((k) => ({ ...category(k), children: [] })),
          })),
      );
    if (b) {
      const x = catBySlug.get(b);
      return x
        ? ok({
            ...category(x),
            breadcrumbs: crumbs(b),
            children: db.categories
              .filter((k) => k.parent === x.id)
              .map((k) => ({ id: k.id, name: k.name, slug: k.slug, icon: k.icon, image: null })),
          })
        : missing('Category');
    }
    const s = q.get('search').toLowerCase();
    return page(
      db.categories
        .filter(
          (x) =>
            (!q.get('root') || !x.parent) &&
            (!q.get('featured') || !x.parent) &&
            (!q.get('parent') || catById.get(x.parent ?? 0)?.slug === q.get('parent')) &&
            x.name.toLowerCase().includes(s),
        )
        .map(category),
      q,
      path,
    );
  }
  if (a === 'brands') {
    if (b) {
      const x = brandBySlug.get(b);
      return x ? ok(brand(x)) : missing('Brand');
    }
    return page(
      db.brands
        .filter(
          (x) =>
            (!q.get('featured') || x.is_featured) &&
            x.name.toLowerCase().includes(q.get('search').toLowerCase()),
        )
        .sort((x, y) => x.name.localeCompare(y.name))
        .map(brand),
      q,
      path,
    );
  }
  if (a === 'home') {
    const cards = (ps: RawProduct[]) => mixed(ps).map((p) => card(p, me));
    const recent = filterProducts({ get: () => '' });
    return ok({
      hero_banners: banners.filter((x) => x.banner_type === 'hero'),
      promo_banners: banners.filter((x) => x.banner_type === 'promo'),
      featured_categories: db.categories.filter((x) => !x.parent).map(category),
      featured_brands: db.brands.filter((x) => x.is_featured).map(brand),
      featured_products: cards(recent.filter((p) => p.f)),
      trending_products: cards(recent.filter((p) => p.t).reverse()),
      new_arrivals: cards(recent.filter((p) => p.n)),
      deals: cards(
        recent
          .filter((p) => p.sale_price && p.stock > 0)
          .sort((x, y) => Number(y.price) - Number(y.sale_price) - Number(x.price) + Number(x.sale_price)),
      ),
      services: db.services.slice(0, 6).map(service),
      serving_areas: db.areas.filter((x) => x.is_featured).map(area),
      testimonials: db.testimonials.map((t) => ({ ...t, avatar: null })),
      why_choose_us: db.why,
    } satisfies A.Home);
  }
  if (a === 'config') return ok(config());
  if (a === 'banners') {
    if (b) {
      const x = banners.find((k) => k.id === Number(b));
      return x ? ok(x) : missing('Banner');
    }
    return ok(banners.filter((x) => !q.get('type') || x.banner_type === q.get('type')));
  }
  if (a === 'testimonials') {
    const all = db.testimonials.map((t) => ({ ...t, avatar: null }));
    if (b) {
      const x = all.find((k) => k.id === Number(b));
      return x ? ok(x) : missing('Testimonial');
    }
    return ok(all);
  }
  if (a === 'services') {
    if (!b) return ok(db.services.filter((s) => !q.get('featured') || s.is_featured).map(service));
    const s = db.services.find((x) => x.slug === b);
    if (!s) return missing('Service');
    if (get)
      return ok({
        ...service(s),
        description: s.description,
        features: s.features,
        banner: null,
        cta_text: 'Enquire now',
        cta_link: '',
      });
    const errors = checkForm(body, me, {
      ...PERSON,
      phone: 'phone',
      city: text(body, 'city') ? [2, 100] : [0, 100],
      message: MESSAGE,
    });
    return errors
      ? bad(errors)
      : ok({ detail: 'Thank you! Our team will contact you shortly about this service.' }, 201);
  }
  if (a === 'serving-areas') {
    const pins = (s: string) => list(s);
    if (!b) return ok(db.areas.map(area));
    if (b === 'check') {
      const pincode = q.get('pincode');
      if (!/^\d{6}$/.test(pincode)) return bad({ pincode: ['Enter a 6-digit pincode.'] });
      const found = db.areas.filter((x) => pins(x.pincodes).includes(pincode)).map(area);
      return ok({ pincode, serviceable: found.length > 0, areas: found });
    }
    const x = db.areas.find((k) => k.slug === b);
    return x
      ? ok({
          ...area(x),
          description: x.description,
          contact_phone: x.contact_phone,
          contact_email: x.contact_email,
          address: x.address,
          pincodes: pins(x.pincodes),
          map_embed: '',
          available_services: db.availability,
        })
      : missing('ServingArea');
  }
  if (a === 'service-availability') {
    if (b) {
      const x = db.availability.find((k) => k.id === Number(b));
      return x ? ok(x) : missing('ServiceAvailability');
    }
    return q.get('area') && !db.areas.some((x) => x.slug === q.get('area'))
      ? missing('ServingArea')
      : ok(db.availability);
  }
  if (a === 'faqs')
    return ok(
      db.faqcats
        .map((k) => ({
          name: k.name,
          slug: k.slug,
          icon: k.icon,
          faqs: db.faqs
            .filter((f) => f.category === k.id)
            .map(({ id, question, answer }) => ({ id, question, answer })),
        }))
        .filter((g) => g.faqs.length),
    );
  if (a === 'pages') {
    if (!b) return ok(db.pages.map(({ title, slug, icon }) => ({ title, slug, icon })));
    const x = db.pages.find((k) => k.slug === b);
    return x ? ok(x) : missing('FlatPage');
  }
  if (a === 'blog' && b === 'categories') {
    const all = db.blogcats.map((k) => ({
      ...k,
      post_count: db.posts.filter((p) => p.category === k.id).length,
    }));
    if (!c) return ok(all);
    const x = all.find((k) => k.slug === c);
    return x ? ok(x) : missing('BlogCategory');
  }
  if (a === 'blog' && b === 'posts') {
    const newest = [...db.posts].sort((x, y) =>
      q.get('ordering') === '-views_count'
        ? y.views_count - x.views_count
        : y.published_at.localeCompare(x.published_at),
    );
    if (!c) {
      const s = q.get('search').toLowerCase();
      return page(
        newest
          .filter(
            (p) =>
              (!q.get('category') || postCard(p).category_slug === q.get('category')) &&
              (!q.get('tag') || TAGS[p.id]?.includes(q.get('tag'))) &&
              (!q.get('featured') || p.is_featured) &&
              `${p.title} ${p.excerpt} ${p.content}`.toLowerCase().includes(s),
          )
          .map(postCard),
        q,
        path,
      );
    }
    const p = db.posts.find((k) => k.slug === c);
    if (!p) return missing('BlogPost');
    if (!seg[3])
      return ok({
        ...postCard(p),
        content: p.content,
        tags: TAGS[p.id] ?? [],
        allow_comments: p.allow_comments ?? true,
        comment_count: 0,
        related_posts: newest
          .filter((k) => k !== p && k.category === p.category)
          .slice(0, 3)
          .map(postCard),
        updated_at: p.updated_at,
        web_url: `https://sample.invalid/blog/${p.slug}/`,
      });
    if (get) return page([], q, path);
    const errors = checkForm(body, me, { ...PERSON, content: MESSAGE });
    return errors
      ? bad(errors)
      : ok({ detail: 'Thank you! Your comment will appear after moderation.' }, 201);
  }
  if (a === 'contact' && !get) {
    const errors = checkForm(body, me, { ...PERSON, phone: 'phone', subject: [2, 200], message: MESSAGE });
    return errors ? bad(errors) : ok({ detail: 'Thank you! We will get back to you shortly.' }, 201);
  }
  if (a === 'newsletter' && !get) {
    const email = text(body, 'email').toLowerCase();
    if (!EMAIL.test(email)) return bad({ email: ['Enter a valid email address.'] });
    const had = subscribers.has(email);
    subscribers.add(email);
    return ok(
      { detail: had ? 'You are already subscribed!' : 'Successfully subscribed to our newsletter!' },
      had ? 200 : 201,
    );
  }
  return bad({ detail: 'Not found.' }, 404);
}
