const fetch = (...args) => window.speFetch ? window.speFetch(...args) : window.fetch(...args)

const panel = document.querySelector("#member-equipment")
const slotNames = { magic: "魔法", weapon: "武器", armor: "防具", pet: "寵物" }
const spSlots = ["magic", "weapon", "armor"]
const memberChangeSlots = [...spSlots, "pet"]
const stats = {
  max_speed: ["增加最大速度", "減少最大速度"], attack_speed: ["增加攻擊速度", "減少攻擊速度"],
  attack_time: ["增加攻擊時間", "減少攻擊時間"], attack_wait: ["增加蓄力時間", "減少蓄力時間"],
  attack_damage: ["攻擊傷害增加", "攻擊傷害減少"], attack_delay: ["增加攻擊延遲", "減少攻擊延遲"],
  defense_time: ["增加防禦時間", "減少防禦時間"], evasion_time: ["增加閃避時間", "減少閃避時間"],
  mp_consumption: ["增加 MP 消耗", "減少 MP 消耗"], bp_consumption: ["增加 BP 消耗", "減少 BP 消耗"],
  hp_recovery: ["增加 HP 恢復", "減少 HP 恢復"], mp_recovery: ["增加 MP 恢復", "減少 MP 恢復"],
  bp_recovery: ["增加 BP 恢復", "減少 BP 恢復"], weapon_speed: ["增加武器速度", "減少武器速度"],
  vibration_rate: ["震動率增加", "震動率減少"], acceleration: ["增加加速度", "減少加速度"]
}

function node(tag, className, text) {
  const element = document.createElement(tag)
  if (className) element.className = className
  if (text !== undefined) element.textContent = text
  return element
}

// The archive highlights the strongest roll only when a skill has multiple values.
const fixedSkillValues = new Set([106, 137, 180, 181, 182, 183, 311, 312, 313])

function appendResourceText(element, text) {
  let cursor = 0
  for (const match of text.matchAll(/HP|MP|BP/g)) {
    element.append(text.slice(cursor, match.index))
    element.append(node("span", `member-gear-resource member-gear-${match[0].toLowerCase()}`, match[0]))
    cursor = match.index + match[0].length
  }
  element.append(text.slice(cursor))
}

function appendSkillText(element, title, id, type) {
  const detail = title.search(/[0-9]/)
  if (detail < 0 || fixedSkillValues.has(id) || (type === "armor" && id === 310)) {
    appendResourceText(element, title)
    return
  }
  appendResourceText(element, title.slice(0, detail))
  element.append(node("span", "member-gear-maximum", title.slice(detail)))
}

function button(text, className = "member-gear-button") {
  const element = node("button", className, text)
  element.type = "button"
  return element
}

function image(card) {
  const wrapper = node("span", "member-gear-art")
  if (card && card.slot !== "pet") {
    wrapper.classList.add(card.frame === "sp" ? "member-gear-sp" : "member-gear-gold")
  }
  const art = node("img")
  art.src = new URL(`./member-art/${card?.image ?? "blank.png"}`, location.href).href
  art.alt = ""
  art.decoding = "async"
  wrapper.append(art)
  return wrapper
}

async function request(action, input, signal) {
  const response = await fetch("./api", {
    method: "POST", mode: "same-origin", credentials: "same-origin", cache: "no-store", signal,
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ action, ...input })
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || "暫時無法讀取會員裝備，請稍後再試。")
  return data
}

