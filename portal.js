"use strict"

const views = new Map([...document.querySelectorAll("[data-panel]")].map(view => [view.dataset.panel, view]))
const navigationLinks = document.querySelectorAll(".launcher-tabs [data-view], .portal-sidebar [data-view]")
// 僅決定官網顯示哪些入口。來源限制及交易權限由 HTTPS 後端執行。
const playerOrigin = "https://103.122.190.112"
const playerPaths = new Map([
  ["register", "/register/"],
  ["member", "/register/portal/#member"],
  ["guild", "/register/portal/#guild"],
])

function configurePlayerLinks() {
  const local = location.protocol === "file:" || ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
  const preview = local && new URLSearchParams(location.search).get("preview") === "restricted"
  const mode = preview ? "restricted" : document.documentElement.dataset.website
  if (mode !== "restricted" && mode !== "available") return

  // 網站可用時，遊戲、結算及付款仍維持暫停。
  const restricted = mode === "restricted"
  document.getElementById("spe-readonly").hidden = !restricted
  for (const notice of document.querySelectorAll("[data-restricted]")) notice.hidden = !restricted
  document.querySelector("[data-registration-paused]").hidden = !restricted
  document.querySelector("[data-registration-preview]").hidden = !restricted
  document.getElementById("public-registration").hidden = restricted
  for (const notice of document.querySelectorAll("[data-maintenance]")) notice.hidden = true
  for (const section of document.querySelectorAll("[data-web-only]")) section.hidden = false
  for (const link of document.querySelectorAll("a[data-player]")) {
    if (link.dataset.player === "guild" && document.documentElement.dataset.memberBridge !== "enabled") {
      link.href = "#member"
      link.textContent = "前往會員登入"
      link.hidden = false
      continue
    }
    const path = playerPaths.get(link.dataset.player)
    if (!path || (link.dataset.player === "register" && mode !== "available")) continue
    link.href = new URL(path, playerOrigin).href
    link.target = "_blank"
    link.rel = "noopener noreferrer"
    link.hidden = false
  }
  if (document.documentElement.dataset.memberBridge === "enabled") configureMemberBridge()
}

