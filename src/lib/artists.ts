export type Artist = {
  id: string;
  name: string;
  nameEn: string;
  /** Hue of the artist's monogram tint. */
  hue: number;
};

export const ARTISTS: readonly Artist[] = [
  { id: "elissa", name: "إليسا", nameEn: "Elissa", hue: 18 },
  { id: "angham", name: "أنغام", nameEn: "Angham", hue: 300 },
  { id: "sherine", name: "شيرين", nameEn: "Sherine", hue: 55 },
  { id: "nancy", name: "نانسي عجرم", nameEn: "Nancy Ajram", hue: 350 },
  { id: "ahlam", name: "أحلام", nameEn: "Ahlam", hue: 85 },
  { id: "najwa", name: "نجوى كرم", nameEn: "Najwa Karam", hue: 150 },
  { id: "haifa", name: "هيفاء وهبي", nameEn: "Haifa Wehbe", hue: 330 },
  { id: "nawal", name: "نوال الزغبي", nameEn: "Nawal El Zoghbi", hue: 235 },
  { id: "cyrine", name: "سيرين عبد النور", nameEn: "Cyrine Abdelnour", hue: 195 },
  { id: "carole", name: "كارول سماحة", nameEn: "Carole Samaha", hue: 270 },
  { id: "nadine", name: "نادين نجيم", nameEn: "Nadine Njeim", hue: 120 },
];

export function getArtist(id: string | null | undefined): Artist | undefined {
  return id ? ARTISTS.find((a) => a.id === id) : undefined;
}
