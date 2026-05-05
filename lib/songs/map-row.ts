import type { Song } from "@/types/song"

export type SongRow = {
  id: string
  user_id: string
  title: string
  artist: string
  genre: string
  key_shift: number
  accompaniment_url_1: string
  accompaniment_url_2: string
  notes: string
  created_at: string
}

export function mapSongRow(row: SongRow): Song {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    genre: row.genre,
    keyShift: row.key_shift,
    accompanimentUrl1: row.accompaniment_url_1 ?? "",
    accompanimentUrl2: row.accompaniment_url_2 ?? "",
    notes: row.notes ?? "",
    createdAt: new Date(row.created_at),
  }
}

export function songToInsert(
  userId: string,
  data: Omit<Song, "id" | "createdAt">
): Omit<SongRow, "id" | "created_at"> {
  return {
    user_id: userId,
    title: data.title,
    artist: data.artist,
    genre: data.genre,
    key_shift: data.keyShift,
    accompaniment_url_1: data.accompanimentUrl1,
    accompaniment_url_2: data.accompanimentUrl2,
    notes: data.notes,
  }
}

export function songToUpdate(
  data: Omit<Song, "id" | "createdAt">
): Pick<
  SongRow,
  | "title"
  | "artist"
  | "genre"
  | "key_shift"
  | "accompaniment_url_1"
  | "accompaniment_url_2"
  | "notes"
> {
  return {
    title: data.title,
    artist: data.artist,
    genre: data.genre,
    key_shift: data.keyShift,
    accompaniment_url_1: data.accompanimentUrl1,
    accompaniment_url_2: data.accompanimentUrl2,
    notes: data.notes,
  }
}
