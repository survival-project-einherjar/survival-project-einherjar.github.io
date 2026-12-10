(() => {
  if (typeof window.speFetch === "function") return
  const defaultTimeoutMs = 12000

  window.speFetch = async (resource, options = {}, timeoutMs = defaultTimeoutMs) => {
    const controller = new AbortController()
    const externalSignal = options.signal
    const abortFromCaller = () => controller.abort()
    if (externalSignal) {
      if (externalSignal.aborted) controller.abort()
      else externalSignal.addEventListener("abort", abortFromCaller, { once: true })
    }
    const timer = window.setTimeout(() => controller.abort(), timeoutMs)
    try {
      return await window.fetch(resource, { ...options, signal: controller.signal })
    } finally {
      window.clearTimeout(timer)
      externalSignal?.removeEventListener("abort", abortFromCaller)
    }
  }
})()
