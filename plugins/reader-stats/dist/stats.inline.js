;(() => {
  if (location.hostname !== "khoixdd.github.io" || !location.pathname.startsWith("/digital-brain/"))
    return

  const prefix = "digital-brain:stats:"
  const ttl = 30 * 60 * 1000
  const locked = (key, work) =>
    navigator.locks ? navigator.locks.request(prefix + key, work) : work()

  async function counter(key, increment) {
    const response = await fetch(
      "https://abacus.jasoncameron.dev/" +
        (increment ? "hit" : "get") +
        "/khoixdd-digital-brain/" +
        key,
      {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      },
    )
    const data = await response.json()
    if (!increment && response.status === 404 && data.error === "Key not found") return 0
    if (!response.ok || !Number.isSafeInteger(data.value) || data.value < 0)
      throw Error("Counter unavailable")
    return data.value
  }

  // Refresh the inactivity window across tabs. A failed write never marks a visit as counted.
  function view(key, display) {
    return locked(key, async () => {
      const last = Number(localStorage.getItem(prefix + key))
      const now = Date.now()
      const fresh = !last || now < last || now - last >= ttl
      const value = fresh || display ? await counter(key, fresh) : null
      localStorage.setItem(prefix + key, String(now))
      return value
    })
  }

  function mount(root) {
    const vi = document.documentElement.dataset.langMode === "vi"
    const home = root.dataset.kind === "home"
    const key = root.dataset.key
    const privateMode = navigator.globalPrivacyControl || navigator.doNotTrack === "1"
    const format = new Intl.NumberFormat(vi ? "vi-VN" : "en-US")
    const label = home ? (vi ? "Lượt ghé thăm" : "Site visits") : vi ? "Lượt xem" : "Views"
    const read = (id, display) =>
      privateMode ? (display ? counter(id, false) : null) : view(id, display)
    const visits = Promise.resolve(read("visits", home)).catch(() => null)
    if (!home && !key) return

    const count = document.createElement("span")
    count.textContent = label + " · …"
    root.replaceChildren(count)
    root.hidden = false
    const total = home ? visits : read("views-" + key, true)
    total
      .catch(() => null)
      .then((n) => {
        count.textContent = label + " · " + (n === null ? "—" : format.format(n))
      })

    if (key) {
      const id = "helpful-" + key
      const button = document.createElement("button")
      button.type = "button"
      button.disabled = true
      button.setAttribute("aria-live", "polite")
      button.textContent = vi ? "♡ Hữu ích" : "♡ Helpful"
      root.append(button)
      function show(n, sent) {
        button.disabled = sent
        button.toggleAttribute("data-sent", sent)
        const text = sent
          ? vi
            ? "♥ Đã thấy hữu ích"
            : "♥ Marked helpful"
          : vi
            ? "♡ Hữu ích"
            : "♡ Helpful"
        button.textContent = text + " · " + format.format(n)
      }
      counter(id, false)
        .then((n) => show(n, !!localStorage.getItem(prefix + id)))
        .catch(() => {
          button.textContent = vi ? "Hữu ích · Tạm không khả dụng" : "Helpful · Unavailable"
        })
      button.onclick = async () => {
        button.disabled = true
        try {
          await locked(id, async () => {
            const sent = !!localStorage.getItem(prefix + id)
            const value = await counter(id, !sent)
            localStorage.setItem(prefix + id, "1")
            show(value, true)
          })
        } catch {
          button.textContent = vi ? "Chưa xác nhận · Thử lại" : "Unconfirmed · Retry"
          button.disabled = false
        }
      }
    }

    const info = document.createElement("details")
    const summary = document.createElement("summary")
    summary.textContent = vi ? "Cách tính lượt" : "How counts work"
    info.append(
      summary,
      vi
        ? "Lượt ghé tính cho toàn trang, lượt xem tính theo bài và gộp EN/VI. Sau 30 phút không mở lại, lần mở tiếp theo được tính mới. Mỗi trình duyệt có thể đánh dấu hữu ích một lần mỗi bài. Số liệu tham khảo từ Abacus. Dịch vụ thấy IP và mã bộ đếm. Trình duyệt lưu thời điểm và lựa chọn trên máy."
        : "Visits cover the site. Views combine both languages of each article. A new count starts after 30 minutes without opening the site or that article, respectively. One helpful vote per browser per article. Approximate totals from Abacus, which receives your IP and counter key. Timestamps and votes are stored locally.",
    )
    root.append(info)
  }

  document.addEventListener("nav", () => {
    const root = document.querySelector(".reader-stats")
    if (!root) return
    const start = () => {
      if (document.hidden || !root.isConnected) return
      document.removeEventListener("visibilitychange", start)
      mount(root)
    }
    if (document.hidden) {
      document.addEventListener("visibilitychange", start)
      window.addCleanup?.(() => document.removeEventListener("visibilitychange", start))
    } else start()
  })
})()
