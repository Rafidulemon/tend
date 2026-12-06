export type SpeciesId = 'dog' | 'cat' | 'bird' | 'rabbit' | 'fish' | 'other';

export interface Species {
  id: SpeciesId;
  label: string;
  /** Flat illustration, 160×160 viewBox; the file carries its own role="img" and <title>. */
  src: string;
}

/** Pet species offered in onboarding and used by EmptyState illustrations. "other" shows a hamster. */
export const SPECIES: readonly Species[] = [
  { id: 'dog', label: 'Dog', src: '/design-system/species/dog.svg' },
  { id: 'cat', label: 'Cat', src: '/design-system/species/cat.svg' },
  { id: 'bird', label: 'Bird', src: '/design-system/species/bird.svg' },
  { id: 'rabbit', label: 'Rabbit', src: '/design-system/species/rabbit.svg' },
  { id: 'fish', label: 'Fish', src: '/design-system/species/fish.svg' },
  { id: 'other', label: 'Other', src: '/design-system/species/other.svg' },
];
