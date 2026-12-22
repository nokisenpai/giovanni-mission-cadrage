function browserStorage() {
  try { return window.localStorage } catch { return null }
}

export function createRecords(storage = browserStorage()) {
  const session = new Map()
  const key = id => 'giovanni.best.' + id

  function best(id) {
    let score = session.get(id)
    try {
      const saved = storage?.getItem(key(id))
      if (saved && /^(?:[0-9]{1,2}|100)$/.test(saved)) score = Math.max(score ?? 0, Number(saved))
    } catch {}
    return score
  }

  function submit(id, total) {
    if (total <= (best(id) ?? -1)) return
    // Keep the new record for this session even when storage is disabled or full.
    session.set(id, total)
    try { storage?.setItem(key(id), String(total)) } catch {}
  }

  return { best, submit }
}
