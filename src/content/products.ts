/**
 * SPRAX GLOBAL's own products, in three groups.
 *
 * Names are as supplied by SPRAX GLOBAL (title case, "E-Commerce" hyphenated).
 * Descriptions, features and audiences are DRAFT copy for client review: they
 * describe what each kind of product does and make no claims about technology,
 * users, results or licences. Every `null` fact is awaiting confirmation and
 * renders as a "To be confirmed" marker (see <Pending />), or is left out in a
 * launch build.
 */

import type { RibbonFormId } from '../components/ribbon/forms';
import type { Capability } from './services';

export type ProductGroupId = 'assets' | 'community' | 'commerce';

export interface ProductGroup {
  id: ProductGroupId;
  name: string;
  metal: 'navy' | 'gold' | 'silver';
  description: string;
}

export const PRODUCT_GROUPS: Record<ProductGroupId, ProductGroup> = {
  assets: {
    id: 'assets',
    name: 'Digital assets & blockchain',
    metal: 'gold',
    description: 'A blockchain of our own, and products for holding, trading and tokenising digital assets.',
  },
  community: {
    id: 'community',
    name: 'Communication & community',
    metal: 'navy',
    description: 'Products that let people message, meet and share with each other.',
  },
  commerce: {
    id: 'commerce',
    name: 'Commerce, media & entertainment',
    metal: 'silver',
    description: 'Products for selling online, reading and playing.',
  },
};

export const PRODUCT_GROUP_ORDER: ProductGroupId[] = ['assets', 'community', 'commerce'];

export type ProductStatus = 'Live' | 'Beta' | 'Coming soon';

export interface Product {
  slug: string;
  number: string;
  name: string;
  group: ProductGroupId;
  form: RibbonFormId;
  /** one line, used on cards and as the page description */
  short: string;
  summary: string;
  features: Capability[];
  audience: string[];
  /** digital-asset products: the page shows a risk warning */
  digitalAsset: boolean;

  // ---- Awaiting confirmation from SPRAX GLOBAL (null = "To be confirmed") ----
  status: ProductStatus | null;
  /** the product's own website or app page */
  url: string | null;
  /** e.g. "Web, iOS and Android" */
  platforms: string | null;
  /** countries or regions where it is offered */
  availability: string | null;
  /** the company that runs the product */
  operator: string | null;
  /** licence or registration that covers it, if any */
  licence: string | null;
}

/** Facts not supplied yet: the same for every product until SPRAX GLOBAL confirms them. */
const PENDING = { status: null, url: null, platforms: null, availability: null, operator: null, licence: null } as const;

export const DIGITAL_ASSET_NOTICE =
  'Digital assets are volatile: their value can fall as well as rise, and you can lose the money you put in. Nothing on this website is financial or investment advice. Availability depends on where you live.';

