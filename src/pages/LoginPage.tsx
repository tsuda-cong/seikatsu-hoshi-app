import { useState, type FormEvent } from 'react'
import { useAuth, type SignInFailure } from '../context/AuthContext'

/**
 * 失敗の理由ごとの文言。以前はどんな失敗でも「メールアドレスとパスワードを確認してください」
 * だけを出していたため、パスワード違いなのか、通信なのか、端末に古いアプリが残っているのかが
 * 分からず、原因を追えなかった
 */
const MESSAGES: Record<SignInFailure['reason'], string> = {
  credentials: 'メールアドレスかパスワードが違います。',
  unconfirmed: 'メールアドレスの確認がまだ済んでいません。届いているメールをご確認ください。',
  rateLimit: '試行が続いたため、しばらく受け付けられません。少し待ってからもう一度お試しください。',
  network: '通信できませんでした。接続を確かめて、もう一度お試しください。',
  staleApp:
    'この画面が古くなっています。読み込み直してください(パソコンは Ctrl+F5、スマホはアプリを一度閉じてから開き直す)。',
  unknown: 'ログインできませんでした。時間をおいてもう一度お試しください。',
}

export function LoginPage() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<SignInFailure | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const { error } = await signIn(email, password)
    setSubmitting(false)
    setError(error)
  }

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={handleSubmit}>
        <h1>生活と奉仕 管理アプリ</h1>
        <label>
          メールアドレス
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
        </label>
        <label>
          パスワード
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && (
          <p className="error-text">
            {MESSAGES[error.reason]}
            {/* 問い合わせのときに原因をたどれるよう、手がかりだけ小さく添える */}
            {error.detail && <span className="login-error-detail">（{error.detail}）</span>}
          </p>
        )}
        <button type="submit" disabled={submitting}>
          {submitting ? 'ログイン中...' : 'ログイン'}
        </button>
      </form>
    </div>
  )
}
