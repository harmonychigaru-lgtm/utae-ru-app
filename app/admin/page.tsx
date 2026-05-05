"use client"

import { useState } from "react"
import { AlertCircle, Loader2 } from "lucide-react"
import { SongForm } from "@/components/song-form"
import { SongTable } from "@/components/song-table"
import { PublicShareSettings } from "@/components/public-share-settings"
import { useSongs } from "@/contexts/song-context"
import type { Song } from "@/types/song"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function AdminPage() {
  const { songs, loading, error, addSong, updateSong, deleteSong } = useSongs()
  const [editingSong, setEditingSong] = useState<Song | null>(null)

  const handleSubmit = async (songData: Omit<Song, "id" | "createdAt">) => {
    if (editingSong) {
      await updateSong(editingSong.id, songData)
      setEditingSong(null)
    } else {
      await addSong(songData)
    }
  }

  const handleEdit = (song: Song) => {
    setEditingSong(song)
  }

  const handleDelete = async (id: string) => {
    await deleteSong(id)
    if (editingSong?.id === id) {
      setEditingSong(null)
    }
  }

  const handleCancelEdit = () => {
    setEditingSong(null)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex h-16 items-center px-6">
          <div>
            <h1 className="text-lg font-semibold text-foreground">管理画面</h1>
            <p className="text-xs text-muted-foreground">楽曲の追加・編集・削除</p>
          </div>
        </div>
      </header>

      <main className="space-y-6 p-6">
        {error ? (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>データの読み込みまたは保存に失敗しました</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <PublicShareSettings />

        {loading ? (
          <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-16 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            楽曲データを読み込み中…
          </div>
        ) : (
          <div className="grid gap-8 xl:grid-cols-[400px_1fr]">
            <aside className="xl:sticky xl:top-24 xl:self-start">
              <SongForm
                onSubmit={handleSubmit}
                editingSong={editingSong}
                onCancelEdit={handleCancelEdit}
              />
            </aside>
            <section>
              <SongTable
                songs={songs}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
