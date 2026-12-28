// The address of a portfolio piece's page, kettlebird.com/portfolio/<this>: made from its title, kept
// once it's there, and what's wrong with one. Used by the site (which page is whose) and by the editor
// (Publish gives an empty one, and the Web address field's messages).
// Design: docs/design/portfolio-piece-pages.md. Spec: docs/specs/portfolio-piece-pages.md AC-1 to AC-4. Pure.

/** The five sections' parts of the Portfolio's addresses (src/lib/portfolio/folders.ts), which a piece can't have. */
export const SECTION_ADDRESSES = ['featured', 'original-work', 'fan-work', 'past-clients', 'work-in-progress'];

const LONGEST = 80;

export const PIECE_ADDRESS_MESSAGES = {
  taken: 'Another piece already has this web address. Clear it to get a new one when you publish.',
  section: 'The Portfolio already uses this web address. Clear it to get a new one when you publish.',
  signs: 'Use only small letters, numbers and dashes, like night-market.',
} as const;

/** What an address needs of a piece, as Sanity stores it. */
export interface AddressedPiece {
  _id: string;
  title?: string;
  slug?: { current?: string };
  _createdAt?: string;
}

/** Every other piece, drafts and published, with what their addresses need. */
export const OTHER_PIECES_QUERY = '*[_type == "galleryItem" && !(_id in [$id, $draft])]{ _id, _createdAt, title, slug }';

/** AC-1: the title as an address. */
export function titleSlug(title: string): string {
  const words = title
    .replace(/['’‘]/g, '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  if (words.length <= LONGEST) return words || 'piece';
  const cut = words.slice(0, LONGEST);
  // Cut between words, unless the 80th letter ends one or there's only one word.
  const dash = cut.lastIndexOf('-');
  return words[LONGEST] === '-' || dash < 0 ? cut : cut.slice(0, dash);
}

/** AC-1: the title's address, numbered when it's taken or a section's. */
export function freeSlug(title: string, taken: Iterable<string>): string {
  const used = new Set([...taken, ...SECTION_ADDRESSES]);
  const base = titleSlug(title);
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** AC-4: small letters, numbers and single dashes, none at the ends. */
export const isAddress = (value: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value);

const stored = (piece: AddressedPiece | undefined) => piece?.slug?.current ?? '';

/** AC-3: each piece's address, by id: its own if it can have it, else made from its title; the piece made first goes first. */
export function pieceSlugs(items: AddressedPiece[]): Map<string, string> {
  const key = (p: AddressedPiece) => `${p._createdAt ?? ''} ${p._id}`;
  const oldest = [...items].sort((a, b) => (key(a) < key(b) ? -1 : 1));
  const slugs = new Map<string, string>();
  const taken = new Set<string>(SECTION_ADDRESSES);
  const give = (piece: AddressedPiece, slug: string) => {
    slugs.set(piece._id, slug);
    taken.add(slug);
  };
  for (const piece of oldest) if (isAddress(stored(piece)) && !taken.has(stored(piece))) give(piece, stored(piece));
  for (const piece of oldest) if (!slugs.has(piece._id)) give(piece, freeSlug(piece.title ?? '', taken));
  return slugs;
}

/** AC-4: what's wrong with a Web address, or undefined. An empty one is fine: publishing makes it. */
export function pieceAddressProblem(value: string | undefined, taken: string[]): string | undefined {
  if (!value) return undefined;
  if (!isAddress(value)) return PIECE_ADDRESS_MESSAGES.signs;
  if (SECTION_ADDRESSES.includes(value)) return PIECE_ADDRESS_MESSAGES.section;
  return taken.includes(value) ? PIECE_ADDRESS_MESSAGES.taken : undefined;
}

/** AC-2, AC-4: the addresses `others` have: stored, drafts' too, and the ones published pieces are shown at. */
export function takenAddresses(others: AddressedPiece[]): string[] {
  const published = others.filter((o) => !o._id.startsWith('drafts.'));
  return [...others.map(stored).filter(Boolean), ...pieceSlugs(published).values()];
}

/**
 * AC-2: the address to give a piece as it's published, or undefined when it has one. `others` are the other
 * pieces, drafts too. A published piece that never had one stored keeps the one its page is already at.
 */
export function addressToSet(
  { draft, published }: { draft?: AddressedPiece; published?: AddressedPiece },
  others: AddressedPiece[],
): string | undefined {
  const piece = draft ?? published;
  if (!piece || stored(piece).trim()) return undefined;
  if (published && !stored(published)) {
    const own = pieceSlugs([...others.filter((o) => !o._id.startsWith('drafts.')), published]).get(published._id)!;
    if (!others.some((o) => stored(o) === own)) return own;
  }
  return freeSlug(piece.title ?? '', takenAddresses(others));
}
