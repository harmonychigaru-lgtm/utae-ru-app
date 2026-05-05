"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import { AlertCircle, Loader2 } from "lucide-react"
import { useSongs } from "@/contexts/song-context"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Music, ExternalLink, Filter } from "lucide-react"
import { cn } from "@/lib/utils"
import { GENRES } from "@/types/song"

const genreColors: Record<string, string> = {
  "J-POP": "bg-blue-500/10 text-blue-400 border-blue-500/20",
  "アニソン": "bg-pink-500/10 text-pink-400 border-pink-500/20",
  "ボカロ": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
  "洋楽": "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "K-POP": "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "ロック": "bg-red-500/10 text-red-400 border-red-500/20",
  "バラード": "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "その他": "bg-gray-500/10 text-gray-400 border-gray-500/20",
}

function formatKeyShift(keyShift: number): string {
  if (keyShift === 0) return "±0"
  if (keyShift > 0) return `+${keyShift}`
  return `${keyShift}`
}

export default function PublicPage() {
  const { songs, loading, error } = useSongs()
  const [searchQuery, setSearchQuery] = useState("")
  const [genreFilter, setGenreFilter] = useState<string>("all")

  const isEmptyCatalog =
    !loading && !error && songs.length === 0
  const hasActiveFilter =
    genreFilter !== "all" || Boolean(searchQuery.trim())

  const filteredSongs = useMemo(() => {
    let result = songs

    // Genre filter
    if (genreFilter !== "all") {
      result = result.filter((song) => song.genre === genreFilter)
    }

    // Text search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (song) =>
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query)
      )
    }

    return result
  }, [songs, searchQuery, genreFilter])

  const genreCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    songs.forEach((song) => {
      counts[song.genre] = (counts[song.genre] || 0) + 1
    })
    return counts
  }, [songs])

  return (
    <div className="min-h-screen bg-background">
      {error ? (
        <div className="px-4 pt-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <Alert variant="destructive">
              <AlertCircle />
              <AlertTitle>曲リストを読み込めませんでした</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        </div>
      ) : null}
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent" />
        <div className="relative px-4 pb-6 pt-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              歌える曲リスト
            </h1>
            <p className="mt-3 text-muted-foreground">
              リクエストしたい曲を検索してね
            </p>

            {/* Search and Filter */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="曲名・アーティスト名で検索..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 w-full rounded-xl border-border bg-card pl-12 pr-4 text-base shadow-lg focus:border-primary focus:ring-primary sm:h-14 sm:text-lg sm:rounded-2xl"
                />
              </div>

              {/* Genre Filter */}
              <div className="flex items-center gap-2">
                <Select value={genreFilter} onValueChange={setGenreFilter}>
                  <SelectTrigger className="h-12 w-full min-w-[140px] rounded-xl border-border bg-card shadow-lg sm:h-14 sm:w-auto sm:rounded-2xl">
                    <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="ジャンル" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">すべて ({songs.length})</SelectItem>
                    {GENRES.map((genre) => (
                      <SelectItem key={genre} value={genre}>
                        {genre} ({genreCounts[genre] || 0})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Music className="h-4 w-4" />
              <span>
                {genreFilter === "all" 
                  ? `${songs.length} 曲登録中` 
                  : `${filteredSongs.length} / ${songs.length} 曲表示中`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Song List */}
      <div className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p className="text-sm">読み込み中…</p>
            </div>
          ) : filteredSongs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Music className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-card-foreground">
                {isEmptyCatalog && !hasActiveFilter
                  ? "まだ曲が登録されていません"
                  : "曲が見つかりません"}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {isEmptyCatalog && !hasActiveFilter ? (
                  <>
                    <Link
                      href="/login"
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      ログイン
                    </Link>
                    して{" "}
                    <Link
                      href="/admin"
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      管理画面
                    </Link>
                    から曲を追加すると、ここに表示されます。
                  </>
                ) : (
                  "検索条件を変えてみてください"
                )}
              </p>
              {genreFilter !== "all" && (
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setGenreFilter("all")}
                >
                  フィルターをクリア
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredSongs.map((song) => (
                <div
                  key={song.id}
                  className="group rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md"
                >
                  <div className="flex items-start gap-4">
                    {/* Key Badge */}
                    <div
                      className={cn(
                        "flex h-14 w-14 flex-shrink-0 flex-col items-center justify-center rounded-xl font-mono text-sm font-bold",
                        song.keyShift > 0 && "bg-blue-500/10 text-blue-400",
                        song.keyShift < 0 && "bg-orange-500/10 text-orange-400",
                        song.keyShift === 0 && "bg-secondary text-secondary-foreground"
                      )}
                    >
                      <span className="text-xs text-muted-foreground">Key</span>
                      <span className="text-lg">{formatKeyShift(song.keyShift)}</span>
                    </div>

                    {/* Song Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-lg font-semibold text-card-foreground">
                            {song.title}
                          </h3>
                          <p className="truncate text-sm text-muted-foreground">
                            {song.artist}
                          </p>
                        </div>
                        
                        {/* Accompaniment Links */}
                        <div className="flex flex-shrink-0 items-center gap-1">
                          {song.accompanimentUrl1 && (
                            <a
                              href={song.accompanimentUrl1}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-primary transition-colors hover:bg-primary/10"
                              title="伴奏1を開く"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                          {song.accompanimentUrl2 && (
                            <a
                              href={song.accompanimentUrl2}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-cyan-400 transition-colors hover:bg-cyan-400/10"
                              title="伴奏2を開く"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs",
                            genreColors[song.genre] || genreColors["その他"]
                          )}
                        >
                          {song.genre}
                        </Badge>
                        {song.notes && (
                          <span className="text-xs text-muted-foreground">
                            {song.notes}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
　