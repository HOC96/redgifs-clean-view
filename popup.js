const toggle = document.getElementById('toggle');
const fullscreen = document.getElementById('fullscreen');

// Load saved state
chrome.storage.local.get(['cleanMode', 'fullscreen'], (data) => {
  toggle.checked = data.cleanMode !== false;
  fullscreen.checked = !!data.fullscreen;
});

toggle.addEventListener('change', () => {
  chrome.storage.local.set({ cleanMode: toggle.checked });
});

fullscreen.addEventListener('change', () => {
  chrome.storage.local.set({ fullscreen: fullscreen.checked });
});
