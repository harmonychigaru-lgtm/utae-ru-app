import { notFound } from "next/navigation"
import { PublicSongList } from "@/components/public-song-list"
import { createServiceRoleClient } from "@/lib/supabase/admin"
import { mapSongRow, type SongRow } from "@/lib/songs/map-row"

type PageProps = {
  params: Promise<{ slug: string }>
}

export default async function PublicSharePage({ params }: PageProps) {
  const { slug } = await params
  if (!slug || slug.length > 128) {
    notFound()
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return (
      <div className="min-h-screen bg-background px-6 py-20 text-center text-muted-foreground">
        <p>
          公開ページを表示するには、サーバー環境変数に{" "}
          <code className="text-foreground">SUPABASE_SERVICE_ROLE_KEY</code>{" "}
          を設定してください（Supabase の Project Settings → API）。
        </p>
      </div>
    )
  }

  const admin = createServiceRoleClient()

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id")
    .eq("public_slug", slug)
    .maybeSingle()

  if (profileError || !profile) {
    notFound()
  }

  const { data: rows, error: songsError } = await admin
    .from("songs")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false })

  if (songsError) {
    throw new Error(songsError.message)
  }

  const songs = (rows as SongRow[]).map(mapSongRow)

  return <PublicSongList songs={songs} />
}
