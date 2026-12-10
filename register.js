"use strict"

const registerFetch = (...args) => window.speFetch ? window.speFetch(...args) : window.fetch(...args)

const form = document.querySelector("#register-form")
const password = document.querySelector("#password")
const confirmation = document.querySelector("#confirmation")
const visibility = document.querySelector("#show-password")
const submit = document.querySelector("#submit")
const feedback = document.querySelector("#feedback")
const registrationUrl = window.speLocalPortal ? "./register" : "";
if (registrationUrl) {
  form.hidden = false
  document.querySelector("#public-registration").hidden = true
  const status = document.querySelector("#service-status")
  status.parentElement.classList.add("is-online")
  status.textContent = "開放帳號註冊"
}

visibility.addEventListener("click", () => {
  const show = password.type === "password"
  password.type = show ? "text" : "password"
  confirmation.type = password.type
  visibility.textContent = show ? "隱藏" : "顯示"
  visibility.setAttribute("aria-pressed", String(show))
})

function checkConfirmation() {
  confirmation.setCustomValidity(confirmation.value && confirmation.value !== password.value ? "兩次密碼不一致。" : "")
}

form.addEventListener("input", checkConfirmation)

function announce(message, state) {
  feedback.textContent = message
  feedback.dataset.state = state
}

form.addEventListener("submit", async (event) => {
  event.preventDefault()
  checkConfirmation()
  if (!form.reportValidity()) return

  if (!registrationUrl) {
    announce("欄位檢查通過。註冊服務尚未開放，資料未送出。", "info")
    password.value = ""
    confirmation.value = ""
    checkConfirmation()
    return
  }

  submit.disabled = true
  form.setAttribute("aria-busy", "true")
  announce("正在建立帳號…", "info")
  try {
    const response = await registerFetch(registrationUrl, {
      method: "POST",
      body: new URLSearchParams(new FormData(form)),
      credentials: "same-origin",
      redirect: "error",
    }, 10000)
    const result = (await response.text()).trim()
    if (response.ok && result === "registered") {
      form.reset()
      announce("帳號已建立，可以開啟 Launcher 登入。", "success")
    } else if (response.status === 409 || (response.ok && result === "1")) {
      announce("這組帳號已有人使用，請換一個帳號。", "error")
    } else if (response.status === 429) {
      announce("註冊請求過於頻繁，請稍後再試。", "error")
    } else {
      announce("暫時無法建立帳號，請稍後再試。", "error")
    }
  } catch {
    announce("無法連線到註冊服務，請稍後再試。", "error")
  } finally {
    submit.disabled = !registrationUrl
    form.removeAttribute("aria-busy")
  }
})

submit.disabled = !registrationUrl
