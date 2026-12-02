export const sources = Object.freeze({
  'isaacguru-repentance': { name: 'IsaacGuru (Repentance)', url: 'https://isaacguru.com/wiki/isaac_repentance', use: 'edition-specific entity mechanics' },
  'isaacguru-repentance-plus': { name: 'IsaacGuru (Repentance+)', url: 'https://isaacguru.com/wiki/isaac', use: 'edition-specific entity mechanics' },
  'isaac-wiki': { name: 'Binding of Isaac Wiki', url: 'https://bindingofisaacrebirth.wiki.gg/', use: 'cross-check entity properties, relationships, and documented prerequisites' },
  'official-patch-notes': { name: 'Official developer news on Steam', url: 'https://store.steampowered.com/news/app/250900', use: 'verify dated PC patch claims; do not assume console parity' },
});
export function researchGap(edition, reason) {
  return {
    edition,
    reason,
    sources: ['isaacguru-' + edition, 'isaac-wiki', 'official-patch-notes'].map(key => sources[key]).filter(Boolean),
    instruction: 'When a result has editionReference, browse that exact item page first; a game summary can omit numeric stats even when effects are present, and vice versa. After researching mechanics for a card, add verified omissions via cardCopy (statOverrides for numeric stats, effectLines for gameplay effects), not only in prose. Verify the edition and platform, cite pages consulted, distinguish inference, and do not substitute another edition. Reveal unlock requirements only when explicitly requested.',
  };
}
