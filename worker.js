const command = "move-to-end"

chrome.runtime.onInstalled.addListener(() => {
  try {
    chrome.contextMenus.create({
      id: command,
      title: "Move tab to the end",
      contexts: ["tab"]
    })
  } catch {
    // Older builds can still use the toolbar button.
  }
})

async function moveToEnd(tab) {
  if (!Number.isInteger(tab?.id) || tab.id < 0) return
  const id = tab.id
  let unpinned = false
  try {
    if (tab.pinned) {
      await chrome.tabs.update(id, { pinned: false })
      unpinned = true
    }
    await chrome.tabs.move(id, { index: -1 })
    await chrome.action.setBadgeText({ tabId: id, text: "" })
  } catch {
    if (unpinned) await chrome.tabs.update(id, { pinned: true }).catch(() => {})
    await chrome.action.setBadgeText({ tabId: id, text: "!" }).catch(() => {})
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === command) return moveToEnd(tab)
})
chrome.action.onClicked.addListener(moveToEnd)

