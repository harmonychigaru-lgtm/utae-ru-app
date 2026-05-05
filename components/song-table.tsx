"use client"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Edit2, Trash2, Music2 } from "lucide-react"

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}
import type { Song } from "@/types/song"
import { cn } from "@/lib/utils"

interface SongTableProps {
  songs: Song[]
  onEdit: (song: Song) => void
  onDelete: (id: string) => void | Promise<void>
}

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

export function SongTable({ songs, onEdit, onDelete }: SongTableProps) {
  if (songs.length === 0) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-xl border border-border bg-card">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Music2 className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mt-4 text-lg font-medium text-card-foreground">
          楽曲がありません
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          左のフォームから楽曲を登録してください
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-card-foreground">
              登録楽曲一覧
            </h2>
            <Badge variant="secondary" className="bg-primary/10 text-primary border-0">
              {songs.length} 曲
            </Badge>
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground font-medium">曲名</TableHead>
              <TableHead className="text-muted-foreground font-medium">アーティスト</TableHead>
              <TableHead className="text-muted-foreground font-medium">ジャンル</TableHead>
              <TableHead className="text-muted-foreground font-medium text-center">キー</TableHead>
              <TableHead className="text-muted-foreground font-medium">備考</TableHead>
              <TableHead className="text-muted-foreground font-medium text-center">伴奏</TableHead>
              <TableHead className="text-muted-foreground font-medium text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {songs.map((song) => (
              <TableRow
                key={song.id}
                className="border-border hover:bg-secondary/50 transition-colors"
              >
                <TableCell className="font-medium text-card-foreground">
                  {song.title}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {song.artist}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={genreColors[song.genre] || genreColors["その他"]}
                  >
                    {song.genre}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">
                  <span className={cn(
                    "inline-flex h-8 min-w-[3rem] items-center justify-center rounded-md text-sm font-mono font-medium px-2",
                    song.keyShift > 0 && "bg-blue-500/10 text-blue-400",
                    song.keyShift < 0 && "bg-orange-500/10 text-orange-400",
                    song.keyShift === 0 && "bg-secondary text-secondary-foreground"
                  )}>
                    {formatKeyShift(song.keyShift)}
                  </span>
                </TableCell>
                <TableCell className="text-muted-foreground max-w-[200px] truncate">
                  {song.notes || "—"}
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    {song.accompanimentUrl1 ? (
                      <a
                        href={song.accompanimentUrl1}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md text-red-500 hover:bg-red-500/10 transition-colors"
                        title="伴奏1を開く"
                      >
                        <YoutubeIcon className="h-4 w-4" />
                        <span className="text-xs font-medium">1</span>
                      </a>
                    ) : null}
                    {song.accompanimentUrl2 ? (
                      <a
                        href={song.accompanimentUrl2}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1 h-7 px-2 rounded-md text-red-500 hover:bg-red-500/10 transition-colors"
                        title="伴奏2を開く"
                      >
                        <YoutubeIcon className="h-4 w-4" />
                        <span className="text-xs font-medium">2</span>
                      </a>
                    ) : null}
                    {!song.accompanimentUrl1 && !song.accompanimentUrl2 && (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(song)}
                      className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                    >
                      <Edit2 className="h-4 w-4" />
                      <span className="sr-only">編集</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => void onDelete(song.id)}
                      className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">削除</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