function memberEquipment(root) {
  const view = root.closest("[data-panel]")
  const tools = node("div", "member-gear-tools")
  const save = button("儲存並領取", "member-gear-button member-gear-primary")
  const edit = button("更換會員 SP 裝備", "member-gear-button member-gear-primary")
  const cancelEdit = button("取消更換")
  const status = node("p", "member-gear-status")
  const grid = node("div", "member-gear-grid")
  const dialog = node("dialog", "member-gear-dialog")
  const dialogHeading = node("h2")
  const dialogBody = node("div", "member-gear-dialog-body")
  const dialogClose = button("關閉")
  let catalog
  let cardById = new Map()
  let selection = {}
  let activeRequest
  let focusAfterDialog
  let editing = false
  let refreshTimer

  status.setAttribute("role", "status")
  dialogHeading.id = "member-gear-dialog-title"
  dialog.setAttribute("aria-labelledby", dialogHeading.id)
  dialogClose.addEventListener("click", () => dialog.close())
  dialog.addEventListener("close", () => {
    if (!dialog.open) focusAfterDialog?.focus()
  })
  const dialogBar = node("div", "member-gear-dialog-bar")
  dialogBar.append(dialogHeading, dialogClose)
  dialog.append(dialogBar, dialogBody)
  tools.append(status, edit, cancelEdit, save)
  root.append(grid, tools, dialog)

  function positionPicker() {
    if (!dialog.open || !dialog.hasAttribute("data-picker") || !focusAfterDialog) return
    const anchor = focusAfterDialog.getBoundingClientRect()
    const bounds = dialog.getBoundingClientRect()
    const edge = 8
    const width = document.documentElement.clientWidth
    const height = document.documentElement.clientHeight
    const left = anchor.left + (anchor.width - bounds.width) / 2
    const top = anchor.top + (anchor.height - bounds.height) / 2
    dialog.style.left = `${Math.max(edge, Math.min(left, width - bounds.width - edge))}px`
    dialog.style.top = `${Math.max(edge, Math.min(top, height - bounds.height - edge))}px`
  }

  function openDialog(title, contents, origin, picker = false) {
    if (dialog.open && !picker) dialog.close()
    focusAfterDialog = origin
    dialogHeading.textContent = title
    dialogBody.replaceChildren(contents)
    dialog.toggleAttribute("data-picker", picker)
    dialog.scrollTop = 0
    if (picker) {
      if (!dialog.open) dialog.show()
      positionPicker()
    } else {
      dialog.showModal()
    }
  }

  window.addEventListener("resize", positionPicker)
  window.addEventListener("scroll", event => {
    if (event.target !== dialog) positionPicker()
  }, { capture: true, passive: true })
  document.addEventListener("pointerdown", event => {
    for (const dropdown of grid.querySelectorAll(".member-gear-skill-dropdown[open]")) {
      if (!dropdown.contains(event.target)) dropdown.open = false
    }
    if (!dialog.open || !dialog.hasAttribute("data-picker") || dialog.contains(event.target)
      || event.target.closest(".member-gear-card")) return
    focusAfterDialog = null
    dialog.close()
  })
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !dialog.open || !dialog.hasAttribute("data-picker")) return
    event.preventDefault()
    dialog.close()
  })

  function refreshSave() {
    const receipt = catalog?.receipt
    const phase = catalog?.change?.phase
    const changed = editing && memberChangeSlots.some(slot =>
      ["id", "s1", "s2"].some(key => selection[slot]?.[key] !== receipt.selection[slot]?.[key]))
    edit.hidden = !receipt || editing
    edit.disabled = Boolean(activeRequest) || phase === "changing" || phase === "cooldown"
    cancelEdit.hidden = !editing
    cancelEdit.disabled = Boolean(activeRequest)
    save.hidden = !catalog?.ready || (Boolean(receipt) && !editing)
    save.disabled = Boolean(activeRequest) || (editing ? !changed : Object.keys(selection).length !== Object.keys(slotNames).length)
    save.textContent = editing ? "儲存更換" : "儲存並領取"
  }

  function picker(slot, origin) {
    const options = node("div", "member-gear-options")
    for (const card of catalog.cards.filter(entry =>
      entry.slot === slot && (slot === "pet" || entry.frame === "sp"))) {
      const choice = button(undefined, "member-gear-choice")
      choice.append(image(card), node("span", "", card.name))
      choice.addEventListener("click", () => {
        selection[slot] = { id: card.id, s1: 0, s2: 0 }
        dialog.close()
        render()
        grid.querySelector(`[data-gear-slot="${slot}"] .member-gear-card`).focus()
      })
      options.append(choice)
    }
    openDialog(`選擇${slotNames[slot]}`, options, origin, true)
  }

  function skillSelect(card, item, key, index) {
    const options = Object.entries(catalog.skills[card.type][index])
    const caption = `特殊技能 ${index + 1}`
    const field = node("div", "member-gear-skill")
    const label = node("span", "", caption)
    const display = node("span", "member-gear-skill-value")
    const current = catalog.receipt?.selection[card.slot]
    const existing = current?.id === card.id ? current[key] : 0
    const keepExisting = existing && !Object.hasOwn(catalog.skills[card.type][index], existing)
      ? [[String(existing), `目前技能（編號 ${existing}）`]] : []
    const choices = [["0", "未設定"], ...keepExisting, ...options]
    const update = () => {
      const [id, title] = choices.find(([id]) => Number(id) === item[key]) ?? choices[0]
      display.replaceChildren()
      appendSkillText(display, title, Number(id), card.type)
    }
    update()
    field.append(label)
    if (options.length === 0 || (catalog.receipt && !editing)) {
      field.append(display)
      return field
    }

    const dropdown = node("details", "member-gear-skill-dropdown")
    const trigger = node("summary")
    label.id = `member-gear-${card.slot}-s${index + 1}-label`
    display.id = `member-gear-${card.slot}-s${index + 1}-value`
    trigger.append(display)
    trigger.setAttribute("aria-labelledby", `${label.id} ${display.id}`)
    const menu = node("div", "member-gear-skill-menu")
    menu.setAttribute("role", "group")
    menu.setAttribute("aria-label", caption)
    const buttons = choices.map(([id, title]) => {
      const option = button(undefined, "member-gear-skill-option")
      option.dataset.skillId = id
      option.setAttribute("aria-pressed", String(Number(id) === item[key]))
      appendSkillText(option, title, Number(id), card.type)
      option.addEventListener("click", () => {
        item[key] = Number(id)
        for (const other of buttons) other.setAttribute("aria-pressed", String(other === option))
        update()
        refreshSave()
        dropdown.open = false
        trigger.focus()
      })
      return option
    })
    menu.append(...buttons)
    dropdown.append(trigger, menu)
    dropdown.addEventListener("toggle", () => {
      if (!dropdown.open) return
      for (const other of grid.querySelectorAll(".member-gear-skill-dropdown[open]")) {
        if (other !== dropdown) other.open = false
      }
    })
    dropdown.addEventListener("keydown", event => {
      if (event.key === "Escape" && dropdown.open) {
        event.preventDefault()
        dropdown.open = false
        trigger.focus()
        return
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
      event.preventDefault()
      dropdown.open = true
      const index = buttons.indexOf(event.target)
      const shift = event.key === "ArrowUp" ? -1 : 1
      const destination = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
        : index === -1 ? buttons.findIndex(option => option.dataset.skillId === String(item[key]))
        : Math.max(0, Math.min(index + shift, buttons.length - 1))
      buttons[Math.max(0, destination)].focus()
    })
    field.append(dropdown)
    return field
  }

  function render() {
    const cards = Object.entries(slotNames).map(([slot, title]) => {
      const item = selection[slot]
      const card = cardById.get(item?.id)
      const cell = node("article", "member-gear-slot")
      cell.dataset.gearSlot = slot
      const heading = node("h3", "", title)
      const pick = button(undefined, "member-gear-card")
      pick.append(image(card))
      pick.setAttribute("aria-label", card ? `更換${title} ${card.name}` : `選擇${title}`)
      pick.setAttribute("aria-haspopup", "dialog")
      pick.disabled = Boolean(catalog.receipt) && !editing
      pick.addEventListener("click", () => picker(slot, pick))
      cell.append(heading, pick)
      if (!card) return cell

      cell.append(node("p", "member-gear-name", card.name))
      if (slot === "pet") {
        const description = node("p", "member-gear-pet")
        appendResourceText(description, card.description ?? "")
        cell.append(description)
      } else {
        const abilities = node("dl", "member-gear-stats")
        for (const [key, amount] of Object.entries(card.stats)) {
          if (!stats[key] || !Number.isFinite(amount) || amount === 0) continue
          const row = node("div")
          const name = node("dt")
          appendResourceText(name, stats[key][amount < 0 ? 1 : 0])
          row.append(name, node("dd", "", `${Math.abs(amount)}%`))
          abilities.append(row)
        }
        cell.append(abilities, skillSelect(card, item, "s1", 0), skillSelect(card, item, "s2", 1))
      }
      return cell
    })
    grid.replaceChildren(...cards)
    refreshSave()
  }

  function setReceipt(receipt, message) {
    catalog.receipt = receipt
    selection = structuredClone(receipt.selection)
    editing = false
    status.textContent = message
    render()
  }

  async function submit() {
    dialog.close()
    const pending = new AbortController()
    activeRequest = pending
    refreshSave()
    const change = editing
    status.textContent = change ? "正在確認下線並更換裝備…" : "正在確認領取…"
    try {
      const input = change ? {
        selection: Object.fromEntries(memberChangeSlots.map(slot => [slot, selection[slot]])),
        revision: catalog.change.revision
      } : { selection }
      const result = await request(change ? "member-equipment-change" : "member-equipment-claim", input, pending.signal)
      if (pending.signal.aborted) return
      if (change) {
        const seconds = result.wait_seconds
        const message = seconds > 0 ? `裝備已更新。請離線等待約 ${seconds} 秒後再進入遊戲。` : "裝備已更新，可以進入遊戲。"
        catalog.change = { ...catalog.change, phase: seconds > 0 ? "cooldown" : "ready", seconds }
        setReceipt(result.receipt, message)
        openDialog("更換完成", node("p", "", message), edit)
        refreshAfter(seconds)
      } else {
        setReceipt(result.receipt, "裝備已放入遊戲背包。若遊戲已開啟，請重新進入頻道。")
      }
    } catch (error) {
      if (!pending.signal.aborted) status.textContent = error.message
    } finally {
      if (activeRequest === pending) {
        activeRequest = undefined
        refreshSave()
      }
    }
  }

  save.addEventListener("click", () => {
    const confirmation = node("div", "member-gear-confirm")
    const summary = node("ul")
    for (const [slot, title] of Object.entries(slotNames)) {
      if (editing && !memberChangeSlots.includes(slot)) continue
      const item = selection[slot]
      const card = cardById.get(item.id)
      const [one, two] = catalog.skills[card.type]
      const skills = [one[item.s1], two[item.s2]].filter(Boolean)
      const entry = node("li", "", `${title}　${card.name}`)
      for (const skill of skills) {
        entry.append(" · ")
        appendResourceText(entry, skill)
      }
      summary.append(entry)
    }
    const accept = button(editing ? "確定儲存" : "確定領取", "member-gear-button member-gear-primary")
    accept.addEventListener("click", submit, { once: true })
    const message = editing
      ? `更換裝備需要離線。如果儲存時角色仍在線，系統會強制角色下線。更改後請離線等待約 ${catalog.change.rejoin_seconds} 秒後再進入遊戲。`
      : "每個帳號只能免費領取一套 SP 裝備與一張寵物卡。領取的卡片無法轉讓。請確認卡片和技能後再放入遊戲背包。"
    confirmation.append(node("p", "", message), summary, accept)
    openDialog(editing ? "確認更換會員 SP 裝備" : "確認領取裝備", confirmation, save)
  })

  function refreshAfter(seconds) {
    clearTimeout(refreshTimer)
    if (seconds > 0) refreshTimer = setTimeout(() => void loadCatalog(true), seconds * 1000 + 100)
  }

  edit.addEventListener("click", async () => {
    if (!await loadCatalog(true) || root.hidden || !catalog?.receipt || catalog.change?.phase !== "ready") return
    editing = true
    status.textContent = "可更換魔法、武器、防具與寵物卡的種類及技能。"
    render()
    grid.querySelector(".member-gear-card:not(:disabled)")?.focus()
  })
  cancelEdit.addEventListener("click", () => {
    setReceipt(catalog.receipt, "已領取會員裝備。")
    edit.focus()
  })

  async function loadCatalog(refresh = false) {
    if (activeRequest || editing || (catalog && !refresh) || root.hidden || view.hidden) return
    const pending = new AbortController()
    activeRequest = pending
    status.textContent = "正在讀取裝備圖鑑…"
    refreshSave()
    try {
      const data = await request("member-equipment-catalog", {}, pending.signal)
      if (pending.signal.aborted) return
      catalog = data
      cardById = new Map(data.cards.map(card => [card.id, card]))
      if (data.receipt) {
        const phase = data.change?.phase
        const seconds = data.change?.seconds ?? 0
        const message = phase === "changing" ? "正在確認下線並更換裝備…"
          : phase === "cooldown" ? `還需離線等待約 ${seconds} 秒。`
          : phase === "ready" ? "已領取會員裝備。" : "目前無法更換會員 SP 裝備。"
        setReceipt(data.receipt, message)
        refreshAfter(seconds)
      } else {
        status.textContent = data.ready ? "每個帳號可免費領取一套 SP 裝備與一張寵物卡。領取的卡片無法轉讓。" : "目前可預覽裝備，領取功能尚未開放。"
        render()
      }
      return true
    } catch (error) {
      if (!pending.signal.aborted) status.textContent = error.message
    } finally {
      if (activeRequest === pending) {
        activeRequest = undefined
        refreshSave()
      }
    }
  }

  function session(signedIn) {
    root.hidden = !signedIn
    if (signedIn) {
      void loadCatalog()
      return
    }
    activeRequest?.abort()
    activeRequest = undefined
    clearTimeout(refreshTimer)
    editing = false
    if (dialog.open) dialog.close()
    catalog = undefined
    cardById.clear()
    selection = {}
    grid.replaceChildren()
    refreshSave()
  }

  document.addEventListener("spe-member-session", event => session(event.detail.signedIn))
  window.addEventListener("hashchange", () => {
    queueMicrotask(() => {
      if (view.hidden && dialog.open) {
        focusAfterDialog = null
        dialog.close()
      }
      void loadCatalog(catalog?.change?.phase === "changing" || catalog?.change?.phase === "cooldown")
    })
  })
  session(root.dataset.signedIn === "true")
}

if (panel) memberEquipment(panel)
