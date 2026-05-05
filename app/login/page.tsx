import { Suspense } from "react"
import { LoginForm } from "./login-form"

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-16">
      <Suspense
        fallback={
          <div className="mx-auto max-w-sm rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            読み込み中…
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  )
}
