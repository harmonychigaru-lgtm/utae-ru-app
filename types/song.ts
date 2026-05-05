export interface Song {
  id: string
  title: string
  artist: string
  genre: string
  keyShift: number // -6 to +6
  accompanimentUrl1: string
  accompanimentUrl2: string
  notes: string // 備考
  createdAt: Date
}

export const GENRES = [
  "J-POP",
  "アニソン",
  "ボカロ",
  "洋楽",
  "K-POP",
  "ロック",
  "バラード",
  "その他",
] as const

export type Genre = (typeof GENRES)[number]

export const KEY_SHIFTS = [
  { value: -6, label: "-6" },
  { value: -5, label: "-5" },
  { value: -4, label: "-4" },
  { value: -3, label: "-3" },
  { value: -2, label: "-2" },
  { value: -1, label: "-1" },
  { value: 0, label: "±0" },
  { value: 1, label: "+1" },
  { value: 2, label: "+2" },
  { value: 3, label: "+3" },
  { value: 4, label: "+4" },
  { value: 5, label: "+5" },
  { value: 6, label: "+6" },
]