// 只在正式官網與使用者親自開啟的玩家入口之間連動。
function configureMemberBridge() {
  if (location.origin !== "https://survival-project-einherjar.github.io" ||
      window !== window.top || !window.crypto?.getRandomValues) return

  const labels = { member: "會員中心", guild: "公會" }
  const panels = []
  const prompt = "登入後，可在雲端按「回官網顯示會員摘要」，只分享遊戲 ID、公會名稱與職位。"
  const fallback = "無法連動，請改用下方的獨立入口。"
  const handshakeMs = 12000
  const summaryMs = 5 * 60 * 1000
  let session
  let watch
  let expires = 0

  function setMessage(text) {
    for (const panel of panels) panel.querySelector(".cloud-state").textContent = text
  }

  function setButtons(connected) {
    for (const panel of panels) {
      const button = panel.querySelector("[data-open-cloud]")
      const label = labels[button.dataset.openCloud]
      button.textContent = connected ? "回到雲端" + label : "開啟雲端" + label + "並登入"
    }
  }

  function clearSummary(text) {
    expires = 0
    for (const panel of panels) {
      panel.querySelector(".cloud-summary").hidden = true
      for (const field of panel.querySelectorAll("[data-field]")) field.textContent = ""
    }
    setMessage(text)
  }

  function disconnect(text) {
    clearInterval(watch)
    session = undefined
    clearSummary(text)
    setButtons(false)
  }

  function checkWindow() {
    if (!session) return
    if (session.popup.closed) {
      disconnect("雲端視窗已關閉。官網已清除摘要，未確認雲端登出狀態。")
    } else if (!session.connected && Date.now() >= session.deadline) {
      disconnect("連動逾時。可繼續使用已開啟的雲端頁面，或改用下方獨立入口。")
    } else if (expires && Date.now() >= expires) {
      disconnect("會員摘要顯示時間已到，已從官網移除。")
    }
  }

  function send(message) {
    session.popup.postMessage({ ...message, nonce: session.nonce }, playerOrigin)
  }

  function openPlayer(view) {
    if (view !== "member" && view !== "guild") return
    checkWindow()
    try {
      if (session) {
        if (session.connected) send({ type: "spe.view", view })
        session.popup.focus()
        return
      }
      const bytes = crypto.getRandomValues(new Uint8Array(16))
      const nonce = Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("")
      const url = view === "guild" ? "/register/portal/#guild" : "/register/portal/#member"
      const popup = window.open(playerOrigin + url, "_blank")
      if (!popup || popup.closed) {
        disconnect("瀏覽器未開啟連動視窗。請允許彈出式視窗，或改用下方獨立入口。")
        return
      }
      session = { popup, nonce, connected: false, deadline: Date.now() + handshakeMs }
      setMessage("正在連接雲端玩家入口。若未開啟，請改用下方獨立入口。")
      watch = setInterval(checkWindow, 1000)
    } catch {
      disconnect(fallback)
    }
  }

  function receive(event) {
    if (!session || !event.isTrusted || event.origin !== playerOrigin || event.source !== session.popup) return
    checkWindow()
    if (!session) return
    const data = event.data
    if (!data || Object.getPrototypeOf(data) !== Object.prototype) return
    const count = Object.keys(data).length
    if (!session.connected) {
      if (data.type !== "spe.ready" || count !== 1) return
      try {
        send({ type: "spe.connect" })
        session.connected = true
        setButtons(true)
        setMessage(prompt)
      } catch {
        disconnect(fallback)
      }
      return
    }
    if (data.nonce !== session.nonce) return
    if (data.type === "spe.clear" && count === 2) {
      disconnect("官網已清除摘要。請至雲端玩家入口確認登入狀態。")
      return
    }
    if (data.type !== "spe.member" || count !== 5) return
    for (const key of ["display", "guild", "role"]) {
      const value = data[key]
      if (typeof value !== "string" || value.length > 128 || [...value].length > 64 ||
          /[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(value)) return
    }
    for (const panel of panels) {
      for (const field of panel.querySelectorAll("[data-field]")) {
        field.textContent = data[field.dataset.field] || "未提供"
      }
      panel.querySelector(".cloud-summary").hidden = false
    }
    expires = Date.now() + summaryMs
    setMessage("已收到你同意分享的摘要，5 分鐘後自動清除。詳細資料請回雲端查看。")
  }

  for (const view of ["member", "guild"]) {
    const link = views.get(view).querySelector("a[data-player]")
    const panel = document.getElementById("member-connection").content.firstElementChild.cloneNode(true)
    const button = panel.querySelector("[data-open-cloud]")
    button.dataset.openCloud = view
    button.addEventListener("click", event => {
      if (event.isTrusted) openPlayer(view)
    })
    panel.querySelector("[data-dismiss]").addEventListener("click", () => {
      clearSummary("已關閉官網摘要，雲端登入狀態不變。")
      button.focus()
    })
    panels.push(panel)
    link.before(panel)
    link.className = "content-link"
    link.textContent = "獨立開啟" + labels[view] + "（不連動摘要）"
  }
  setButtons(false)
  setMessage(prompt)
  document.querySelector("#login-panel [data-player=member]").addEventListener("click", event => {
    if (!event.isTrusted || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    openPlayer("member")
    if (location.hash !== "#member") location.hash = "member"
  })
  window.addEventListener("message", receive)
  window.addEventListener("focus", checkWindow)
  document.addEventListener("visibilitychange", checkWindow)
  window.addEventListener("pagehide", () => disconnect(prompt))
}

const serverRows = document.querySelectorAll("#server-status [data-server]")
const serverIcons = new Map()
const serverMotion = matchMedia("(prefers-reduced-motion: reduce)")
const serverCounts = new Intl.NumberFormat("zh-TW")
let serverIconTimer
let serverBannerTimer
let serverBannerFrames
const serverBanner = document.querySelector(".server-status-overview")

function drawServerBanner(frame = 0) {
  clearTimeout(serverBannerTimer)
  if (!serverBannerFrames) return
  const online = serverRows.length > 0 && [...serverRows].every(row => row.dataset.status === "online")
  serverBanner.dataset.online = String(online)
  const context = serverBanner.getContext("2d")
  const { width, height } = serverBanner
  context.clearRect(0, 0, width, height)
  context.drawImage(serverBannerFrames, 0, online ? frame * height : 0, width, height, 0, 0, width, height)
  if (online && !serverMotion.matches && !document.hidden) {
    const count = serverBannerFrames.height / height
    serverBannerTimer = setTimeout(() => drawServerBanner((frame + 1) % count), 200)
  }
}

function drawServerIcons(phase = 0) {
  clearTimeout(serverIconTimer)
  let animated = false
  for (const row of serverRows) {
    const canvas = row.querySelector("canvas")
    const frames = serverIcons.get(row.dataset.status)
    canvas.hidden = !frames?.length
    if (canvas.hidden) continue
    const frame = serverMotion.matches ? 0 : phase % frames.length
    canvas.getContext("2d").drawImage(frames[frame], 0, 0)
    animated ||= frames.length > 1
  }
  if (animated && !serverMotion.matches && !document.hidden) {
    serverIconTimer = setTimeout(() => drawServerIcons(phase + 1), 240)
  }
}

async function decodeServerGif(encoded) {
  const data = Uint8Array.from(atob(encoded), character => character.charCodeAt(0))
  if (typeof ImageDecoder === "function") {
    const decoder = new ImageDecoder({ type: "image/gif", data })
    try {
      await decoder.tracks.ready
      const frames = []
      for (let frameIndex = 0; frameIndex < decoder.tracks.selectedTrack.frameCount; frameIndex++) {
        const { image } = await decoder.decode({ frameIndex })
        frames.push(image)
      }
      return frames
    } finally {
      decoder.close()
    }
  }
  return [await createImageBitmap(new Blob([data], { type: "image/gif" }))]
}

async function showServerArt() {
  // The public proxy already serves this script. Keep the source GIF artwork embedded.
  const titleArt = `
    R0lGODlhoQAYAPcAALfKSqdnYsWxOq20lLyqOdDlTsLCw5unV+hjW9uLhZaIKchrZ7zJc7XDVqezV+PMF6aVKKmaNejW09hpZMLTV73RRbRqZeXHLPn36pSk
    RKi2YOTjyXRyarJhW9TU1qeZQZqpQ77Bu6m4SaheWLtwa8ezGsbaS9LkaLWWj7O3c7xeVeFbU/lhVpdjXPjt7ctjXMrZbZ1sZ9pdUbPHQNndybekJoyVVujr
    7c+6OPuCe+OinVZYUtvnjv6amt/BNv/piINcVvzdHoOORvnKytW6t2l1Q5mYmWJuN//iLf7kVv//vvvtuexYTf/iOp1dV//mZO7y9oqGMoyJh/3886S6PtW7
    KpKcV//eIbq7t8PEnK2oWu/SGP/mSPv29dvEEVNWNNthWZSJOFtjPfipqbm9ps3Mp+bJM4hgWniDP4uVTPz9/fzdM/j5m+XkuuZtZsWmov/kev3eDvPUHfh0
    a/vlk3V8QNl0a+HeqY+ZZTQ0NNTZuH6JQpGdScu0In2HVWBqPunn5eXMyYaRQdeppnmEQ9NbT3FtLuTj46SmoZGcgoB8LZ+RMbCeKf/gGeh6dOPk7MxWS5uj
    ePtpYOaalOvu8vXVFa+0sPP2+vDRKHl0L8RfWMOtI3WAP61va4eDMe7h3a+fN3p6gO9eVbOiP62tsV5iWcRwaj4/QN19dv+1u4qXQv92cOn7ZuD0XP/mpv//
    puzWSOzrz5mPQK/DQ//fKb67jPf39Pf/iMu0srC8VnJcV6uCev/fE8x3cOPDv42cQeXo2KGuUujXX87Swff/fdzMye/gb/H59/X6+NXX4dzl5OrXOcjVicrU
    k4eQVtPBQoaPTt7e3vbcKneAR3iCTYCJTd/WnfDy4ouYOurbfOzUEZ+ogrigGY+ZT6yvo+//iayXG/n12ezu6OXs5+fr6fPk5l5eYKxUT7RUT8TEidnOiNLJ
    kNDYjH+Ja8G3epCTjJ6yPo+anPnZHOLqpMHGrszSq8/VstHKoO60r+C+u/+0reuGgvuRicbHxlJVUv///yH5BAAAAAAALAAAAAChABgAAAj/AP8JHEiwoMGD
    CBMqXMiwocOHECNKNKgm3B1jXLg04ZLkyY8lGBSqKedrUo45kubk4DdmiIuJMGPGxBCLB48TJwqcgMFMzzU1MhHGyiatERIuT+DQceXqx5MkdEIa/KTDDRMW
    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
    gAAAOw==
  `
  // Six composed frames from spgame-server-blue.gif, including GIF disposal and transparency.
  const bannerArt = `
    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
  `
  const lights = {
    online: `
    R0lGODlhGAAYAIIAAPT/wLjvcIzbZ014oSBXSQopRwcgOQQXKyH/C05FVFNDQVBFMi4wAwEAAAAh+QQAGgAAACwAAAAAGAAYAAAIqwANCBxIsKDBgwMHKFzI
    EGHBAQUiSpw4wKFAiAUOaNyoMWJFhBg5ijzg8WBIkQBEliR4kiOBlyoLfDTQcuPLmzE/Qhx582YAlTozuuxJIIBRjjIvCtVItKhRmB2D2iRqNMBNAVGVurT6
    8inOrDSXHqjqlCsBpFI5VvV6Fq1WkWShug0rVqPZkSvpjjzQFmlSlhH35jQZWDDJv4TrbswLcqJjxBYZSp5psfLBgAAh+QQBFQAIACwHAAgACgAJAIL0/8DF
    +YCM22dNeKEgV0kKKUcHIDkEFysIIgARCBwoMABBggESHkSQ0ODBhgMdMpQIEWLEhhIvZkS4MCAAIfkEARQACAAsBwAIAAoACQCC9P/A3/+gjNtnTXihIFdJ
    CilHByA5BBcrCCIAEQgcKDAAQYIBEh5EkNDgwYYDHTKUCBFixIYSL2ZEuDAgACH5BAEeAAgALAcACAAKAAkAgvT/wPD/sIzbZ014oSBXSQopRwcgOQQXKwgi
    ABEIHCgwAEGCARIeRJDQ4MGGAx0ylAgRYsSGEi9mRLgwIAAh+QQBFAAIACwHAAgACgAJAIL0/8Df/6CM22dNeKEgV0kKKUcHIDkEFysIIgARCBwoMABBggES
    HkSQ0ODBhgMdMpQIEWLEhhIvZkS4MCAAIfkEARUACAAsBwAIAAoACQCC9P/AxfmAjNtnTXihIFdJCilHByA5BBcrCCIAEQgcKDAAQYIBEh5EkNDgwYYDHTKU
    CBFixIYSL2ZEuDAgADs=
  `,
    offline: `
    R0lGODlhGAAYAIIAAPCHkU14oVUqQgopRwcgOQQXKwAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQAGgAAACwAAAAAGAAYAAAIqAAJCBxIsKDBgwMDKFzI
    EGHBAAMiSpwYwKFAiAMKaNyoMWJFhBg5iizg8WBIkQJEliR4kqOAlyoHfCTQcuPLmzE/Qhx58yYAlTozuhQAwCeAnxtlXhSq8eXRok9hdgxq02hUnCSpVnV6
    tGdSrVWfdk35denIqE+Bmj1rlaNSmhFHFsCJtONbuExdjlyZMK5ct3dZ+v3L12BNwDNBTlwc2CHDx4ktSjYYEAAh+QQBFQAGACwJAAgACAAJAILxk5tNeKFV
    KkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJAggYCAgAh+QQBFAAGACwJAAgACAAJAILzn6ZNeKFVKkIKKUcHIDkEFysAAAAA
    AAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJAggYCAgAh+QQBHgAGACwJAAgACAAJAIL4rrNNeKFVKkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwAS
    JjSgEGFDggshPmw4UeJAggYCAgAh+QQBFAAGACwJAAgACAAJAILzn6ZNeKFVKkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJA
    ggYCAgAh+QQBFQAGACwJAAgACAAJAILxk5tNeKFVKkIKKUcHIDkEFysAAAAAAAAIHgANCBwIQGBBgwASJjSgEGFDggshPmw4UeJAggYCAgA7
  `,
  }
  await Promise.allSettled([
    (async () => {
      const title = document.querySelector(".server-status-title-art")
      const data = Uint8Array.from(atob(titleArt), character => character.charCodeAt(0))
      const image = await createImageBitmap(new Blob([data], { type: "image/gif" }))
      title.getContext("2d").drawImage(image, 0, 0)
      image.close()
      title.hidden = false
      title.parentElement.dataset.art = ""
    })(),
    (async () => {
      const data = Uint8Array.from(atob(bannerArt), character => character.charCodeAt(0))
      serverBannerFrames = await createImageBitmap(new Blob([data], { type: "image/png" }))
      serverBanner.hidden = false
      drawServerBanner()
    })(),
    ...Object.entries(lights).map(async ([state, image]) => serverIcons.set(state, await decodeServerGif(image))),
  ])
  drawServerIcons()
  const refreshArt = () => {
    drawServerIcons()
    drawServerBanner()
  }
  serverMotion.addEventListener("change", refreshArt)
  document.addEventListener("visibilitychange", refreshArt)
}

function setChannelStatus(services = {}, players = {}) {
  let changed = false
  for (const row of serverRows) {
    const key = row.dataset.server
    const online = services?.[key]
    const status = online === true ? "online" : online === false ? "offline" : "unknown"
    const count = players?.[key]
    const knownCount = status === "online" && Number.isSafeInteger(count) && count >= 0
    const state = status === "unknown" ? "狀態未知" : status === "offline" ? "離線" : knownCount ? "線上" : "線上・人數未知"
    const label = row.querySelector("[data-server-state]")
    const amount = row.querySelector("[data-server-count]")
    const displayCount = knownCount ? `${serverCounts.format(count)} 人` : "—"
    if (row.dataset.status !== status) {
      row.dataset.status = status
      changed = true
    }
    if (label.textContent !== state) label.textContent = state
    if (amount.textContent !== displayCount) amount.textContent = displayCount
  }
  if (changed) {
    drawServerIcons()
    drawServerBanner()
  }
}

function configureGameStatus() {
  showServerArt()
  const render = setChannelStatus

  // 只有人工確認停服時使用 offline。即時查詢失敗不推定停服。
  const mode = document.documentElement.dataset.gameStatus
  if (mode === "offline") {
    render({ login: false, classic: false, einherjar: false })
    return
  }
  if (mode !== "live") return

  const endpoint = new URL("/register/status.json", playerOrigin)
  let pending
  let timer
  let nextCheck = 0

  function pause() {
    clearTimeout(timer)
    pending?.abort()
    pending = undefined
  }

  async function refresh() {
    if (document.hidden || pending) return
    clearTimeout(timer)
    const wait = nextCheck - Date.now()
    if (wait > 0) {
      timer = setTimeout(refresh, wait)
      return
    }
    const controller = new AbortController()
    pending = controller
    const deadline = setTimeout(() => controller.abort(), 4000)
    let services
    try {
      const response = await fetch(endpoint, {
        method: "GET", credentials: "omit", referrerPolicy: "no-referrer",
        mode: "cors", cache: "no-store", redirect: "error", signal: controller.signal
      })
      if (response.status === 200) services = (await response.json())?.services
    } catch {
      // 狀態服務或網路異常不影響官網導覽。
    } finally {
      clearTimeout(deadline)
    }
    if (pending !== controller) return
    pending = undefined
    render(services)
    const complete = [...serverRows].every(row => row.dataset.status !== "unknown")
    const delay = complete ? 30000 : 90000
    nextCheck = Date.now() + delay
    if (!document.hidden) timer = setTimeout(refresh, delay)
  }

  document.addEventListener("visibilitychange", () => document.hidden ? pause() : refresh())
  window.addEventListener("pagehide", pause)
  window.addEventListener("pageshow", event => {
    if (event.persisted) refresh()
  })
  refresh()
}

const portalNews = {
  announcements: [
    {
      slug: "chest-fusion-reward-events", date: "2026-12-05", title: "寶箱隨機事件、合成公告、怪物獎勵浮動與拍賣場上線",
      body: ["以下內容已於 2026-12-05 上線。",
        "寶箱隨機事件：每開一個寶箱都會獨立抽一次倍率，結果只會是其中一種，不疊加。2 倍彩金 25%、2.5 倍彩金 10%、3 倍彩金 1%、10 倍彩金 0.1%，其餘 63.9% 為原本的彩金。開出 10 倍時全頻道公告「『系統』玩家：xxxx，開出10倍彩金寶箱！」。",
        "裝備合成公告：等級合成成功到 8 等或 9 等時全頻道公告，格式為「『系統』玩家：玩家名稱，成功合成水魔8！」。目前兩種公告都以系統公告的顏色顯示，綠字與紅字的區分會在之後的更新加入。公告中的裝備簡稱為火魔、水魔、土魔、風魔，以及火、水、土、風開頭的劍、杖、斧、弓、甲、垂、鞋、盾。",
        "怪物獎勵調整：關卡小怪的獎勵改為在同一段內隨機浮動，每隻有高有低。前半段與後半段各自的總額不變，頭目不受影響，多人時仍依各玩家造成的傷害比例分配。",
        "拍賣場：大廳的個人商店搜尋開放上架與購買。上架 7 天、無需手續費、每人最多 10 件，兩個伺服器共用同一份清單。",
        "各項機率與規則可在「生態」分頁查看。"],
    },
    {
      slug: "portal-access", date: "2026-12-02", title: "會員資訊與免費裝備",
      body: ["使用遊戲登入帳號與密碼登入官網，同一瀏覽器可保留登入狀態 7 天。左側會顯示遊戲 ID、公會、職稱及四色精靈卡數量。",
        "每個帳號可在會員頁免費領取一套 SP 裝備與寵物。魔法、武器與防具固定 Lv.9、黃金力量 365 天。四張卡片都無法轉讓。領取後若已在遊戲中，重新進入頻道即可更新背包。"],
    },
    {
      slug: "website-navigation", date: "2026-12-01", title: "官網導覽與社群入口",
      body: ["上方可切換首頁、公會、會員、商城與贊助。左側提供遊戲下載、裝備卡圖鑑與 Discord，方便查詢遊戲資料或加入社群。"],
    },
  ],
  updates: [
    {
      slug: "spe-0-1-8-r1", date: "2026-12-19", title: "0.1.8-r1｜自動更新連線設定與 05 關精靈卡調整",
      summary: "啟動器會一併更新原版官方連線設定。地牢、森林、火焰的 05 關將保留約四成精靈卡給關底王。",
      body: [
        "已安裝 0.1.8 的玩家，請關閉遊戲與啟動器後再開啟 SPE.exe，確認右下角顯示 0.1.8-r1。已更新的官方設定及自訂設定會保留。",
        "地牢、森林、火焰的 05 關，新手、英雄與史詩難度都適用。精靈卡依進度逐步解鎖，進度達 50%、85%、100% 時，累計可領比例分別為 20%、50%、60%。",
        "擊倒關底王後才能解鎖其餘精靈卡。以整局 65 張為例，進度滿時可領 39 張，關底王保留 26 張。先擊倒王也不會提前領到未完成進度的部分。",
        "個人擊殺資格、花豬加倍、經驗與彩金規則維持不變。"
      ],
    },
    {
      slug: "spe-0-1-8", date: "2026-12-18", title: "0.1.8｜05 關獎勵調整，關底王佔 90%",
      summary: "地牢、森林、火焰的 05 關，前段小怪佔 4%、後段小怪佔 6%，剩下 90% 集中在關底王。",
      body: [
        "地牢、森林、火焰的 05 關，從新手到史詩難度都適用。整關的怪物經驗與彩金，前段小怪合計佔 4%、後段小怪合計佔 6%，關底王佔 90%。寶箱和精靈卡另外計算。",
        "以整關 250,000 彩金為例，前段小怪共 10,000，後段小怪共 15,000，擊倒關底王可分配 225,000。這是全隊分配前的金額，個人加成、等級壓縮與上限另計。",
        "組隊時，每隻怪物分開計算。所有關卡的一般怪，有打到的隊員按有效傷害比例分 80%，沒打到的隊員平分 20%。05 關的關底王則改為 90% 和 10%。如果全員都有輸出，就按有效傷害比例分配全部獎勵。",
        "例如 8 人打火龍，5 人有造成傷害、3 人沒打到。以上面的 225,000 彩金計算，5 人按傷害比例分 202,500，其餘 3 人每人分到 7,500。",
        "客戶端更新｜請關閉遊戲和啟動器，再開啟 SPE.exe 自動更新。確認啟動器右下角顯示 0.1.8，即可進入遊戲。",
        "公會加成｜只要還有另一位會友在線，經驗與彩金就各增加 20%。不同頻道也算，多位會友在線不會重複加成。",
        {
          type: "field-quota",
          title: "交流房精靈卡｜每小時領取上限",
          intro: "為了減少單人開房後上鎖的情況，鼓勵大家一起交流，房內有 2 人就適用多人上限。",
          columns: ["房內實際人數", "一般玩家", "持有花豬"],
          rows: [
            ["單人（1 人）", "所有房型皆為 180 張", "350 張"],
            ["多人（2～8 人）", "6 人房 200 張、8 人房 220 張", "400 張"],
          ],
          example: "以一般玩家為例，8 人房只有自己時，上限為 180 張。第 2 人加入後，上限就提高到 220 張，不用等到滿房。",
          note: "同一小時內，換房或切換頻道都會共用配額。可至「遊戲生態」查看綁定與可交易張數。",
        }
      ],
    },
    {
      slug: "spe-0-1-7-r8", date: "2026-12-17", title: "0.1.7-r8 更新",
      summary: "寵物會自動追交流房精靈、交流房精靈卡改為每分鐘入帳一次、寵物每波最多吃 3 隻精靈、對戰擊殺當下獲得精靈卡、花豬加倍範圍擴大、付費加值後的新手黃金力量裝備可交易。",
      body: [
        "請關閉遊戲後重新啟動 SPE 更新。如果自動更新未完成，可從下載頁重新安裝最新版。本次保留帳號、背包與任務進度。",
        "交流房的寵物現在會自動追蹤並拾取場地上的精靈。寵物與人物共用同一套精靈卡規則與上限，同一隻精靈只會計算一次。",
        "交流房精靈卡改為每分鐘入帳一次：每個帳號約每 60 秒入帳一次，由人物或寵物先拾取到的那隻精靈給卡，小、中、大、巨型分別為 3、4、5、5 張，持有花豬加倍（最多 10 張）。冷卻期間拾取的精靈不會給卡，也不會累積到下一次，離開交流房同樣不會累積。每小時上限維持單人 200、多人 220、花豬 400 張。寵物每一波最多吃 3 隻精靈，吃滿後會回到主人身邊，把剩下的留給其他人（需更新到最新客戶端）。",
        "開服禮包的 7 日黃金力量卡用在裝備上後，該裝備在黃金天數期間不能交易，天數用完即恢復可交易。若之後付費加值天數（商店加值或使用購買的黃金力量卡），從使用 7 日黃金力量卡的那一刻起滿 7 天即可交易，不必等加值的天數用完。",
        "對戰擊殺玩家時，當下頭上會顯示並獲得 2 張隨機屬性的精靈卡，每場每人最多 20 張。這些卡是從該場完成獎勵的精靈卡預先發放，結算時會扣除已領取的部分。AI 對戰房不適用。",
        "花豬加倍調整：持有花豬時，任務關卡擊殺怪物與對戰擊殺玩家獲得的精靈卡皆為 2 倍，頭上直接顯示 x2，且加倍的部分不受關卡獎勵上限限制。",
        "遊戲 ID「GM」保留給官方使用，無法註冊。",
        "尚未更新的 r7 客戶端仍可登入遊玩，但寵物不會自動追蹤精靈，建議儘快更新。"
      ],
    },
    {
      slug: "spe-0-1-7-r7", date: "2026-12-16", title: "0.1.7-r7 更新",
      summary: "交流房精靈拾取即時入帳、我的卡片精靈卡可交易數量提示、寶箱隱形修正。",
      body: [
        "請關閉遊戲後重新啟動 SPE 更新。如果自動更新未完成，可從下載頁重新安裝 r7。本次保留帳號、背包與任務進度。",
        "交流房精靈改為拾取當下入帳，拾到什麼屬性就得到該屬性的精靈卡。小、中、大、巨型分別為 1、2、3、5 張，持有花豬加倍。取消 90 秒結算與隨機配額，每小時上限維持單人 200、多人 220、花豬 400 張。",
        "交流房內不再顯示登記與入帳訊息。離開交流房回到大廳後，系統頻道會顯示一次本次獲得的精靈卡總數。",
        "拾取精靈時，頭上依張數顯示 1 至 5 張卡片，超過 5 張時顯示卡片與倍數。",
        "「我的卡片」將滑鼠移到水、火、土、風精靈卡圖示上，會顯示可交易與綁定的張數。",
        "修正部分寶箱在特定方向下沒有圖像、看不到也打不到的問題。",
        "系統頻道的過關獎勵訊息過長時會自動縮短，避免顯示不完整。",
        "交易規則調整：用綁定彩金或綁定精靈卡購買、合成的裝備不再綁定，可以交易；先前因此被綁定的裝備已解除。綁定彩金本身仍不能直接與玩家交易。",
        "使用綁定的黃金力量卡後，該裝備在黃金力量期間不能交易，黃金力量結束後恢復可交易。",
        "GM 系統禮物贈送的精靈卡為綁定，可用於合成與商店消費，不能交易。",
        "300 關任務暫時關閉超時後的死亡階段。",
        "超級銀幣調整：經驗加成改為 1.5 倍，彩金維持 3 倍並受關卡上限限制，不再增加任務精靈卡。",
        "金豬調整：彩金為原始彩金的 3 倍且不受關卡上限限制；同時持有超級銀幣時，兩者的彩金相加。",
        "尚未更新的 r6 客戶端仍可登入遊玩，但不會顯示精靈卡提示與新的拾取卡片顯示，建議儘快更新。"
      ],
    },
    {
      slug: "spe-0-1-7-r6", date: "2026-12-16", title: "0.1.7-r6 更新",
      summary: "火焰 04 王房三箱、300 任務過門與寶箱、交流房精靈卡及裝備合成更新。",
      body: [
        "請關閉遊戲後重新啟動 SPE 更新。如果自動更新未完成，可從下載頁重新安裝 r6。本次保留帳號、背包與任務進度。",
        "火焰 04 三種王房版型都保留左、上、右三個固定寶箱。王房寶箱維持 1 倍彩金。",
        "300 任務的第 5、15、25 關，依此類推至第 295 關，單人也會出現八個寶箱。調整傳送門重複觸發與換關計時，降低換關異常的機會。",
        "交流房每 30 秒出現一波精靈，拾取登記後每 90 秒結算一次。多倍精靈出現率下調，每小時卡片上限維持不變。",
        "所有裝備的金卡從 +6 升到 +7，成功率由 40% 提高至 50%。黑卡維持 20%。",
        "Chat 新增全服在線人數，包含商店中的玩家。系統頻道的過關獎勵與任務等級提升訊息改為繁體中文。",
        "官網「生態」可查目前的合成機率、交流房精靈和擊殺獎勵。儲值頁會自動更新訂單狀態，Gank 仍需回填交易編號並等候核對。"
      ],
    },
    {
      slug: "spe-0-1-7-r5", date: "2026-12-15", title: "0.1.7-r5 更新",
      summary: "請重新下載主程式。更新暗黑妖精登入封面，修正大亂鬥獎勵、COIN 顯示及永久寵物卡。",
      body: [
        "請先關閉遊戲與啟動器，再從下載頁重新下載並安裝主程式。",
        "登入畫面與轉場同步換上暗黑妖精與獨眼巨人的封面。",
        "生存模式的經驗顯示與實際入帳一致，保留每人每 60 秒最多計入 15 次擊殺的限制。死亡競技擊倒敵方可獲得經驗與彩金。",
        "修正結算時將 CASH 餘額顯示為 COIN 的問題。永久活動寵物不再顯示 6000 天。"
      ],
    },
    {
      slug: "spe-0-1-7-r4", date: "2026-12-15", title: "0.1.7-r4 更新",
      summary: "暗黑妖精登入封面、商城降價、生存模式計分調整與跨頻道公會名單。",
      body: [
        "換上暗黑妖精與森林巨人的登入封面，修正部分合成費用顯示及額滿頻道的進入提示。",
        "調降多項商城商品的 CASH 售價，金豬維持 100,000 CASH。",
        "生存模式採原始計分，每位玩家每分鐘最多計入 15 次擊殺。",
        "更新 AI 對戰的名稱顯示、配裝及觀戰處理，公會名單可顯示跨頻道在線狀態。",
        "開服禮包的黃金力量卡加上閃爍金框，精靈卡加上銀框。"
      ],
    },
    {
      slug: "spe-0-1-7-r3", date: "2026-12-15", title: "0.1.7-r3 更新",
      summary: "0.1.7-r3：聊天視窗新增「即時」頻道與頻道顯示設定、造型幣圖字統一為 COIN、修正彩金禮物金額、顯示方式預設改為 GDI。",
      body: [
        "聊天視窗新增「即時」頻道：你所在房間與關卡內的對話會顯示在這裡，離開房間後自動清空；隊伍訊息只有同隊看得到。",
        "聊天設定新增每個頻道的「顯示」開關，可以隱藏不想看的頻道（預設全部顯示）；隱藏的頻道仍會接收訊息，但不亮紅點、不響鈴。",
        "聊天視窗的所有設定（隱藏頻道、透明度、時間顯示、通知、視窗大小與位置、上次所在頻道）都會記住，下次開啟不用重設。",
        "介面上原本寫「造型幣」的圖字統一改為 COIN：玩家資訊、頻道移動、無限模式結算、活動圖示與商店的 COIN 購買鍵；COIN 不足時的訊息改為「COIN 不足○枚。」。",
        "修正收到彩金禮物時，視窗金額固定顯示 4364 的問題，現在顯示實際收到的金額。",
        "遊戲顯示方式預設改為 GDI，解決部分電腦開啟遊戲黑屏的問題；更新後第一次啟動會自動切換一次，之後仍可用 SPE-Display-Mode.bat 改回 Auto。",
        "支援不同體型的場地精靈與 30 秒顯示。",
        "已安裝的玩家開啟啟動器即可自動更新；全新安裝請下載 0.1.7-r3 主程式。"
      ],
    },
    {
      slug: "spe-0-1-7-r2", date: "2026-12-15", title: "0.1.7-r2 更新",
      summary: "0.1.7-r2：造型卡賣出改顯示 COIN、寵物卡不能賣給商店、等級合成顯示真實成功率，並調整合成機率、開房房號與真人對戰中離規則。",
      body: [
        "賣出造型卡時，確認視窗第二行改為「可獲得○○ COIN。」，數字就是這次賣出實際拿到的 COIN。",
        "寵物卡不能賣給商店：卡片資訊裡的 SELL 按鈕會變成灰色，按了不會有任何反應。玩家之間的交易、個人商店、拍賣、裝備與出戰都不受影響。",
        "卡片商店的賣卡說明同步更新，不再把寵物卡列為可賣出的卡片。",
        "修正大廳玩家名單「公會」分頁最上方的公會名稱，中文公會名不再顯示成亂碼。",
        "等級合成視窗的「升等級」改為顯示這張卡真正的成功率（黑卡與金卡不同，+6 以上不再一律顯示 100%）。",
        "等級合成失敗時，公告改為「等級合成失敗，卡片等級不變。」，並顯示這次退回的精靈數量。",
        "等級合成機率恢復原廠設定：+6 升 +7 為黑卡 20%、金卡 40%，+7 升 +8 為 10%／20%，+8 升 +9 為 5%／10%；+5 以下仍是 100%。+6 以上失敗時退回這次花費的一半精靈。",
        "開房間時，一律使用目前最小的空房號。",
        "修正王者之路一開局就當機的問題；國王離開時由還站著、席位最前面的玩家接任。",
        "單人 AI 對戰完賽後可正常獲得 COIN。",
        "修正賣卡被拒絕時畫面卡住、無法操作的問題。",
        "公會名單會列出同一頻道所有在線的成員（在房間或對戰中也算）；成員登出時會從名單移除並顯示離開通知。",
        "真人對戰中離規則：第一次中途離開會收到提醒；10 分鐘內第二次中途離開，1 小時內無法加入或建立真人對戰。因有人中離而結束的對戰不發 COIN，中離的玩家記一敗。任務、大亂鬥與 AI 對戰不受影響。",
        "本次更新隨伺服器維護一起上線。已安裝的玩家開啟啟動器即可自動更新；全新安裝請下載 0.1.7-r2 主程式。"
      ],
    },
    {
      slug: "spe-0-1-7-r1", date: "2026-12-14", title: "0.1.7-r1 更新",
      summary: "0.1.7-r1：活動商店新增惡魔豬與超級神猴，造型卡賣回改為取得造型幣，並修正多項顯示問題。",
      body: [
        "活動商店新增兩隻寵物：惡魔豬（武器卡與防具卡技能發動率提升 10%）、超級神猴（對戰中定時攻擊附近的對手）。",
        "造型卡賣回改為取得造型幣，金額為造型幣售價的兩成；確認視窗與完成訊息會顯示實際取得的數量。",
        "以 CASH 購買造型卡的頁面加上紅字說明，並移除已不適用的贈送說明。",
        "寵物卡的卡片資訊可以切換分頁查看能力。",
        "修正公會佔領伺服器通知，以及數則公會相關系統訊息中的公會名稱亂碼。",
        "登入畫面的帳號欄位可以複製與貼上；登入畫面的官網按鈕改為直接開啟註冊與忘記密碼頁面。",
        "大廳跑馬燈改為遊戲提示。",
        "角色選擇頭像改為滿版顯示，並調整 Aurelli 在玩家資訊中的頭像。",
        "世界聊天視窗新增提醒設定。",
        "修正部分對戰模式的出生位置。",
        "已安裝 0.1.6-r8 的玩家開啟啟動器即可自動更新；全新安裝請下載 0.1.7-r1 主程式。"
      ],
    },
    {
      slug: "spe-0-1-6-r8", date: "2026-12-13", title: "0.1.6-r8 更新",
      summary: "AI 對戰多人同步修正，造型商店購買按鈕與說明文字整理。",
      body: [
        "AI 對戰：多人同房時，AI 角色的位置與擊倒狀態在每位玩家的畫面上保持一致。",
        "造型商店：統一 COIN／CASH 購買按鈕，聖誕魔法帽的能力說明補上中文。",
        "卡片商店：個人商店 II 移到銀卡的組合卡片分頁。",
        "已安裝 r7 的玩家開啟啟動器即可更新；全新安裝請下載 r8 主程式。"
      ],
    },
    {
      slug: "spe-0-1-6-r7", date: "2026-12-12", title: "0.1.6-r7 更新",
      summary: "指南針新增敵方 NPC 指向，修正自由對戰箭頭及五類裝備命中效果。",
      body: [
        "指南針：修正自由對戰中敵方玩家的方向箭頭，並加入敵方戰鬥 NPC 的指向。",
        "裝備技能：修正近戰、遠程武器命中玩家時的混亂、停止回復與禁止移動，以及魔法命中玩家時的毒傷害與攻擊遲鈍。",
        "全新安裝已採用新連線網址。從 r6 升級會保留原連線設定，若尚未搬遷，請至遊戲下載頁執行連線網址更新工具。"
      ],
    },
    {
      slug: "scroll-presets-guide", date: "2026-12-07", title: "卷軸組合使用方式",
      summary: "卷軸商店的 A、B、存按鈕可以把常用卷軸存成兩組，一鍵換上。",
      body: [
        { image: "assets/scroll-presets.png", alt: "卷軸商店視窗，右上角有 A、B、存三顆按鈕", width: 809, height: 558 },
        "卷軸組合，使用方式：",
        "點擊「存」，選擇要儲存的卷軸。",
        "再次點擊 A，即儲存為 A 組。",
        "B 組以此類推。",
        "之後在卷軸商店點擊 A 或 B，就會換上該組已儲存的卷軸。完整說明可在「生態」分頁的「SPE 獨創功能」查看。",
      ],
    },
    {
      slug: "spe-0-1-6-r6", date: "2026-12-11", title: "0.1.6-r6 更新",
      summary: "AI 對戰加入受擊與擊退反應；裝備技能以顏色標示等級；寵物名稱、說明與商城價格調整；公會公告多行文字修正；遊戲內文字欄位可輸入中文。",
      body: [
        "AI 對戰：攻擊 AI 時會有受擊與擊退反應；AI 的名牌與進出房間訊息顯示正確的名字。",
        "裝備技能：最高等級的技能與 36% 發動率以極光綠顯示，次一級的技能與 33% 至 35% 發動率以亮橘色顯示；新取得或合成的武器不會再出現「--傷害」負面技能。",
        "寵物：花豬、魔法企鵝等寵物的名稱與說明改為繁體中文並補上基本特性。持有花豬即可讓取得的精靈變為 2 倍，不必出戰；魔法企鵝在魔法施放失敗時有 50% 不扣 MP。",
        "寵物商店：火龍 2800、雪人 20000、花豬 40000、魔法企鵝 40000、金豬 100000 CASH，排列順序調整。",
        "造型商店：以 CASH 購買的造型卡調整為 40000（髮型與臉部維持 4000）。角色大師卡與角色組下架。",
        "撞牆傷害：改為在受擊數字旁另外顯示一個數字，並會依護甲減傷。火焰地形的岩漿牆與地面噴火傷害減半，岩漿牆與火牆的反彈減少三分之一。",
        "公會公告：修正公告第二行之後的中文顯示成亂碼的問題；每 10 分鐘限發一次的提示改為中文。",
        "遊戲內的文字輸入欄位（房間名稱、送禮收件者等）可輸入與顯示中文。",
        "世界頻「系統」分頁會顯示房間內的系統訊息。",
        "對戰中途離開的確認視窗改為只詢問是否強制退出。",
        "取消 F1 快捷鍵與大廳功能列的 F1 按鈕。",
      ],
    },
    {
      slug: "spe-0-1-6-r5", date: "2026-12-11", title: "0.1.6-r5 更新",
      summary: "修正火焰 04 進入王關時遊戲關閉的問題；卡片商店新增技能合成卡與造型卡的 CASH 購買；新增公會公告指令、怪物撞牆傷害與性別標記。",
      body: [
        "火焰 04：修正進入王關時遊戲關閉的問題，王關怪物等級上限為 32 級。",
        "銀卡商店：第二排上架第 1-1、2-1、2-2 項技能合成卡，各 15000 CASH、每次購買 10 次；等級合成卡 +1 為 30000 CASH，購買多張時各佔一格。",
        "造型商店：第一排以 COIN 購買，第二排以 CASH 購買（近戰、遠程武器 4000，頭盔 2500，盔甲 2800，靴子 2500，髮型與臉部 4000）。「阿凡達」統一稱為「造型」。",
        "公會公告：公會長在聊天列輸入「/公會公告」可開啟公告視窗，同頻道在線的公會成員會收到公告。",
        "任務擊倒怪物的通知改為顯示實際入帳的經驗與彩金。",
        "撞牆傷害：觸發速度降為 50，撞牆後保留原本的反彈，同一次擊退只計一次傷害，其他玩家也看得到傷害數字；怪物被擊退撞牆同樣會受傷，最多為最大 HP 的四分之一，BOSS 為 3%。",
        "重擊停頓：觸發速度降為 75，同一角色停頓後 1 秒內不會再次停頓。",
        "性別標記：大廳與玩家資訊會顯示正確的性別標記，現有會員先一律設為男性，之後開放自行選擇。",
        "字條的收件者與內文可正常輸入與顯示中文；公會公告視窗、造型角色說明、時間獎勵提示改為繁體中文。",
        "角色與怪物名稱統一，我的角色名字條改為「中文名 English」。",
        "墜飾第二技能加入進階指南針；活動系列卡升級時不會重抽技能。",
      ],
    },
    {
      slug: "spe-0-1-6-r4", date: "2026-12-10", title: "0.1.6-r4 調整",
      summary: "撞牆傷害與重擊停頓的觸發速度降低，撞牆受傷時不再出現受擊動作；啟動器按鈕圓角修正，世界頻新增提示音音量。",
      body: [
        "撞牆傷害：觸發速度由 400 降為 200，速度越快傷害越高，最多仍為最大 HP 的四分之一。",
        "撞牆受傷時只扣 HP，不再出現受擊硬直、受擊特效與轉向；HP 歸零時才會倒地。",
        "重擊停頓：觸發的擊退速度由 700 降為 350，停頓長度仍為 0.08 至 0.12 秒。",
        "啟動器：「設定」「開始」與關閉按鈕的圓角外側不再出現深色方角。",
        "世界頻：提醒設定新增「提示音音量」，可調整 0% 至 100%，每個頻道各自記住。",
        "尚未更新的玩家仍使用舊的觸發速度，並可能看到撞牆時的受擊動作；更新至 0.1.6-r4 後即一致。",
      ],
    },
    {
      slug: "spe-0-1-6-r3", date: "2026-12-10", title: "0.1.6-r3 修正與新機制",
      summary: "修正足球中途卡住與倒地不起、對戰準備與中途離開、大亂鬥生存的 10 倍角色；擊退上限提高並加入重擊停頓與撞牆傷害，盾與鎧甲新增第二技能，拍賣場搜尋與寬螢幕畫面調整。",
      body: [
        "對戰模式：房主可以先準備，由最後一位準備的玩家觸發，所有人同時進入地圖；對戰進行中離開的玩家會正常回到大廳。",
        "足球：被擊倒的角色約 4 秒後在開球位置復活，比賽不再因為擊倒而提前結束；賽程分為上半場、下半場、補時與加時賽，整場最長 300 秒。",
        "大亂鬥生存：帶有倍率的角色可以被攻擊，擊倒時依倍率（最高 10 倍）給予分數；經驗與彩金不變。",
        "擊退：速度上限由 700 提高至 2000。擊退速度超過 700 時，被擊中的角色會短暫停頓（0.08 至 0.12 秒）。",
        "撞牆傷害：玩家被擊飛後，以超過 400 的速度撞上牆面會受到傷害，速度越快傷害越高，最多為最大 HP 的四分之一；每次擊飛只計算一次，擊倒算在擊飛者身上。",
        "盾牌與鎧甲的第二技能新增「不動如山」（減少被擊退的幅度，並將攻擊者推開）與「反彈近戰傷害 60%、70%、80%、90%」（自己少受該比例的傷害，攻擊者承受該比例，不會致死）。兩者只在被玩家攻擊時有效；盾牌須在防禦中，鎧甲須在非防禦時。",
        "盾牌第二技能移除沒有作用的技能；已持有這些技能的盾牌已重新抽取第二技能，發動機率與第一技能不變。",
        "卡片文字：「擊退距離」「擊退力」統一為「擊退幅度」。",
        "拍賣場：卡片類型新增「全部」並設為預設，原本空白的選項改為「功能卡」；搜尋間隔由 10 秒縮短為 0.5 秒。",
        "寬螢幕解析度：畫面維持 4:3，兩側改以模糊的遊戲畫面填滿，不再是黑邊。",
        "世界頻：設定新增「提醒效果」，可選擇閃爍（預設）或紅點，會記住選擇。",
        "啟動器：顯示連線延遲與掉包率；遊戲異常關閉時會留下一份記錄（不含帳號與聊天內容），回報問題時可提供給管理員。",
        "穩定性：修正回到選擇頻道畫面時可能閃退的問題，以及伺服器長時間運作後部分資料可能未寫入的問題。",
        "任務進度說明：跟隨其他玩家挑戰較高關卡時，自己的任務進度不會推進；只有通過自己目前進度的關卡才會解鎖下一關。",
      ],
    },
    {
      slug: "spe-0-1-6-r2", date: "2026-12-09", title: "0.1.6-r2 修正與調整",
      summary: "任務怪物等級重訂並加入王房加成、任務改為全員準備才開始，修正大亂鬥生存復活、離線玩家的遊戲 ID、擺攤與阿凡達卡文字，世界頻新增提示音設定。",
      body: [
        "任務怪物等級：01 至 05 關，新手為 17、19、21、23、25 級，英雄為 21、23、25、27、29 級，史詩為 28、29、30、31、32 級；關底王周圍的怪物再加 2 級。",
        "任務開始條件：房間內所有玩家（含房主）都準備後才會進入關卡，由最後一位準備的玩家觸發。",
        "擊殺回復：所有怪物被擊殺都會回復 HP、MP 與 BP；會重複復活的怪物不提供獎勵，但仍有回復。",
        "大亂鬥生存：角色死亡後約 5 秒復活；擊殺 NPC 不再顯示負數的經驗與彩金。",
        "盾牌與鎧甲的第一技能改為各自的技能池；已持有且技能不在新技能池的卡片已重新抽取第一技能，發動機率與第二技能不變。",
        "遊戲 ID：離線的好友與密語對象會顯示自己的遊戲 ID，不再顯示為「玩家」。",
        "伺服器人數通報改由「系統」發出，只通報開放中的伺服器；系統訊息會同步顯示在世界頻。",
        "世界頻：Chat 按鈕尺寸與遊戲內分頁按鈕一致；各頻道的鈴鐺改為開啟提醒設定，可切換提醒紅點、播放提示音與自選提示音（WAV）。",
        "啟動器：設定與開始按鈕在各種狀態下維持圓角。",
        "房間內的房名過長時改以「...」結尾，不再變寬蓋住右側按鈕。",
        "擺攤：招牌上的攤位名稱放大、「開啟商店」按鈕文字重繪，價格與「刪除」按鈕不再重疊。",
        "阿凡達卡：包包的卡片資訊、贈禮與拍賣場購買提示中的名稱與能力值改為繁體中文。",
        "公會徽章：上傳含透明背景的圖片時，遊戲內會保留透明。",
      ],
    },
    {
      slug: "spe-0-1-6", date: "2026-12-08", title: "0.1.6 更新",
      summary: "啟動器新增五種解析度與記憶視窗大小、世界頻改為新的 Chat 按鈕，並修正擺攤、拍賣場、阿凡達價格與模式說明的文字顯示。",
      body: [
        "啟動器設定：解析度可選 1280×960、1600×1200（預設）、1920×1080、2560×1440、3840×2160；寬螢幕尺寸會維持 4:3 畫面並在兩側留黑邊。",
        "記憶視窗大小：選好解析度後再按下「記憶視窗大小」，遊戲會先以該解析度開啟，之後沿用你拖曳調整後的視窗大小與位置；取消後恢復為所選解析度。",
        "世界頻：開啟按鈕改為新的 Chat 按鈕，展開聊天室時顯示為按下狀態，有未讀訊息時右上角會出現紅點。",
        "擺攤與拍賣場：售價、單位與彩金餘額的文字顯示修正。",
        "阿凡達商店：卡片詳情的價格統一顯示為「COIN」。",
        "文字輸入：輸入「%」會顯示為全形「％」；遇到無法顯示的字時會保留前面已輸入的內容。",
        "建立房間時，無限生存Ⅱ、無限封印石、無限王者與英雄模式的說明改為繁體中文。",
        "擊殺回復：任務 300 與其他有怪物的模式，擊殺怪物後會回復 HP、MP 與 BP（練習模式除外）。",
        "AI 團隊對戰：AI 對手改用新的名稱，開場時隨機配備四組頂級裝備之一。",
        "關卡獎勵：新手、英雄、史詩三種難度各有獎勵表，每場上限 300,000（含超銀與寵物加成）。",
        "房間道具：房主設定「禁止道具」的房間，戰鬥中無法使用卷軸。",
        "擊殺通知的彩金改為顯示實際入帳的數字。",
      ],
    },
    {
      slug: "spe-0-1-5-r9", date: "2026-12-07", title: "0.1.5-r9 更新",
      summary: "伺服器整併到第三頻道「艾恩海爾」、新增關卡難度（新手／英雄／史詩）與新的關卡獎勵規則，並修正卷軸商店與佔領公會名稱顯示。",
      body: [
        "頻道調整：伺服器整併為「比約恩」，並移到選頻畫面右側的第三頻道「艾恩海爾」；左側與中間的頻道暫不開放。原有的角色、公會與佔領資料不變。",
        "關卡難度：地宮、森林、火焰任務 1 至 5 的房間，房主可在「開始」右側選擇新手、英雄、史詩。切換難度後其他玩家需重新準備，開始後不可更改。獎勵倍率為新手 100%、英雄 120%、史詩 140%。任務 300 與終關禮包房不開放難度。",
        "關卡獎勵改版：任務 1 至 5 改為每場總額制，由該關全部怪物（含頭目）分配，頭目分得較多，多人時仍依傷害比例分配。任務 1 新手每場總額約 100,000 至 110,000 經驗與彩金，每場略有不同。",
        "元素卡：每人每局有自己的卡池，任務 1 為 25 張，隨關卡進度取得；四種屬性的比例每局不同，各約 15% 至 30%。",
        "怪物等級：任務 1 新手的怪物固定為 15 等，英雄再加 5 等，史詩為 32 等，不再隨房主等級變動。",
        "卷軸商店：A、B 組合可以正常存檔與叫出（先按「存」再按 A 或 B）；卷軸說明改為繁體中文並對齊位置。",
        "修正選頻畫面伺服器清單中，佔領公會名稱顯示為亂碼的問題。",
      ],
    },
    {
      slug: "spe-0-1-5-r8", date: "2026-12-07", title: "0.1.5-r8 更新",
      summary: "商城寵物改價並新增三種寵物、拍賣場取消手續費、新增 AI 團隊對戰房，並修正預設角色更變會退回登入畫面的問題。",
      body: [
        "商城寵物改價：一般寵物 2800、雪人 10000，新增火龍 2500、花豬 15000、企鵝 15000；聖誕老人維持 900。寵物與展示卡只收 CASH。商城價格數字放大，較容易閱讀。",
        "拍賣場（自動商店）取消手續費，賣家實收全部售價。",
        "新增 AI 團隊對戰：開房間選擇對戰、團隊，房名輸入 AI，系統會依玩家人數在對手隊伍加入相同數量的 NPC。此模式不發放經驗與彩金。",
        "修正從頻道退回選頻畫面後，使用「預設角色更變」會被退回登入畫面的問題。",
        "開寶箱開到 2 倍、2.5 倍、3 倍彩金時，自己會看到「開出 N 倍彩金！！」的系統訊息。",
        "合成成功與 10 倍寶箱的公告改用綠色「系統」標籤，與 GM 公告區分。",
        "金豬寵物的擊殺獎勵通知改為顯示實際入帳的 3 倍彩金。",
        "遠程攻擊同時飛行的數量上限由每人 10 發提高為 25 發，連射時較早射出的箭不再提前消失。",
        "大廳的公會排行改為自動更新；佔領公會更換時，名稱與徽章會同時更新。",
      ],
    },
    {
      slug: "spe-0-1-5-r7", date: "2026-12-06", title: "0.1.5-r7 更新",
      summary: "活動商店寵物說明改為繁體中文、新增裝備升等卡，並修正多個對戰與 Enjoy 模式及擺地攤的顯示。",
      body: [
        "活動商店的貓熊、狸貓、神雞、金豬，名稱與基本特性改為繁體中文。",
        "「免費等級合成」改名為「裝備升等卡」：使用後可對一張裝備卡進行一次等級合成，不需彩金與精靈，無條件升級一等。每張可使用 1 次。",
        "大亂鬥生存、自動分隊與死鬥模式修正開局後無法進場的問題。",
        "生存、幸運、幸運魔法、車輪戰、王者之路與無限生存修正玩家之間無法互相攻擊的問題。",
        "打地鼠的獎勵改為結算時依兩隊最後得分分配，結算畫面會顯示獲得的經驗與彩金；分數列改為繁體中文。",
        "擺地攤修正卡片等級、技能與黃金天數顯示錯誤的問題。",
      ],
    },
    {
      slug: "spe-0-1-5-r6", date: "2026-12-06", title: "0.1.5-r6 更新",
      summary: "活動商店改版並新增四種寵物、對戰模式規則修正、公會依頻道佔領，以及會員 SP 裝備改為永久。",
      body: [
        "活動商店改版：新增貓熊、狸貓、神雞與金豬四種寵物，並保留「免費等級合成」卡；原有的其他活動卡已下架。需更新至 0.1.5-r6 才會顯示新的活動商店。",
        "對戰模式修正：擊倒後進入下一回合、各模式的開始條件與隊伍分配、足球進球與戰績記錄已調整，涵蓋開房選單的全部模式。",
        "公會貢獻改為依頻道分別計算，選頻畫面顯示各頻道的佔領公會；原有的公會貢獻已歸零重新累計。",
        "進入大廳時會顯示各頻道目前的線上人數。",
        "會員 SP 裝備改為永久，可隨時在官網更換；會員寵物改為對應顏色的活動史萊姆，同樣為永久。這些卡片無法交易或賣給商店。",
        "世界頻的密語訊息可點選 ID，自動填入密語對象。",
      ],
    },
    {
      slug: "spe-0-1-5-r5", date: "2026-12-06", title: "0.1.5-r5 更新",
      summary: "道具使用視窗改為繁體中文、擴充卡改名、世界頻持續顯示，以及任務關卡中途加入。",
      body: [
        "卡片欄位擴充卡的名稱改為「+6 擴充卡」「+12 擴充卡」，使用時的確認與結果視窗改為繁體中文。",
        "商城道具使用時的其他提示訊息（擴充上限、交易或開店中的限制、刪除卡片、續期確認、造型幣不足等）改為繁體中文。",
        "世界頻的聊天泡泡與聊天室在切換到其他視窗時會持續顯示，遊戲視窗最小化時才會隱藏。",
        "合作關卡開始後，進度在 50% 以內仍可中途加入；超過 50% 後停止加入。Mission 300 維持開始後即停止加入。",
        "管理端新增系統禮物功能，活動獎勵會以遊戲內的禮物視窗發送。"
      ]
    },
    {
      slug: "spe-0-1-5-r4", date: "2026-12-05", title: "0.1.5-r4 更新",
      summary: "拍賣場開放、寶箱隨機倍率、合成公告、怪物獎勵浮動、公會徽章顯示與介面文字更新。",
      body: [
        "個人商店搜尋（拍賣場）開放：可上架卡片與精靈、搜尋、購買與下架；登錄視窗的規則說明與所有提示訊息改為繁體中文。",
        "寶箱彩金加入隨機倍率：2 倍 25%、2.5 倍 10%、3 倍 1%、10 倍 0.1%，開出 10 倍時全頻道公告。",
        "等級合成成功到 8 等或 9 等時全頻道公告。",
        "任務關卡小怪的獎勵改為在同一段內隨機浮動，各段總額不變。",
        "已在官網設定徽章的公會，徽章會顯示在遊戲內的佔領公會與排行位置。",
        "頻道選擇畫面「我的情報」的階級、公會、職稱標籤改用新的點陣字體。"
      ]
    },
    {
      slug: "spe-0-1-5-r3", date: "2026-12-05", title: "0.1.5-r3 更新",
      summary: "聊天泡泡與中文標籤排版、個人商店登錄視窗文字，啟動器公告改為即時同步。",
      body: [
        "房間與戰鬥中的聊天泡泡、關卡提示泡泡改為依中文字寬決定外框大小，文字不再被擠在過窄的框裡。",
        "多處中文標籤不再被過度壓縮，放不下時以刪節號結尾。",
        "個人商店登錄視窗的韓文改為繁體中文，出售金額的數字放大並加上千分位。",
        "啟動器公告改為開啟時向伺服器取得最新內容，不必等下一次更新。",
        "登入畫面的標籤改為跟隨管理端設定。"
      ]
    },
    {
      slug: "spe-0-1-5-r2", date: "2026-12-05", title: "0.1.5-r2 更新",
      summary: "任務擊殺獎勵修正與關卡獎勵分配、加速器卡特效、多處韓文說明翻譯與介面重繪。",
      body: [
        "任務中一擊打倒怪物或寶箱時，原本可能拿不到獎勵，現在會正常發放。",
        "任務關卡的獎勵改為依關卡總額分配：後半段的怪物比前半段多，關底頭目另外計算；每關總額與之前相同。",
        "多人任務的獎勵仍依各玩家造成的傷害比例分配；最後一擊超出怪物剩餘血量的部分不再計入（頭目除外）。",
        "寶箱只發放彩金，不再計入經驗。",
        "骷髏、星星、月亮加速器卡在房間內會送出持有狀態，讓移動特效可以顯示。",
        "卡片商店的宣傳文字、套組名稱與卡片資訊視窗中殘留的韓文說明改為繁體中文。",
        "重繪大廳的公會分頁按鈕、教學模式的通知視窗與按鈕；房間列表的模式字樣右移，不再與房號重疊。",
        "大廳標題列改為依序顯示「佔領公會」、公會徽章與公會名稱；伺服器佔領排行視窗移除升降箭頭，並在公會名稱前顯示徽章。",
        "頻道移動視窗的數值靠右對齊。"
      ]
    },
    {
      slug: "spe-0-1-5", date: "2026-12-05", title: "0.1.5 更新",
      summary: "任務 300 休息關、商城套組贈品、等級合成卡上架，阿凡達改以 COIN 計價。",
      body: [
        "不可能任務 300 加入休息關換關，全員準備後才能開始；進房提示改由伺服器送出。",
        "大廳房間列表會顯示正確的人數與進行中狀態。",
        "任務中重生的怪物只有第一次擊倒會發放獎勵。",
        "商城的個人商店 II 套組與擴充卡套組，購買後會發放內容卡、贈送的合成卡與四色精靈；套組名稱與說明改為繁體中文。",
        "等級合成卡在商城套組分頁上架，售價 20000 彩金，每張可使用 2 次。",
        "阿凡達商品改以 COIN 計價，價格欄顯示 CO。COIN 的取得方式之後開放，在此之前阿凡達商品暫時無法購買。",
        "黃金力量加值確認視窗改為繁體中文，等級合成視窗的數字放大並靠右對齊，聊天區系統訊息補上繁體中文。",
        "購買套組後，精靈數量會在重新登入後更新。"
      ]
    },
    {
      slug: "spe-0-1-4-r2", date: "2026-12-04", title: "0.1.4-r2 更新",
      summary: "同步官網與會員入口下載，修正重複啟動提示。",
      body: [
        "啟動器偵測到同一桌面已開啟彩虹冒險時，會先顯示繁體中文提示，可切回既有視窗繼續遊玩。",
        "官網與會員入口已同步提供 0.1.4-r2 主程式及 Launcher 更新檔。"
      ]
    },
    {
      slug: "spe-0-1-4", date: "2026-12-04", title: "0.1.4 更新",
      summary: "修正不可能任務 300 多人換關，更新遊戲原生泡泡和公告設定。",
      body: [
        "不可能任務 300 多人通關時，房主與隊員會收到相同的關卡結算與換關通知。",
        "調整人物聊天泡泡的繁中文字寬與置中，並翻譯任務限制提示。",
        "GMApp 可將公告停止設定套用到全部頻道。",
        "有限期黃金裝備會依實際經過時間扣除天數，離線期間也會計入。",
        "公會會長可在官網預覽、上傳、更換或移除遊戲徽章。",
        "頻道選擇畫面的階級、公會與職稱欄標更新。",
      ]
    },
    {
      slug: "spe-0-1-3-r16", date: "2026-12-04", title: "0.1.3-r16 更新",
      summary: "修正五種競技與任務練習的結算，恢復公會名次。",
      body: [
        "修正躲避雪球、打地鼠、賽跑、象徵佔領與冰上曲棍球的計分或結算流程。",
        "任務練習擊倒 12 名對手後會觸發勝利結算。",
        "角色名牌恢復顯示公會名次，伺服器佔領視窗統一使用綠色進行中圖像。"
      ]
    },
    {
      slug: "spe-0-1-3-r15", date: "2026-12-04", title: "0.1.3-r15 更新",
      summary: "修正大廳公會、角色名牌與任務回復，更新官網 Cash 試算。",
      body: [
        "大廳顯示當週排行第一名的公會，公會名稱及角色名牌的中文顯示已調整。",
        "史萊姆的普通類型會沿用任務怪物的資源回復。",
        "世界頻齒輪選單移除最大化，可拖曳邊框調整大小。",
        "官網 Cash 試算更新為 USD$1／$3／$6／$15 對應 800／2,800／6,000／16,000 Cash。"
      ]
    },
    {
      slug: "spe-0-1-3-r14", date: "2026-12-04", title: "0.1.3-r14 更新",
      summary: "調整超銀與技能合成卡，更新官網和圖鑑的美元標價。",
      body: [
        "商城超銀保留購買、效期與加成，取消每日贈送 SP。官網會員自選 SP 可照常領取。",
        "弓與杖移除石像皮膚，現有受影響裝備會重抽合法技能並保留發動率。",
        "技能合成卡與套組依照網頁版的價格和效果調整。",
        "圖鑑修正擊退幅度與火鞋加速度，官網 Cash 檔位與雙站 PayPal 贊助採美元標價。"
      ]
    },
    {
      slug: "spe-0-1-3-r13", date: "2026-12-03", title: "0.1.3-r13 更新",
      body: ["修正森林、地牢與火焰各 5 關的任務結算。通關後會顯示擊倒數、經驗與彩金，並返回原房間。",
        "修正任務開局及角色出生資料重送時造成的進度重置或倒退。",
        "火焰 05 依原生 170 點進度目標判定結束並進入結算。",
        "修正大亂鬥死亡競技在一方隊伍全滅後卡住的問題，對戰可正常進入下一輪。",
        "修正會重生的任務怪物再次擊殺時，HP、MP、BP 回復可能漏發。",
        "整合 r12 公會修正，包含角色公會名牌、大廳與排行顯示，以及擊殺和離開頻道時的公會點數。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r11", date: "2026-12-03", title: "0.1.3-r11 更新",
      body: ["修正 WinForms 聊天室的游標、文字輸入與齒輪設定，並整理分頁和輸入區。",
        "離開大廳的確認視窗標題重繪為「頻道移動」，柔化字緣並保留原本的圖示與英文副標。",
        "公會分頁的加成提示改為「公會上線加成 ×1.2」。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r10", date: "2026-12-03", title: "0.1.3-r10 更新",
      body: ["登入後的頻道選擇畫面會顯示遊戲 ID。修正大廳、玩家資訊、返回頻道時的公會同步及公會排行。",
        "戰鬥時未開啟聊天欄會暫停中文組字，開啟聊天欄即可繼續使用輸入法。聊天欄會保留原本的中英模式。",
        "聊天室改採 WinForms 介面，保留世界、交易、公會、密語，以及個別通知、泡泡與 F1 重開。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r9", date: "2026-12-03", title: "0.1.3-r9 更新",
      body: ["世界頻改為獨立程序，由 SPE.exe 隨遊戲啟動。泡泡可按右鍵關閉，在遊戲內按 F1 重新顯示。",
        "新後端將修正交流房重進後介面消失，以及五個訓練關卡的載入流程。",
        "新版後端將同步官網公會、成員職位及排名。新建公會與自訂幹部稱號需符合遊戲內的 Big5 長度限制。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。伺服器修正於正式服切換後生效。"],
    },
    {
      slug: "spe-0-1-3-r8", date: "2026-12-03", title: "0.1.3-r8 更新",
      body: ["卡片商店的現金加值與卡片詳情的點數儲值會用 Windows 預設瀏覽器開啟官網商城。",
        "調整世界頻聊天室的滑鼠處理，改善收合成泡泡及在卡片商店操作時的遊戲頓挫。",
        "Launcher 右下角顯示完整版本 0.1.3-r8。官網排名已列出現有公會，遊戲內公會資料及獎勵待後端切換後生效。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r7", date: "2026-12-03", title: "0.1.3-r7 更新",
      body: ["浮動聊天室的世界、交易、公會與密語可分別設定通知，分頁和收合泡泡會顯示未讀紅點。",
        "改善遊戲原生輸入框與舊式注音的相容性，小型遊戲封包可由啟動器即時送出。",
        "加速魔鞋與火杖三連射可在效果持續期間再次觸發，成功時會刷新持續時間。",
        "裝備技能改為單次判定，實際發動率最高 36%。交流房重進修正、新合成機率和舊卡超標數值調整，將於正式服切換後生效。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r6", date: "2026-12-03", title: "0.1.3-r6 更新",
      body: ["浮動聊天室新增世界、交易、公會與密語分頁，對應同步大廳的一般、買賣、公會與悄悄話。",
        "公會訊息依公會成員資格顯示，密語僅對發送者與收件者顯示。",
        "裝備合成支援靴子的獨立規則。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r5", date: "2026-12-03", title: "0.1.3-r5 更新",
      body: ["修正世界頻視窗閃爍，以及齒輪、收合和文字輸入無法操作的問題。登入後即可在選頻畫面開啟世界頻。",
        "遊戲登入可選擇記住密碼，下次在登入畫面按一下即可登入。",
        "金鐘罩在效果持續期間仍可再次判定發動，成功時會重新計算持續時間。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3-r3", date: "2026-12-03", title: "0.1.3-r3 更新",
      body: ["世界頻在選頻畫面就能開啟，泡泡只保留對話圖示，並修正單擊與拖曳的判定。",
        "聊天室改用精簡工具列，可在齒輪設定中最大化或調整透明度。透明度降到 0% 時，背景會完全透明，聊天文字仍可閱讀。",
        "已安裝遊戲的玩家重新開啟 SPE.exe 即可更新。"],
    },
    {
      slug: "spe-0-1-3", date: "2026-12-03", title: "0.1.3 更新",
      body: ["新增跨頻道的世界頻聊天室。點擊遊戲左下角的淺藍泡泡可展開或收合，並可拖曳移動、調整寬高與透明度。進出房間、商店或返回選頻畫面時，聊天室會保留。",
        "聊天室預設鎖定在遊戲內，可設定跨程式置頂，並提供六款莫蘭迪配色與自訂色。",
        "世界頻顯示遊戲 ID 與臺灣時間。世界頻與以下玩法修正於伺服器切換後生效。",
        "修正技能合成抽回原結果卻仍扣除技能卡次數的問題。沒有其他合成結果時會保留卡片次數與合成費用。",
        "修正團隊對戰中，同隊擊殺會扣除隊友剩餘命數的問題。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-2", date: "2026-12-03", title: "0.1.2 更新",
      body: ["修正森林任務 01 取得最後一顆水晶後卡在關卡內的問題。通關後可查看 KO、經驗與彩金結算，並返回原本的房間。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r9", date: "2026-12-03", title: "0.1.1-r9 更新",
      body: ["修正玩家資訊的高級角色頭貼尺寸，保留原有圓角與邊框。",
        "修正六種免費技能合成卡的效果與扣除次數，並更新技能合成的繁體中文介面。",
        "測試期間，已領取會員 SP 裝備的玩家可在官網更換魔法、武器、防具與技能。儲存時若角色仍在線，系統會先將角色下線。儲存完成後請離線等待 15 秒再進入遊戲。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r8", date: "2026-12-03", title: "0.1.1-r8 更新",
      body: ["啟動器加寬「關閉／50%／100%」按鈕，統一按鈕樣式，並將人物置頂的勾選框移到文字右側。",
        "遊戲客戶端加入天使紫史萊姆的魔鞋效果，並補上多張寵物卡的 F8 繁體中文說明。",
        "雪人的任務怪物經驗與彩金加成將隨後端切換生效。已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r7", date: "2026-12-03", title: "0.1.1-r7 更新",
      body: ["修正任務隊友的攻擊判定、寵物名稱對齊與關卡進度顯示。卡片合成與活動商城技能禮包說明已改為繁體中文。",
        "邀請名單、交流房入場、活動技能卡和退回頻道的伺服器修正會在正式服切換後生效。",
        "已安裝遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1-r5", date: "2026-12-03", title: "0.1.1-r5 更新",
      body: ["修復交流房卡在待機的問題，並將三連射加入法杖與弓的第二技能。",
        "密語使用遊戲 ID 並正確顯示繁體中文。點擊自己的 ID 可開啟玩家資訊，主角頭像與動態預覽使用高級角色。",
        "修正繁中房名與黃金力量卡出售，練習模式和地圖情報已翻譯。GMApp 可直接選擇玩家裝備技能。",
        "官網會員裝備與裝備圖鑑已新增 SP 卡框及閃爍效果。已有遊戲的玩家可開啟 SPE.exe 自動更新。"],
    },
    {
      slug: "spe-0-1-1", date: "2026-12-02", title: "0.1.1 更新",
      body: ["Launcher 可獨立檢查並套用簽章更新。登入畫面新增 0.1.1 版本標記，遊戲資料夾內可切換 Launcher 圖示。",
        "SP 裝備進入關卡後會正常套用魔法、武器和防具效果。綁定的裝備仍無法交易。",
        "交流房修正玩家碰撞和招式命中，房內仍可交易。升級或洗技後，Lv.2 以上的裝備會有兩個特殊技能。",
        "面交可混合交換裝備卡、寵物卡、精靈與彩金。成交後同步更新雙方背包與餘額。",
        "GMApp 可調整裝備技能名稱、素質範圍及發動率。儲存後於兩個頻道完整重啟時生效。",
        "大廳提示可由伺服器設定開關與間隔。"],
    },
    {
      slug: "spe-0-1-0", date: "2026-12-02", title: "0.1.0 更新",
      body: ["舊版 Launcher.exe 會自動更新並開啟 SPE.exe。新安裝完成後，可直接使用 SPE.exe 啟動遊戲。",
        "啟動器設定可儲存解析度、閃爍特效和人物置頂。預設關閉閃爍特效、開啟人物置頂。",
        "官網會員的裝備選擇改為懸浮小視窗，可在欄位旁捲動查看卡片。"],
    },
    {
      slug: "equipment-and-results", date: "2026-12-02", title: "0.0.9 修正更新",
      body: ["退出頻道的結算使用高階角色動畫。已修正以持有的黃金力量卡儲值時的繁中提示與等待問題。",
        "森林 01 結算會顯示 KO、經驗及彩金，房間快捷選卡會列出符合房間限制的裝備。"],
    },
    {
      slug: "home-and-server-status", date: "2026-12-01", title: "首頁公告、更新與公會排名",
      body: ["公告與更新支援獨立連結，可以直接開啟單篇內文。公會排名採台灣時間，以本週累計積分排序。",
        "開服電腦的玩家入口可查看登入服務及兩個開放頻道的實際連線狀態。"],
    },
    {
      slug: "guild-titles", date: "2026-12-01", title: "公會幹部與個人稱號",
      body: ["個人稱號由本人設定。會長可任免幹部，也可授權副會長設定幹部及幹部稱號。",
        "幹部稱號和個人稱號在名單中分開管理、並列顯示。"],
    },
  ],
}

function makeFieldQuota(item) {
  const section = makeNode("section")
  section.className = "news-field-quota"
  const intro = makeNode("p")
  intro.append(makeNode("strong", item.intro))
  const table = makeNode("table")
  table.setAttribute("aria-label", item.title)
  const head = table.createTHead().insertRow()
  for (const label of item.columns) {
    const th = makeNode("th", label)
    th.scope = "col"
    head.append(th)
  }
  const body = table.createTBody()
  for (const [label, normal, pet] of item.rows) {
    const row = body.insertRow()
    const th = makeNode("th", label)
    th.scope = "row"
    row.append(th, makeNode("td", normal), makeNode("td", pet))
  }
  section.append(makeNode("h2", item.title), intro, table, makeNode("p", item.example), makeNode("p", item.note))
  return section
}

function makeNewsBlock(item) {
  if (item.type === "field-quota") return makeFieldQuota(item)
  if (typeof item === "string") return makeNode("p", item)
  const figure = makeNode("figure")
  figure.className = "portal-figure"
  const image = makeNode("img")
  image.src = item.image
  image.alt = item.alt
  image.width = item.width
  image.height = item.height
  figure.append(image)
  return figure
}

const bossUpdate = portalNews.updates.find(entry => entry.slug === "spe-0-1-8-r1")
if (bossUpdate) portalNews.announcements.unshift(bossUpdate)

function makeNode(tag, text) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  return node
}

for (const list of document.querySelectorAll("[data-news-list]")) {
  const category = list.dataset.newsList
  const home = list.closest('[data-panel="home"]')
  for (const news of portalNews[category]) {
    if (home && news.slug === "scroll-presets-guide") continue
    const row = makeNode("li")
    const link = makeNode("a")
    link.href = "#" + category + "/" + news.slug
    const when = makeNode("time", news.date)
    when.dateTime = news.date
    link.append(when, makeNode("span", news.title))
    row.append(link)
    list.append(row)
  }
}

function homeNewsView(requested) {
  const [category, slug, extra] = requested.split("/")
  if (!Object.hasOwn(portalNews, category)) return requested === "news-entry" ? "home" : requested
  if (!slug || extra !== undefined) return category
  const news = portalNews[category].find(entry => entry.slug === slug)
  if (!news) return category
  document.querySelector("#news-entry-title").textContent = news.title
  const date = document.querySelector("#news-entry-date")
  date.textContent = news.date
  date.dateTime = news.date
  document.querySelector("#news-entry-body").replaceChildren(...news.body.map(makeNewsBlock))
  if (slug === "spe-0-1-6-r7") {
    const warning = makeNode("p", "歷史公告中的連線工具已停用，請勿執行。請以最新開服公告為準。")
    warning.className = "maintenance"
    document.querySelector("#news-entry-body").prepend(warning)
  }
  document.querySelector("#news-entry-back").href = "#" + category
  return "news-entry"
}

function connectEcologyTabs() {
  const section = views.get("ecology")
  if (!section) return
  const panels = [...section.querySelectorAll(":scope > article")]
  if (!panels.length) return
  const list = document.createElement("div")
  list.className = "ecology-tabs"
  list.setAttribute("role", "tablist")
  list.setAttribute("aria-label", "生態分類")

  function select(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index))
      tab.tabIndex = i === index ? 0 : -1
      panels[i].hidden = i !== index
    })
  }

  const tabs = panels.map((panel, index) => {
    const heading = panel.querySelector("h2")
    const tab = document.createElement("button")
    tab.type = "button"
    tab.id = heading.id + "-tab"
    tab.textContent = heading.dataset.tabLabel || heading.textContent
    tab.setAttribute("role", "tab")
    if (!panel.id) panel.id = heading.id + "-panel"
    panel.setAttribute("role", "tabpanel")
    panel.setAttribute("aria-labelledby", tab.id)
    panel.tabIndex = 0
    tab.setAttribute("aria-controls", panel.id)
    tab.addEventListener("click", () => select(index))
    tab.addEventListener("keydown", event => {
      const targets = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1
      }
      const next = targets[event.key]
      if (!Number.isInteger(next)) return
      event.preventDefault()
      select(next)
      tabs[next].focus()
    })
    list.append(tab)
    return tab
  })
  panels[0].before(list)
  select(0)
}

function showView(focusHeading = false) {
  const hash = location.hash.slice(1)
  const requested = hash === "register/portal/#shop" ? "shop" : hash === "login" ? "member" : hash
  const active = views.get(homeNewsView(requested)) || views.get("home")
  for (const view of views.values()) view.hidden = view !== active
  for (const link of navigationLinks) {
    if (link.dataset.view === active.dataset.panel) link.setAttribute("aria-current", "page")
    else link.removeAttribute("aria-current")
  }
  const heading = active.querySelector("h1")
  document.title = "Survival Project: Einherjar｜" + heading.textContent
  if (focusHeading) {
    heading.focus({ preventScroll: true })
    if (heading.getBoundingClientRect().top < 0 || matchMedia("(max-width: 640px)").matches) {
      const top = active.dataset.panel === "home" ? document.querySelector(".portal-layout") : heading
      top.scrollIntoView({ block: "start" })
    }
  }
}

connectEcologyTabs()
window.addEventListener("hashchange", () => showView(true))
showView()
configurePlayerLinks()
connectShopCashEstimate()

function connectShopCashEstimate() {
  const choices = document.querySelectorAll("#shop-cash-estimate button[data-credit]")
  const summary = document.querySelector("#shop-cash-total")
  const checkout = document.getElementById("shop-cash-open")
  checkout.addEventListener("click", () => {
    const selected = document.querySelector('#shop-cash-estimate button[aria-pressed="true"]')
    const amount = selected?.dataset.usd
    if (!["1", "3", "6", "15"].includes(amount)) return
    const url = new URL("/register/cash/", playerOrigin)
    url.search = new URLSearchParams({ provider: "paypal", currency: "USD", amount })
    location.assign(url.href)
  })
  checkout.disabled = false
  const number = new Intl.NumberFormat("zh-TW")
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      for (const item of choices) item.setAttribute("aria-pressed", String(item === choice))
      const { usd, credit } = choice.dataset
      summary.textContent = `USD$${usd} 可獲得 ${number.format(Number(credit))} cash。`
    })
  }
}

function setRankings(ranking, emptyMessage) {
  const formatter = new Intl.NumberFormat("zh-TW")
  for (const dest of document.querySelectorAll("[data-rankings]")) {
    if (!ranking?.length) {
      dest.replaceChildren(makeNode("p", emptyMessage))
      continue
    }
    const table = makeNode("table")
    const headings = table.createTHead().insertRow()
    const includeLeader = !dest.closest('[data-panel="home"]')
    const columns = ["排名", "公會", "本週積分"]
    if (includeLeader) columns.push("會長")
    for (const text of columns) {
      const header = makeNode("th", text)
      header.scope = "col"
      headings.append(header)
    }
    const body = table.createTBody()
    ranking.forEach((entry, index) => {
      const row = body.insertRow()
      const cells = [String(index + 1), entry.name, formatter.format(entry.points)]
      if (includeLeader) cells.push(entry.leader || "—")
      for (const text of cells) {
        row.append(makeNode("td", text))
      }
    })
    dest.replaceChildren(table)
  }
}

const emblemWidth = 12
const emblemHeight = 13
// sp.exe draws every guild mark (0x469930) with a source colour key of pure blue: RGB565 0x001F is transparent.
const emblemTransparent = 0x001f

function emblemCanvas(emblem, className) {
  const canvas = makeNode("canvas")
  if (className) canvas.className = className
  canvas.width = emblemWidth
  canvas.height = emblemHeight
  canvas.setAttribute("role", "img")
  canvas.setAttribute("aria-label", "公會徽章")
  if (!emblem) return canvas
  const context = canvas.getContext("2d")
  const image = context.createImageData(emblemWidth, emblemHeight)
  for (let i = 0; i < image.data.length; i += 4) {
    const pixel = parseInt(emblem.slice(i, i + 2), 16) | (parseInt(emblem.slice(i + 2, i + 4), 16) << 8)
    image.data[i] = (pixel >> 11) * 255 / 31
    image.data[i + 1] = ((pixel >> 5) & 63) * 255 / 63
    image.data[i + 2] = (pixel & 31) * 255 / 31
    image.data[i + 3] = pixel === emblemTransparent ? 0 : 255
  }
  context.putImageData(image, 0, 0)
  return canvas
}

function setPlayerRanking(board, entries) {
  const body = document.getElementById(board + "-rows")
  if (!body) return
  const message = document.getElementById(board + "-message")
  const players = Array.isArray(entries) ? entries.slice(0, 10) : null
  const valid = players?.every(player => typeof player?.name === "string" && player.name.trim()
    && Number.isInteger(player.level) && player.level >= 0 && player.level <= 32)
  const populated = valid && players.length > 0
  body.closest("table").hidden = !populated
  message.hidden = populated
  if (!populated) {
    body.replaceChildren()
    message.textContent = board === "coin"
      ? (valid ? "目前尚無 SPE 幣獲得紀錄。" : "目前無法查詢 SPE 幣排行。")
      : (valid ? "目前尚無玩家排名。" : "目前無法查詢經驗排名。")
    return
  }
  body.replaceChildren(...players.map(({ name, level, emblem }, index) => {
    const row = makeNode("tr")
    const player = makeNode("div")
    player.className = "experience-player"
    const badge = makeNode("span")
    badge.className = "experience-badge"
    badge.setAttribute("role", "img")
    badge.setAttribute("aria-label", "等級 " + level)
    badge.style.setProperty("--rank", String(level))
    // The catalog has animated artwork from rank 21. Keep the static sprite until it loads.
    if (level >= 21) {
      const motion = new Image()
      motion.alt = ""
      motion.className = level <= 25 ? "rank-small" : level === 28 ? "rank-wide" : "rank-large"
      motion.onload = () => { if (badge.isConnected) badge.append(motion) }
      motion.src = "./card-art/images_global_card_card_image_spe_rank_" + level + "_v1.png"
    }
    player.append(badge, makeNode("span", name))
    const nameCell = makeNode("td")
    nameCell.append(player)
    row.append(makeNode("td", (index + 1) + "."), nameCell)
    if (board === "experience") {
      const guildCell = makeNode("td")
      if (typeof emblem === "string" && /^[0-9a-f]{624}$/i.test(emblem)) {
        guildCell.append(emblemCanvas(emblem, "experience-emblem"))
      }
      row.append(guildCell)
    }
    return row
  }))
}

// 使用官網公開排行榜。會員登入與交易一律留在 HTTPS 玩家入口。
async function loadRankings() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 6000)
  try {
    const response = await fetch(new URL("/register/rankings.json", playerOrigin), {
      signal: controller.signal, mode: "cors", credentials: "omit", redirect: "error",
      referrerPolicy: "no-referrer", cache: "no-store"
    })
    if (response.status !== 200 || !response.headers.get("content-type")?.includes("application/json")) {
      throw new Error("Ranking service unavailable")
    }
    const { ranking, experience_ranking, spe_coin_ranking } = await response.json()
    const valid = Array.isArray(ranking) && ranking.every(guild => typeof guild?.name === "string"
      && (Number.isSafeInteger(guild.points) || (typeof guild.points === "string" && /^-?\d{1,15}$/.test(guild.points))) && (guild.leader == null || typeof guild.leader === "string"))
    setRankings(valid ? ranking : null, valid ? "本週尚無公會積分。" : "目前無法查詢公會排名。")
    setPlayerRanking("experience", experience_ranking)
    setPlayerRanking("coin", spe_coin_ranking)
  } catch {
    const restricted = document.documentElement.dataset.website === "restricted"
    setRankings(null, restricted ? "公會排名暫限指定網路查詢。" : "目前無法查詢公會排名。")
    setPlayerRanking("experience", null)
    setPlayerRanking("coin", null)
    if (restricted) {
      for (const id of ["experience-message", "coin-message"]) {
        document.getElementById(id).textContent = "排行榜暫限指定網路查詢。"
      }
    }
  } finally {
    clearTimeout(timer)
  }
}

// 只在從外部開啟首頁時轉往雲端官網。下載、更新及站內換頁留在 Pages。
async function openCloudHome() {
  if (location.origin !== "https://survival-project-einherjar.github.io" ||
      !["/", "/index.html"].includes(location.pathname) ||
      !["", "#home"].includes(location.hash) || new URLSearchParams(location.search).get("stay") === "1" ||
      window !== window.top) return false

  const entry = location.href
  const controller = new AbortController()
  const cancel = () => controller.abort()
  const timer = setTimeout(cancel, 2500)
  window.addEventListener("hashchange", cancel)
  window.addEventListener("pagehide", cancel)
  try {
    // 網站與遊戲獨立運作，即使三項遊戲狀態都是離線，官網仍可使用。
    const response = await fetch(new URL("/register/status.json", playerOrigin), {
      signal: controller.signal, mode: "cors", credentials: "omit", redirect: "error",
      referrerPolicy: "no-referrer", cache: "no-store"
    })
    if (response.status !== 200 || !response.headers.get("content-type")?.includes("application/json")) return false
    const { services } = await response.json()
    if (!["login", "classic", "einherjar"].every(key => typeof services?.[key] === "boolean") ||
        controller.signal.aborted || location.href !== entry) return false
    location.replace(new URL("/register/portal/#home", playerOrigin).href)
    return true
  } catch {
    return false
  } finally {
    clearTimeout(timer)
    window.removeEventListener("hashchange", cancel)
    window.removeEventListener("pagehide", cancel)
  }
}

openCloudHome().then(leaving => {
  if (leaving) return
  configureGameStatus()
  loadRankings()
})
