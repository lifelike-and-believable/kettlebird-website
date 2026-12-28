// A piece's Publish first gives it a web address, made from its title, if it hasn't one. It never changes
// one that's there (docs/specs/portfolio-piece-pages.md AC-2).
import { useClient, useDocumentOperation, type DocumentActionComponent } from 'sanity';
import { addressToSet, OTHER_PIECES_QUERY, type AddressedPiece } from '../lib/piece-address';

export function withPieceAddress(original: DocumentActionComponent): DocumentActionComponent {
  const PublishPieceAddress: DocumentActionComponent = (props) => {
    const base = original(props);
    const client = useClient({ apiVersion: '2024-01-01' });
    const ops = useDocumentOperation(props.id, props.type);
    if (!base) return base;
    return {
      ...base,
      onHandle: async () => {
        const piece = { draft: props.draft as AddressedPiece | null, published: props.published as AddressedPiece | null };
        const others = await client.fetch<AddressedPiece[]>(OTHER_PIECES_QUERY, { id: props.id, draft: `drafts.${props.id}` });
        const address = addressToSet({ draft: piece.draft ?? undefined, published: piece.published ?? undefined }, others);
        if (address) ops.patch.execute([{ set: { slug: { _type: 'slug', current: address } } }]);
        base.onHandle?.();
      },
    };
  };
  PublishPieceAddress.action = original.action;
  PublishPieceAddress.displayName = 'PublishPieceAddress';
  return PublishPieceAddress;
}
