/**
 * 新しい版が配信されたことに気づいて、画面を入れ替える仕組み。
 *
 * ホーム画面やデスクトップに「アプリとして」入れて使っているため、開きっぱなしの画面が
 * 何日も古いままになりやすい。実際に、更新したのに古い画面を見ていて
 * 「直っていない」「ログインできない」となったことが2回ある(2026-12-10、2026-12-22)。
 *
 * サービスワーカーの更新通知は使わない。sw.js の中身はデプロイしても変わらないことが多く、
 * 「中身だけ新しくなったがサービスワーカーは同じ」場合に気づけないため。
 * 代わりに index.html を取り直し、読み込んでいるファイル(assets/ の下の本体と見た目)の
 * 名前が変わっていないかを見る。ファイル名にはビルドごとのハッシュが付いているので、
 * 名前が変われば新しい版が出ている。
 * **本体(js)だけでなく見た目(css)も見ること** — 色や余白だけ直した回は js の名前が変わらない。
 */

/** 確認の間隔。画面を見ている間だけ動く */
const CHECK_INTERVAL = 5 * 60 * 1000

/** index.html が読み込んでいる assets/ のファイル名を並べたもの(これが版の目印になる) */
function assetNamesOf(html: string): string {
  return [...html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)].map((m) => m[1]).sort().join(',')
}

/** 今開いている画面が読み込んでいる分 */
function currentAssetNames(): string {
  const refs = [
    ...document.querySelectorAll<HTMLScriptElement>('script[type="module"][src]'),
    ...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href]'),
  ]
    .map((el) => el.getAttribute('src') ?? el.getAttribute('href') ?? '')
    .filter((v) => v.includes('assets/'))
  return refs.sort().join(',')
}

/**
 * 新しい版が出ていないか見張る。
 * 見ていないとき(裏に回っているとき)は黙って読み込み直し、
 * 見ている最中なら onReady を呼んで、入れ替えるかどうかは画面側に任せる
 */
export function watchForUpdate(onReady: () => void) {
  if (!import.meta.env.PROD) return

  const current = currentAssetNames()
  if (!current) return

  let found = false
  let reloading = false
  let lastCheck = Date.now()

  function reload() {
    if (reloading) return
    reloading = true
    window.location.reload()
  }

  async function check() {
    if (found || !navigator.onLine) return
    lastCheck = Date.now()
    try {
      const res = await fetch(`${import.meta.env.BASE_URL}index.html`, { cache: 'no-store' })
      if (!res.ok) return
      const latest = assetNamesOf(await res.text())
      if (!latest || latest === current) return
      found = true
      // 見ていない間に入れ替えてしまえば、戻ってきたときには新しい版になっている
      if (document.hidden) reload()
      else onReady()
    } catch {
      // 通信できないときは何もしない。次に見えたときにまた確かめる
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // 画面から離れた。入れ替えを待っているなら、ここで静かに済ませる
      if (found) reload()
      return
    }
    if (Date.now() - lastCheck >= CHECK_INTERVAL) check()
  })

  window.setInterval(() => {
    if (!document.hidden) check()
  }, CHECK_INTERVAL)
}
