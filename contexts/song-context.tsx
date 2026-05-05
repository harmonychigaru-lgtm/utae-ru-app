"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import type { Song } from "@/types/song"
import { createClient } from "@/lib/supabase/client"
import {
  mapSongRow,
  songToInsert,
  songToUpdate,
  type SongRow,
} from "@/lib/songs/map-row"

interface SongContextType {
  songs: Song[]
  loading: boolean
  error: string | null
  refreshSongs: () => Promise<void>
  addSong: (song: Omit<Song, "id" | "createdAt">) => Promise<void>
  updateSong: (id: string, song: Omit<Song, "id" | "createdAt">) => Promise<void>
  deleteSong: (id: string) => Promise<void>
}

const SongContext = createContext<SongContextType | undefined>(undefined)

export function SongProvider({ children }: { children: ReactNode }) {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshSongs = useCallback(async () => {
    setError(null)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setSongs([])
      setLoading(false)
      return
    }
    const { data: rows, error: qError } = await supabase
      .from("songs")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
    setLoading(false)
    if (qError) {
      setError(qError.message)
      setSongs([])
      return
    }
    setSongs((rows as SongRow[]).map(mapSongRow))
  }, [])

  useEffect(() => {
    setLoading(true)
    void refreshSongs()
    const supabase = createClient()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      setLoading(true)
      void refreshSongs()
    })
    return () => subscription.unsubscribe()
  }, [refreshSongs])

  const addSong = useCallback(
    async (songData: Omit<Song, "id" | "createdAt">) => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        const msg = "ログインが必要です。"
        setError(msg)
        throw new Error(msg)
      }
      setError(null)
      const insert = songToInsert(user.id, songData)
      const { data, error: insError } = await supabase
        .from("songs")
        .insert(insert)
        .select("*")
        .single()
      if (insError) {
        setError(insError.message)
        throw new Error(insError.message)
      }
      setSongs((prev) => [mapSongRow(data as SongRow), ...prev])
    },
    []
  )

  const updateSong = useCallback(
    async (id: string, songData: Omit<Song, "id" | "createdAt">) => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        const msg = "ログインが必要です。"
        setError(msg)
        throw new Error(msg)
      }
      setError(null)
      const patch = songToUpdate(songData)
      const { data, error: upError } = await supabase
        .from("songs")
        .update(patch)
        .eq("id", id)
        .eq("user_id", user.id)
        .select("*")
        .single()
      if (upError) {
        setError(upError.message)
        throw new Error(upError.message)
      }
      const updated = mapSongRow(data as SongRow)
      setSongs((prev) => prev.map((s) => (s.id === id ? updated : s)))
    },
    []
  )

  const deleteSong = useCallback(async (id: string) => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      const msg = "ログインが必要です。"
      setError(msg)
      throw new Error(msg)
    }
    setError(null)
    const { error: delError } = await supabase
      .from("songs")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
    if (delError) {
      setError(delError.message)
      throw new Error(delError.message)
    }
    setSongs((prev) => prev.filter((s) => s.id !== id))
  }, [])

  return (
    <SongContext.Provider
      value={{
        songs,
        loading,
        error,
        refreshSongs,
        addSong,
        updateSong,
        deleteSong,
      }}
    >
      {children}
    </SongContext.Provider>
  )
}

export function useSongs() {
  const context = useContext(SongContext)
  if (context === undefined) {
    throw new Error("useSongs must be used within a SongProvider")
  }
  return context
}