export const PRODUCTS: Product[] = [
  // ---- Digital assets & blockchain --------------------------------------------
  {
    slug: 'blockchain',
    number: '01',
    name: 'Blockchain',
    group: 'assets',
    form: 'network',
    short: 'Our own blockchain network: a shared ledger for recording transactions and running decentralised applications.',
    summary:
      'A distributed ledger that records transactions across a network of computers instead of one central database, so applications and digital assets can be built on top of it.',
    features: [
      { title: 'Distributed ledger', text: 'Transactions recorded on a shared ledger that participants can verify.' },
      { title: 'Smart contracts', text: 'Programmable rules that run on the network when their conditions are met.' },
      { title: 'Digital tokens', text: 'Tokens can be created and transferred on the network.' },
      { title: 'Decentralised applications', text: 'A foundation for applications that run on the network.' },
    ],
    audience: ['Developers building decentralised applications', 'Businesses recording transactions on a shared ledger', 'People using blockchain-based products'],
    digitalAsset: true,
    ...PENDING,
  },
  {
    slug: 'crypto-wallet',
    number: '02',
    name: 'Crypto Wallet',
    group: 'assets',
    form: 'lens',
    short: 'A wallet for storing, sending and receiving digital assets.',
    summary: 'Hold your digital assets, send them to others and receive payments, with your balances and transaction history in one place.',
    features: [
      { title: 'Store digital assets', text: 'Keep your digital assets in one wallet.' },
      { title: 'Send and receive', text: 'Transfer assets to others and receive them.' },
      { title: 'Transaction history', text: 'See every transfer in and out of your wallet.' },
      { title: 'Access protection', text: 'Security controls that protect access to your wallet.' },
    ],
    audience: ['People who hold digital assets', 'Traders moving assets between platforms', 'Businesses receiving digital-asset payments'],
    digitalAsset: true,
    ...PENDING,
  },
  {
    slug: 'crypto-exchange',
    number: '03',
    name: 'Crypto Exchange',
    group: 'assets',
    form: 'ascent',
    short: 'A platform for buying, selling and trading digital assets.',
    summary: 'A marketplace where users buy and sell digital assets, follow market prices and manage their trading account.',
    features: [
      { title: 'Buy and sell', text: 'Trade digital assets on one platform.' },
      { title: 'Market prices', text: 'Follow prices and market activity as they change.' },
      { title: 'Trading tools', text: 'Place orders and track them through to completion.' },
      { title: 'One account', text: 'Balances, deposits and withdrawals managed in one place.' },
    ],
    audience: ['Active traders', 'Long-term holders of digital assets', 'Businesses that need access to digital assets'],
    digitalAsset: true,
    ...PENDING,
  },
  {
    slug: 'dex',
    number: '04',
    name: 'DEX',
    group: 'assets',
    form: 'drift',
    short: 'A decentralised exchange: trade digital assets straight from your own wallet, with no central intermediary.',
    summary:
      'Swap digital assets through smart contracts on the blockchain. Trades settle from your own wallet, so you keep control of your assets throughout.',
    features: [
      { title: 'Token swaps', text: 'Exchange one digital asset for another in a single step.' },
      { title: 'Self-custody', text: 'Trade from your own wallet: your assets stay under your control.' },
      { title: 'Liquidity pools', text: 'Shared pools of assets that make trading possible.' },
      { title: 'On-chain settlement', text: 'Every trade is settled and recorded on the blockchain.' },
    ],
    audience: ['People who prefer to keep custody of their assets', 'Traders of digital tokens', 'Projects that want their token to be tradable'],
    digitalAsset: true,
    ...PENDING,
  },
  {
    slug: 'rwa',
    number: '05',
    name: 'RWA (Real World Assets)',
    group: 'assets',
    form: 'stack',
    short: 'Real-world assets, such as property or commodities, represented as digital tokens.',
    summary:
      'Bring real-world assets onto the blockchain. Each asset is represented by digital tokens, which can make ownership easier to record, divide and transfer.',
    features: [
      { title: 'Asset tokenisation', text: 'Represent a real-world asset as digital tokens.' },
      { title: 'Fractional ownership', text: 'Divide an asset into smaller units.' },
      { title: 'Ownership records', text: 'Holdings and transfers recorded on the blockchain.' },
      { title: 'Asset information', text: 'Details and documents for each asset in one place.' },
    ],
    audience: ['Owners of assets such as property or commodities', 'People who want to hold a share of a real-world asset', 'Businesses exploring tokenisation'],
    digitalAsset: true,
    ...PENDING,
  },

  // ---- Communication & community ----------------------------------------------
  {
    slug: 'chat',
    number: '06',
    name: 'Chat',
    group: 'community',
    form: 'signal',
    short: 'A messaging app for one-to-one and group conversations.',
    summary: 'Message people individually or in groups, share files and media, and keep your conversations in one place.',
    features: [
      { title: 'One-to-one messaging', text: 'Private conversations with the people you choose.' },
      { title: 'Group chats', text: 'Conversations for families, friends, teams and communities.' },
      { title: 'Media and files', text: 'Share photos, videos and documents in a conversation.' },
      { title: 'Notifications', text: 'Know when a new message arrives.' },
    ],
    audience: ['Friends, families and communities', 'Teams that need a shared space to talk', 'Businesses talking to their customers'],
    digitalAsset: false,
    ...PENDING,
  },
  {
    slug: 'online-meet',
    number: '07',
    name: 'Online Meet',
    group: 'community',
    form: 'halo',
    short: 'Video meetings for teams, clients and communities.',
    summary: 'Meet face to face online: schedule a meeting, share a link, and talk by video and audio, with screen sharing for presentations.',
    features: [
      { title: 'Video and audio', text: 'Meetings with video, audio, or both.' },
      { title: 'Screen sharing', text: 'Present documents, slides and apps to everyone in the meeting.' },
      { title: 'Scheduling and invites', text: 'Plan a meeting and invite people with a link.' },
      { title: 'Meeting chat', text: 'Send messages and links during the meeting.' },
    ],
    audience: ['Remote and hybrid teams', 'Businesses meeting their clients', 'Educators and trainers'],
    digitalAsset: false,
    ...PENDING,
  },
  {
    slug: 'social-media',
    number: '08',
    name: 'Social Media',
    group: 'community',
    form: 'mobius',
    short: 'A social platform for sharing posts, following people and building communities.',
    summary: 'Share updates, photos and videos, follow the people and topics you care about, and join the conversation.',
    features: [
      { title: 'Posts and media', text: 'Share text, photos and videos.' },
      { title: 'Your feed', text: 'Updates from the people and topics you follow.' },
      { title: 'Communities', text: 'Groups built around shared interests.' },
      { title: 'Interactions', text: 'Like, comment on and share what others post.' },
    ],
    audience: ['People staying in touch with friends and family', 'Creators sharing their work', 'Brands and businesses building a following'],
    digitalAsset: false,
    ...PENDING,
  },

  // ---- Commerce, media & entertainment -----------------------------------------
  {
    slug: 'e-commerce',
    number: '09',
    name: 'E-Commerce',
    group: 'commerce',
    form: 'module',
    short: 'An online store platform for selling products and taking orders on the web.',
    summary: 'Give a business its own online shop: a product catalogue, a basket and checkout, and the tools to manage orders and customers.',
    features: [
      { title: 'Product catalogue', text: 'Products with descriptions, photos and prices.' },
      { title: 'Basket and checkout', text: 'A clear path from choosing a product to placing the order.' },
      { title: 'Order management', text: 'Track orders from purchase to delivery.' },
      { title: 'Customer accounts', text: 'Customers can see their orders and details.' },
    ],
    audience: ['Retailers moving online', 'Brands selling direct to customers', 'Small businesses opening their first online shop'],
    digitalAsset: false,
    ...PENDING,
  },
  {
    slug: 'digital-magazine',
    number: '10',
    name: 'Digital Magazine',
    group: 'commerce',
    form: 'signature',
    short: 'A digital magazine of articles, features and stories, to read on any device.',
    summary: 'Articles and features published online, organised by topic, and easy to read on a phone, tablet or computer.',
    features: [
      { title: 'Articles and features', text: 'Stories, interviews and long reads.' },
      { title: 'Topics and sections', text: 'Content organised so readers find what interests them.' },
      { title: 'Any device', text: 'Comfortable reading on phones, tablets and computers.' },
      { title: 'Rich media', text: 'Images and video alongside the text.' },
    ],
    audience: ['Readers following the topics they care about', 'Writers and contributors', 'Brands that want to reach engaged readers'],
    digitalAsset: false,
    ...PENDING,
  },
  {
    slug: 'gaming-platform',
    number: '11',
    name: 'Gaming Platform',
    group: 'commerce',
    form: 'order',
    short: 'A platform for playing video games online, on your own or with others.',
    summary: 'Games in one place: find a game, play on your own or with friends, and keep track of your progress.',
    features: [
      { title: 'Game library', text: 'A collection of games to browse and play.' },
      { title: 'Multiplayer', text: 'Play with friends or other players online.' },
      { title: 'Player profiles', text: 'Your games, friends and settings in one profile.' },
      { title: 'Progress and achievements', text: 'Track how far you have come in each game.' },
    ],
    audience: ['Casual players', 'Competitive players', 'Friends who play together'],
    digitalAsset: false,
    ...PENDING,
  },
];

/** null prototype, so inherited names such as "constructor" are not slugs */
export const PRODUCT_BY_SLUG: Record<string, Product> = Object.assign(Object.create(null), Object.fromEntries(PRODUCTS.map((p) => [p.slug, p])));

export const productsInGroup = (g: ProductGroupId) => PRODUCTS.filter((p) => p.group === g);

export const productPath = (p: Product) => `/products/${p.slug}`;

/** The confirmable facts of a product as label/value rows (null = awaiting confirmation). */
export const productFacts = (p: Product) => [
  { label: 'Platforms', value: p.platforms },
  { label: 'Available in', value: p.availability },
  { label: 'Operated by', value: p.operator },
  { label: 'Licence', value: p.licence },
];
