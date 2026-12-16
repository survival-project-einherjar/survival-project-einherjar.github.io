const fetch = (...args) => window.speFetch ? window.speFetch(...args) : window.fetch(...args)

const root = document.querySelector("#member-inventory")

if (root) {
  const summary = root.querySelector("#member-inventory-summary")
  const status = root.querySelector("#member-inventory-status")
  const refresh = root.querySelector("#member-inventory-refresh")
  const tabs = root.querySelector("#member-inventory-tabs")
  const grid = root.querySelector("#member-inventory-grid")
  const detail = root.querySelector("#member-inventory-detail")
  let inventory
  let activeTab = 0
  let requestController
  let refreshTimer

  const number = new Intl.NumberFormat("zh-TW")
  const labels = {
    attack_time: "攻擊時間", attack_damage: "攻擊傷害", attack_delay: "攻擊延遲",
    attack_speed: "攻擊速度", weapon_speed: "武器速度", defense_time: "防禦時間",
    evasion_time: "閃避時間", mp_consumption: "MP 消耗", bp_consumption: "BP 消耗",
    max_speed: "最大速度", acceleration: "加速度", hp_recovery: "HP 恢復",
    mp_recovery: "MP 恢復", bp_recovery: "BP 恢復", vibration_rate: "震動率"
  }

  function text(tag, value, className) {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (value !== undefined) element.textContent = value
    return element
  }

  function request(action, signal) {
    return fetch("./api", {
      method: "POST", mode: "same-origin", credentials: "same-origin", cache: "no-store", signal,
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ action })
    }).then(async response => {
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || "暫時無法讀取背包資料，請稍後再試。")
      return data
    })
  }

  function formatGoldLabel(card) {
    const days = Number(card?.gold_force)
    const gold = Boolean(card?.gold_active || card?.gold_expired || days > 0)
    if (!gold) return ""
    if (days >= 6000) return "黃金永久"
    return `黃金${number.format(Math.max(0, days))}天`
  }

  function formatCardBadge(card) {
    const gold = formatGoldLabel(card)
    if (gold) return gold
    if (["magic", "weapon", "armor"].includes(card?.group)) return `Lv.${card.level}`
    if (card?.group === "pet") return "寵物"
    return "功能卡"
  }

  function setStatus(message, error = false) {
    status.textContent = message || ""
    status.dataset.error = error ? "true" : "false"
  }

  function cardBySlot() {
    return new Map((inventory?.cards || []).map(card => [Number(card.slot), card]))
  }

  function renderTabs() {
    tabs.replaceChildren()
    for (const tab of inventory?.tabs || []) {
      const button = text("button", tab.label, "member-inventory-tab")
      button.type = "button"
      button.setAttribute("role", "tab")
      button.setAttribute("aria-selected", String(tab.id === activeTab))
      button.setAttribute("aria-controls", "member-inventory-grid")
      button.disabled = !tab.available
      button.title = tab.available ? `${tab.label}：第 ${tab.start + 1} 至 ${tab.start + tab.count} 格` : `${tab.label}尚未開放`
      button.addEventListener("click", () => {
        activeTab = Number(tab.id)
        render()
      })
      tabs.append(button)
    }
  }

  function appendSkillList(parent, card) {
    const skills = card.skills || {}
    const entries = [skills.first, skills.second].filter(Boolean)
    if (!entries.length && !skills.rate) return
    parent.append(text("h4", "特殊技能"))
    const list = document.createElement("ul")
    for (const [index, skill] of entries.entries()) {
      list.append(text("li", `技能 ${index + 1}：${skill.name}`))
    }
    if (skills.rate) list.append(text("li", `發動率：${number.format(skills.rate)}%`))
    parent.append(list)
  }

  function showDetail(card) {
    detail.replaceChildren()
    if (!card) {
      detail.append(text("p", "選取卡片即可查看等級、黃金力量、技能與裝備位置。", "member-inventory-empty-detail"))
      return
    }
    detail.append(text("h3", card.name))
    const facts = document.createElement("dl")
    const values = [
      ["卡片編號", String(card.id)],
      ["類別", card.category || card.group || "—"],
      ["卡片類型", card.kind || "—"],
      ["等級", `Lv.${card.level}`],
      [card.group === "pet" ? "使用次數" : "黃金期限", card.group === "pet"
        ? (Number(card.gold_force) >= 6000 ? "永久" : `${number.format(Number(card.gold_force) || 0)} 次`)
        : (formatGoldLabel(card) || "非金卡")],
      ["背包欄位", card.slot >= 0 ? `第 ${card.slot + 1} 格` : "—"],
      ["狀態", card.equipped_by?.length ? `已裝備（${card.equipped_by.join("、")}）` : "未裝備"]
    ]
    for (const [label, value] of values) {
      facts.append(text("dt", label), text("dd", value))
    }
    detail.append(facts)
    appendSkillList(detail, card)
    const statEntries = Object.entries(card.stats || {})
    if (statEntries.length) {
      detail.append(text("h4", "基本能力"))
      const list = document.createElement("ul")
      for (const [key, value] of statEntries) {
        list.append(text("li", `${labels[key] || key}：${value}`))
      }
      detail.append(list)
    }
  }

  function renderCard(slot, card, locked) {
    const cell = text("div", undefined, "member-inventory-slot")
    cell.setAttribute("role", "gridcell")
    cell.dataset.slot = String(slot)
    if (locked) {
      cell.dataset.locked = "true"
      return cell
    }
    if (!card) {
      cell.setAttribute("aria-label", `第 ${slot + 1} 格，空白`)
      const empty = text("span", undefined, "member-inventory-card-art is-empty")
      const image = document.createElement("img")
      image.src = new URL("./member-art/blank.png", location.href).href
      image.alt = "未啟用卡牌位置"
      image.loading = "lazy"
      image.decoding = "async"
      image.addEventListener("error", () => image.remove(), { once: true })
      empty.append(image)
      cell.append(empty)
      return cell
    }
    const button = text("button", undefined, "member-inventory-card")
    button.type = "button"
    button.dataset.equipped = String(Boolean(card.equipped_by?.length))
    const badge = formatCardBadge(card)
    button.dataset.gold = String(Boolean(formatGoldLabel(card)))
    button.setAttribute("aria-label", `${card.name}，${badge}`)
    button.title = `${card.name}｜${badge}`
    const art = text("span", undefined, "member-inventory-card-art")
    if (card.image) {
      const image = document.createElement("img")
      image.src = new URL(`./card-art/${encodeURIComponent(card.image)}`, location.href).href
      image.alt = card.name
      image.loading = "lazy"
      image.decoding = "async"
      image.addEventListener("error", () => { art.replaceChildren(); art.classList.add("is-empty") }, { once: true })
      art.append(image)
    } else {
      art.classList.add("is-empty")
    }
    const level = text("span", badge, "member-inventory-card-level")
    level.dataset.gold = String(Boolean(formatGoldLabel(card)))
    button.append(art, text("span", card.name, "member-inventory-card-name"), level)
    button.addEventListener("click", () => showDetail(card))
    cell.append(button)
    return cell
  }

  function render() {
    if (!inventory) return
    const tab = inventory.tabs[activeTab] || inventory.tabs[0]
    if (!tab) return
    summary.textContent = `已使用 ${number.format(inventory.used)} / ${number.format(inventory.capacity)} 格，只讀同步`
    renderTabs()
    const cards = cardBySlot()
    grid.replaceChildren()
    for (let index = 0; index < tab.count; index++) {
      const slot = tab.start + index
      grid.append(renderCard(slot, cards.get(slot), !tab.available || slot >= inventory.capacity))
    }
  }

  async function load() {
    requestController?.abort()
    requestController = new AbortController()
    refresh.disabled = true
    setStatus("正在讀取背包資料…")
    try {
      const data = await request("member-inventory", requestController.signal)
      inventory = data.inventory
      if (!inventory?.tabs?.[activeTab]?.available) activeTab = 0
      render()
      setStatus(`已同步 ${new Date(inventory.updated_at).toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" })}`)
    } catch (error) {
      if (error.name !== "AbortError") setStatus(error.message, true)
    } finally {
      refresh.disabled = false
    }
  }

  function start(signedIn) {
    clearInterval(refreshTimer)
    if (!signedIn) {
      root.hidden = true
      inventory = undefined
      grid.replaceChildren()
      return
    }
    root.hidden = false
    load()
    refreshTimer = setInterval(() => { if (!document.hidden) load() }, 30000)
  }

  refresh.addEventListener("click", load)
  document.addEventListener("spe-member-session", event => start(Boolean(event.detail?.signedIn)))
  queueMicrotask(() => {
    const signedIn = document.querySelector("#member-equipment")?.dataset.signedIn === "true"
    if (signedIn) start(true)
  })
}
