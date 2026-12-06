export type SpeciesId = 'dog' | 'cat' | 'bird' | 'rabbit' | 'fish' | 'other';

export interface Species {
  id: SpeciesId;
  /** English label. */
  label: string;
  /** Bangla label (render with the Noto Sans Bengali stack). */
  labelBn: string;
  /** Flat illustration, 160×160 viewBox; the file carries its own role="img" and <title>. */
  src: string;
}

/** Pet species offered in onboarding and used by EmptyState illustrations. "other" shows a hamster. */
export const SPECIES: readonly Species[] = [
  { id: 'dog', label: 'Dog', labelBn: 'কুকুর', src: '/design-system/species/dog.svg' },
  { id: 'cat', label: 'Cat', labelBn: 'বিড়াল', src: '/design-system/species/cat.svg' },
  { id: 'bird', label: 'Bird', labelBn: 'পাখি', src: '/design-system/species/bird.svg' },
  { id: 'rabbit', label: 'Rabbit', labelBn: 'খরগোশ', src: '/design-system/species/rabbit.svg' },
  { id: 'fish', label: 'Fish', labelBn: 'মাছ', src: '/design-system/species/fish.svg' },
  { id: 'other', label: 'Other', labelBn: 'অন্যান্য', src: '/design-system/species/other.svg' },
];
