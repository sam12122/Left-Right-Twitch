// 點工具列圖示時切換；content.js 會監聽 storage 變動並套用
chrome.action.onClicked.addListener(async () => {
  const { chatOnLeft } = await chrome.storage.local.get('chatOnLeft');
  await chrome.storage.local.set({ chatOnLeft: !chatOnLeft });
});
