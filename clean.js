// RedGifs Clean View
// Press H to toggle, or use the extension popup

const CLEAN_CSS = `
/* Close button */
.closeBtn, .closeButton, .close-button { display: none !important; }

/* Navigation arrows */
.fullScreenNav, .fullScreenNavWrap, .fullScreenNavContainer,
.fullScreenNavContent, .FullscreenNav, .navButtons,
.nextButton, .prevButton { display: none !important; }

/* Right sidebar icons (LikeButton kept invisible but in DOM for state) */
.sideBar, .sideBarItem, .GifPreview-SideBarWrap,
.ViewButton, .ViewButton-Icon, .ViewButton-Label,
.MoreButton, .SoundButton,
.FSButton, .PinButton { display: none !important; }
.LikeButton { opacity: 0 !important; }

/* Left side info, tags, user */
.GifPreview-MetaInfo, .GifPreview-InfoAndSidebar,
.metaInfo, .userInfo, .userInfoWrap, .userName,
.userAvatar, .avatarDefault, .description,
.descriptionText, .textWrapper, .gifNiches,
.nichesText, .nichesThumbs, .nicheThumb,
.RepostInfo, .RepostInfo-Icon, .connect,
.follow, .boostedBtn, .isBoosted { display: none !important; }

/* Progress bar */
.Player-ProgressBar, .seek-slider, .inner-seek-block,
.track, .handler, .countdown { display: none !important; }

/* Play button overlay — hide visually but keep clickable for tap detection */
.playButton { display: none !important; }
.Player-OverLayer { opacity: 0 !important; }

/* Scroll/swipe indicators */
.scrollMore, .swipeIcon { display: none !important; }

/* Header/nav */
.topNav, .topNavV2, .topNav-wrap, .mainHeaderV2,
.SearchPageHeader { display: none !important; }

/* Footer */
.ApplicationFooter, .ApplicationFooter-Container { display: none !important; }

/* Info bars */
.InformationBar, .InformationBar-Wrap,
.AvSignupInfoBar { display: none !important; }

/* Niche explorer */
.nicheExplorer, .nicheExplorerList,
.exploreNichesBtn { display: none !important; }

/* Ads */
.AdCreator, .AdCreators, .OnlyFansCreatorsSidebar,
.OnlyFansCreatorsSidebarLoader, .liveAdButton,
.adSearchLink, .injection { display: none !important; }

/* Feed controls */
.FeedControlsContainer, .FeedControlsGroup { display: none !important; }

/* Back button */
.backButton, .BackButton { display: none !important; }
`;

let styleEl = null;

function setCleanMode(enabled) {
  if (enabled) {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'rgc-clean-style';
      styleEl.textContent = CLEAN_CSS;
    }
    (document.head || document.documentElement).appendChild(styleEl);
  } else {
    if (styleEl && styleEl.parentNode) {
      styleEl.parentNode.removeChild(styleEl);
    }
  }
  chrome.storage.local.set({ cleanMode: enabled });
}

// Fullscreen — from popup (no user gesture), show a minimal prompt
let fsFromKey = false;

function setFullscreenFromPopup(enabled) {
  if (enabled && !document.fullscreenElement) {
    const btn = document.createElement('div');
    btn.id = 'rgc-fs-prompt';
    btn.textContent = 'Click anywhere for Fullscreen';
    btn.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:999999;' +
      'background:rgba(0,0,0,0.7);color:#fff;display:flex;align-items:center;justify-content:center;' +
      'font-size:22px;font-family:sans-serif;cursor:pointer;';
    btn.addEventListener('click', () => {
      document.documentElement.requestFullscreen().catch(() => {});
      btn.remove();
    });
    document.body.appendChild(btn);
    setTimeout(() => btn.remove(), 3000);
  } else if (!enabled && document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

// Sync fullscreen state when user exits via Escape
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) {
    chrome.storage.local.set({ fullscreen: false });
  }
});

// Load saved state
chrome.storage.local.get(['cleanMode', 'fullscreen'], (data) => {
  const isClean = data.cleanMode !== false; // default true
  setCleanMode(isClean);
});

// Listen for storage changes (from popup toggle)
chrome.storage.onChanged.addListener((changes) => {
  if (changes.cleanMode) {
    setCleanMode(changes.cleanMode.newValue);
  }
  if (changes.fullscreen) {
    if (fsFromKey) {
      fsFromKey = false;
    } else {
      setFullscreenFromPopup(changes.fullscreen.newValue);
    }
  }
});

// H = clean mode, F = fullscreen
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
  if (e.key === 'h' || e.key === 'H') {
    const isCurrentlyClean = !!document.getElementById('rgc-clean-style');
    setCleanMode(!isCurrentlyClean);
  }
  if (e.key === 'f' || e.key === 'F') {
    const isFS = !!document.fullscreenElement;
    fsFromKey = true;
    if (isFS) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    chrome.storage.local.set({ fullscreen: !isFS });
  }
});

// No custom click handler needed — RedGifs natively supports:
// Single tap = pause/play, Double tap = like
// via its internal Fe tap-detection component on .Player-OverLayer
// We keep .Player-OverLayer in the DOM (opacity:0) so taps still work.
