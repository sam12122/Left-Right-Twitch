const KEY_PREFIX = 'left:';
const BUTTON_ID = 'lrt-toggle';

// 網址第一段不是頻道名稱的頁面
const NON_CHANNEL = new Set([
  '', 'directory', 'settings', 'subscriptions', 'inventory', 'drops', 'wallet',
  'search', 'downloads', 'jobs', 'turbo', 'prime', 'p', 'friends', 'following',
]);

const leftChannels = new Set(); // 聊天室放左側的頻道
let channel = null;
let chatOnLeft = false;

// /名稱、/名稱/video/123、/moderator/名稱 都算同一個頻道；/videos/123 共用 "videos"
const getChannel = () => {
  const [first = '', second = ''] = location.pathname.toLowerCase().split('/').filter(Boolean);
  const name = ['moderator', 'popout', 'u'].includes(first) ? second : first;
  return NON_CHANNEL.has(name) ? null : name;
};

const updateButton = () => {
  const btn = document.getElementById(BUTTON_ID);
  if (!btn) return;
  const label = chatOnLeft ? '將聊天室移到右側' : '將聊天室移到左側';
  // \uFE0E：避免箭頭被顯示成彩色 emoji
  btn.textContent = chatOnLeft ? '◀\uFE0E' : '▶\uFE0E';
  btn.title = label;
  btn.setAttribute('aria-label', label);
};

const applyPosition = () => {
  const left = leftChannels.has(channel);
  if (left === chatOnLeft) return;
  chatOnLeft = left;
  document.documentElement.dataset.lrtChat = left ? 'left' : 'right';
  updateButton();
  // 讓播放器重新計算寬度
  window.dispatchEvent(new Event('resize'));
};

// 只改目前頻道的位置，並只儲存這個頻道
const toggle = () => {
  if (!channel) return;
  const key = KEY_PREFIX + channel;
  if (leftChannels.delete(channel)) {
    chrome.storage.local.remove(key);
  } else {
    leftChannels.add(channel);
    chrome.storage.local.set({ [key]: true });
  }
  applyPosition();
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
  btn.addEventListener('click', toggle);

  header.prepend(btn);
  updateButton();
};

// Twitch 換頻道不會重新載入頁面，所以網址變了就套用該頻道的位置；
// 標題列也可能被重建，按鈕不見時補回去
const refresh = () => {
  channel = getChannel();
  applyPosition();
  injectButton();
};

// 其他分頁改了同一個頻道時同步
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  for (const [key, { newValue }] of Object.entries(changes)) {
    if (!key.startsWith(KEY_PREFIX)) continue;
    const name = key.slice(KEY_PREFIX.length);
    if (newValue) leftChannels.add(name);
    else leftChannels.delete(name);
  }
  applyPosition();
});

// 點工具列圖示
chrome.runtime.onMessage.addListener((msg) => {
  if (msg === 'toggle') toggle();
});

chrome.storage.local.get(null, (items) => {
  for (const key of Object.keys(items)) {
    if (key.startsWith(KEY_PREFIX)) leftChannels.add(key.slice(KEY_PREFIX.length));
  }
  refresh();
  new MutationObserver(refresh).observe(document.body, { childList: true, subtree: true });
});
