"use client"

import { useCallback, useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Link2, Loader2 } from "lucide-react"

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function PublicShareSettings() {
  const [slug, setSlug] = useState("")
  const [draft, setDraft] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [queryError, setQueryError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setQueryError(null)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }
    const { data, error: qError } = await supabase
      .from("profiles")
      .select("public_slug")
      .eq("id", user.id)
      .maybeSingle()
    setLoading(false)
    if (qError) {
      setQueryError(qError.message)
      return
    }
    if (data?.public_slug) {
      setSlug(data.public_slug)
      setDraft(data.public_slug)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const origin =
    typeof window !== "undefined" ? window.location.origin : ""

  const save = async () => {
    setActionError(null)
    setMessage(null)
    const next = draft.trim().toLowerCase()
    if (next.length < 3 || next.length > 128) {
      setActionError("スラッグは 3〜128 文字にしてください。")
      return
    }
    if (!SLUG_REGEX.test(next)) {
      setActionError("使える文字は英小文字・数字・ハイフンだけです。")
      return
    }
    setSaving(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setSaving(false)
      setActionError("ログインが必要です。")
      return
    }
    const { error: uError } = await supabase
      .from("profiles")
      .update({ public_slug: next })
      .eq("id", user.id)
    setSaving(false)
    if (uError) {
      if (uError.code === "23505") {
        setActionError("このスラッグはすでに使われています。別の値にしてください。")
      } else {
        setActionError(uError.message)
      }
      return
    }
    setSlug(next)
    setDraft(next)
    setMessage("保存しました。")
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        公開設定を読み込み中…
      </div>
    )
  }

  if (queryError) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-card p-4 text-sm text-destructive">
        公開設定の読み込みに失敗しました: {queryError}
      </div>
    )
  }

  if (!slug) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        プロフィールがまだありません。Supabase の SQL Editor で{" "}
        <code className="text-foreground">supabase/schema.sql</code>{" "}
        を実行したうえで、このページを再読み込みしてください（既存アカウントは自動で{" "}
        <code className="text-foreground">profiles</code> 行が追加されます）。
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <Link2 className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold text-card-foreground">
          視聴者向け公開ページ
        </h2>
      </div>
      <p className="text-sm text-muted-foreground">
        この URL を共有すると、登録した曲一覧（検索付き）が表示されます。
      </p>
      <div className="mt-4 space-y-3">
        <div className="rounded-lg bg-muted/50 px-3 py-2 font-mono text-sm break-all text-foreground">
          {origin ? `${origin}/p/${slug}` : `/p/${slug}`}
        </div>
        <div className="space-y-2">
          <Label htmlFor="public-slug">URL の末尾（スラッグ）</Label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              id="public-slug"
              value={draft}
              onChange={(e) => setDraft(e.target.value.trim().toLowerCase())}
              placeholder="例: my-stream"
              className="bg-input font-mono sm:max-w-xs"
              autoComplete="off"
            />
            <Button
              type="button"
              variant="secondary"
              disabled={saving || draft === slug}
              onClick={() => void save()}
            >
              {saving ? "保存中…" : "スラッグを保存"}
            </Button>
          </div>
        </div>
        {actionError ? (
          <p className="text-sm text-destructive" role="alert">
            {actionError}
          </p>
        ) : null}
        {message ? (
          <p className="text-sm text-muted-foreground" role="status">
            {message}
          </p>
        ) : null}
      </div>
    </div>
  )
}
