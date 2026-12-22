import { useEffect, useState } from 'react'
import { watchForUpdate } from '../lib/appUpdate'

/**
 * 新しい版が出ているときだけ出る小さな案内。
 * 画面を見ている最中に勝手に切り替わると作業の邪魔になるので、押してもらってから入れ替える
 * (見ていない間に新しい版が出たときは、appUpdate 側が黙って入れ替える)
 */
export function UpdateBanner() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    watchForUpdate(() => setReady(true))
  }, [])

  if (!ready) return null

  return (
    <div className="update-banner" role="status">
      <span>新しい版があります</span>
      <button type="button" onClick={() => window.location.reload()}>
        読み込み直す
      </button>
    </div>
  )
}
