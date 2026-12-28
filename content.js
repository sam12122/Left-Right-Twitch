const STORAGE_KEY = 'chatOnLeft';
const BUTTON_ID = 'lrt-toggle';

let chatOnLeft = false;

const updateButton = () => {
  const btn = document.getElementById(BUTTON_ID);
  if (!btn) return;
  const label = chatOnLeft ? '將聊天室移到右側' : '將聊天室移到左側';
  // \uFE0E：避免箭頭被顯示成彩色 emoji
  btn.textContent = chatOnLeft ? '◀\uFE0E' : '▶\uFE0E';
  btn.title = label;
  btn.setAttribute('aria-label', label);
};

const applyPosition = (left) => {
  chatOnLeft = left;
  document.documentElement.dataset.lrtChat = left ? 'left' : 'right';
  updateButton();
  // 讓播放器重新計算寬度
  window.dispatchEvent(new Event('resize'));
};

const injectButton = () => {
  if (document.getElementById(BUTTON_ID)) return;
  const header = document.querySelector('[data-target="channel-header-right"]');
  if (!header) return;

  const btn = document.createElement('button');
  btn.id = BUTTON_ID;
  btn.type = 'button';
  btn.style.cssText = `
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 48px;
    height: 3.2rem;
    margin-right: 8px;
    border: none;
    border-radius: 9999px;
    background-color: #2f2f35;
    color: white;
    font-weight: bold;
    cursor: pointer;
  `;
  btn.addEventListener('click', () => {
    applyPosition(!chatOnLeft);
    chrome.storage.local.set({ [STORAGE_KEY]: chatOnLeft });
  });

  header.prepend(btn);
  updateButton();
};

// 還原上次的位置
chrome.storage.local.get(STORAGE_KEY, (res) => applyPosition(Boolean(res[STORAGE_KEY])));

// 工具列圖示或其他分頁切換時同步
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes[STORAGE_KEY]) return;
  const left = Boolean(changes[STORAGE_KEY].newValue);
  if (left !== chatOnLeft) applyPosition(left);
});

// Twitch 換頁會重建標題列，按鈕不見時補回去
new MutationObserver(injectButton).observe(document.body, { childList: true, subtree: true });
injectButton();
