"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Music, Plus, Save, X } from "lucide-react"
import type { Song } from "@/types/song"
import { KEY_SHIFTS, GENRES } from "@/types/song"

interface SongFormProps {
  onSubmit: (song: Omit<Song, "id" | "createdAt">) => void | Promise<void>
  editingSong: Song | null
  onCancelEdit: () => void
}

export function SongForm({ onSubmit, editingSong, onCancelEdit }: SongFormProps) {
  const [title, setTitle] = useState("")
  const [artist, setArtist] = useState("")
  const [genre, setGenre] = useState("")
  const [keyShift, setKeyShift] = useState<number>(0)
  const [accompanimentUrl1, setAccompanimentUrl1] = useState("")
  const [accompanimentUrl2, setAccompanimentUrl2] = useState("")
  const [notes, setNotes] = useState("")

  useEffect(() => {
    if (editingSong) {
      setTitle(editingSong.title)
      setArtist(editingSong.artist)
      setGenre(editingSong.genre)
      setKeyShift(editingSong.keyShift)
      setAccompanimentUrl1(editingSong.accompanimentUrl1)
      setAccompanimentUrl2(editingSong.accompanimentUrl2)
      setNotes(editingSong.notes)
    }
  }, [editingSong])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !artist || !genre) return

    try {
      await onSubmit({
        title,
        artist,
        genre,
        keyShift,
        accompanimentUrl1,
        accompanimentUrl2,
        notes,
      })
      resetForm()
    } catch {
      // 失敗時はフォームを残す（エラーは親が表示）
    }
  }

  const resetForm = () => {
    setTitle("")
    setArtist("")
    setGenre("")
    setKeyShift(0)
    setAccompanimentUrl1("")
    setAccompanimentUrl2("")
    setNotes("")
  }

  const handleCancel = () => {
    resetForm()
    onCancelEdit()
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Music className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">
            {editingSong ? "楽曲を編集" : "新規楽曲登録"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {editingSong ? "楽曲情報を更新します" : "セットリストに追加する楽曲を登録"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm text-muted-foreground">
            曲名 <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例: 夜に駆ける"
            className="bg-input border-border focus:border-primary focus:ring-primary"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="artist" className="text-sm text-muted-foreground">
            アーティスト <span className="text-destructive">*</span>
          </Label>
          <Input
            id="artist"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="例: YOASOBI"
            className="bg-input border-border focus:border-primary focus:ring-primary"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="genre" className="text-sm text-muted-foreground">
              ジャンル <span className="text-destructive">*</span>
            </Label>
            <Select value={genre} onValueChange={setGenre} required>
              <SelectTrigger className="bg-input border-border focus:border-primary focus:ring-primary">
                <SelectValue placeholder="選択" />
              </SelectTrigger>
              <SelectContent>
                {GENRES.map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="keyShift" className="text-sm text-muted-foreground">
              キー
            </Label>
            <Select 
              value={keyShift.toString()} 
              onValueChange={(v) => setKeyShift(parseInt(v))}
            >
              <SelectTrigger className="bg-input border-border focus:border-primary focus:ring-primary">
                <SelectValue placeholder="±0" />
              </SelectTrigger>
              <SelectContent>
                {[...KEY_SHIFTS].reverse().map((k) => (
                  <SelectItem key={k.value} value={k.value.toString()}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-3">
          <Label className="text-sm text-muted-foreground">
            伴奏URL（2つまで）
          </Label>
          <Input
            value={accompanimentUrl1}
            onChange={(e) => setAccompanimentUrl1(e.target.value)}
            placeholder="伴奏URL 1: https://youtube.com/..."
            className="bg-input border-border focus:border-primary focus:ring-primary"
            type="url"
          />
          <Input
            value={accompanimentUrl2}
            onChange={(e) => setAccompanimentUrl2(e.target.value)}
            placeholder="伴奏URL 2: https://youtube.com/..."
            className="bg-input border-border focus:border-primary focus:ring-primary"
            type="url"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes" className="text-sm text-muted-foreground">
            備考
          </Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="歌う時のメモなど..."
            className="bg-input border-border focus:border-primary focus:ring-primary min-h-[80px] resize-none"
          />
        </div>

        <div className="flex gap-3 pt-2">
          {editingSong ? (
            <>
              <Button type="submit" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                <Save className="mr-2 h-4 w-4" />
                更新する
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="mr-2 h-4 w-4" />
                キャンセル
              </Button>
            </>
          ) : (
            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              楽曲を登録
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
