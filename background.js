// 點工具列圖示時，切換目前分頁那個頻道的聊天室位置
chrome.action.onClicked.addListener((tab) => {
  // 不是 Twitch 的分頁沒有接收端，忽略錯誤
  chrome.tabs.sendMessage(tab.id, 'toggle').catch(() => {});
});
