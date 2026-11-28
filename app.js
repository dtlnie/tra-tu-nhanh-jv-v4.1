/**
 * ============================================================================
 * JRAIFAST - TỪ ĐIỂN, DỊCH THUẬT & CỘNG ĐỒNG THẢO LUẬN VIỆT - JRAI
 * File: app.js
 * Senior Full-Stack Architecture - High Performance, Mobile-First
 * ============================================================================
 */

import {
  CUSTOM_BADGE_CATALOG,
  PRESET_BADGE_TEMPLATES,
  NAME_FONTS,
  NAME_COLORS,
  DISCORD_GRADIENT_PRESETS,
  DEFAULT_GRADIENT_FROM,
  DEFAULT_GRADIENT_TO,
  getBadgeEmblemSvg,
  getBadgeVisualHtml,
  renderBadgeSymbolHtml,
  renderUserAvatarHtml,
  getStyledNameClasses,
  getStyledNameAttrs,
  applyStyledNameToElement,
  compressImageFileToDataUrl,
  sanitizeDataImageUrl,
  sanitizeHexColor,
  sanitizeBadgeColor,
  sanitizeNameFont,
  sanitizeNameColor,
  getUserBadges,
  formatGoogleAuthError,
  signInWithGoogle,
  registerWithUsername,
  signInWithUsername,
  linkGoogleToCurrentUser,
  getMyPrivateInfo,
  updateMyPrivateContactInCloud,
  updateOwnProfileInCloud,
  signOutFirebase,
  subscribeAuth,
  checkIsFirebaseAdmin,
  ensureUserProfile,
  fetchUsersFromCloud,
  subscribeUsers,
  subscribeCustomBadges,
  subscribeFollows,
  subscribeCustomWords,
  subscribeThreads,
  subscribeSystemBadges,
  contributeWordToCloud,
  createThreadInCloud,
  toggleLikeInCloud,
  addReplyInCloud,
  updateReplyInCloud,
  updateThreadInCloud,
  deleteReplyInCloud,
  togglePinThreadInCloud,
  deleteThreadInCloud,
  toggleFollowInCloud,
  adminUpdateUserInCloud,
  adminBulkUpdateUsersInCloud,
  adminResetMonthlyPointsInCloud,
  adminDeleteUserInCloud,
  deleteWordInCloud,
  migrateLegacyDataToCloud,
  sanitizeId,
  subscribeFavorites,
  toggleFavoriteInCloud,
  recordQuizAttemptInCloud,
  tryAutoMigrateLegacyOnAdminLogin,
  validateUsernameForRegister,
  validateDisplayName,
  validateStrongPassword,
  validateVietnamPhone,
  verifyEmailAddressExists,
  validateWordContribution,
  hasUnlockedProfileEffects,
  canCustomizeMilestoneBadge,
  PROFILE_STYLE_REQUIRED_BADGES,
  SYSTEM_DEFAULT_BADGES
} from './src/firebase-client.ts';

(() => {
  'use strict';

  // Lọc sạch các ký tự đặc biệt khỏi chuỗi
  const FORBIDDEN_CHARS_REGEX = /[\[\]_\^\*\\\|]/g;
  function cleanString(str) {
    if (!str || typeof str !== 'string') return '';
    return str.replace(FORBIDDEN_CHARS_REGEX, '').trim();
  }

  // Tiện ích Debounce chống giật lag khi gõ nhanh trên điện thoại
  function debounce(func, wait = 180) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Tiện ích Throttle chống spam click nút (phát âm, like, gửi bài)
  function throttle(func, limit = 350) {
    let inThrottle = false;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Format thời gian hiển thị thân thiện (Threads style)
  function formatRelativeTime(timestamp) {
    if (!timestamp) return 'Vừa xong';
    const now = Date.now();
    const diff = Math.floor((now - Number(timestamp)) / 1000);
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;
    const d = new Date(timestamp);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }

  // Lấy chu kỳ tháng hiện tại dạng YYYY-MM
  function getCurrentMonthKey() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${d.getFullYear()}-${month}`;
  }

  function getCurrentMonthDisplay() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${month}/${d.getFullYear()}`;
  }



  // Helper tạo SVG Vương miện Admin tự vẽ (không dùng emoji)
  function getCrownSvg(size = 16) {
    return `
      <svg class="crown-icon-svg" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">
        <path d="M5 23L3.5 10.5L10.5 15L16 6L21.5 15L28.5 10.5L27 23H5Z" fill="#facc15" stroke="#b45309" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="6" y="24.5" width="20" height="2.8" rx="1.4" fill="#d97706"/>
        <circle cx="16" cy="17" r="1.8" fill="#dc2626"/>
      </svg>
    `;
  }

  // Helper tạo SVG Ghim bài viết
  function getPinSvg(size = 13) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <line x1="12" y1="17" x2="12" y2="22"/>
        <path d="M5 17h14v-2l-2-2V5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v8l-2 2v2z"/>
      </svg>
    `;
  }

  // Helper tạo SVG Thùng rác xóa bài
  function getTrashSvg(size = 14) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      </svg>
    `;
  }

  // Helper tạo SVG Bút chỉnh sửa
  function getPencilSvg(size = 13) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    `;
  }

  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  const state = {
    baseDictionary: [],
    customWords: [],
    dictionary: [],
    direction: 'vi-jrai', // 'vi-jrai' hoặc 'jrai-vi'
    currentMatchedWord: null,
    theme: localStorage.getItem('app_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),

    // 2-Phase 10-word recall practice
    quiz: {
      studyWords: [],
      testItems: [],
      userAnswers: {}
    },

    // Authentication & Users (Firebase Cloud)
    currentUser: null,
    authEmail: '',
    hasGoogleProvider: false,
    privateInfo: { email: '', phone: '', authType: 'google' },
    users: [],
    customBadges: [],
    systemOverrides: {},
    followEdges: [],
    favoriteWordIds: [],
    favoritesUnsub: null,

    // Community / Threads
    threads: [],
    activeTagFilter: 'all',
    activeReplyingThreadId: null,
    editingReplyId: null,
    editingThreadId: null,

    // Leaderboard
    activeLbPeriod: 'month', // 'month' hoặc 'all'

    // Sub-view Learn
    activeLearnSub: 'browse', // 'browse' hoặc 'quiz'

    // Profile & Admin Edit Modals
    activeViewingUserId: null,
    activeEditingUserId: null,
    tempEditBadges: [],
    tempSuppressedAuto: [],
    selectedEmblemKey: 'star',
    mainUserBadgeImageUrl: '',
    editingMainBadgeChipIdx: null,
    badgeBaselineReadyForUid: null,
    usersLoaded: false,
    threadsLoaded: false,
    favoritesLoadedForUid: null,
    knownBadgeKeys: new Set(),
    mainSelectedUserIds: new Set(),
    custDraft: {
      name: '',
      avatarUrl: '',
      nameFont: 'default',
      nameColor: 'default',
      nameGradientFrom: DEFAULT_GRADIENT_FROM,
      nameGradientTo: DEFAULT_GRADIENT_TO,
      badgeGradientFrom: DEFAULT_GRADIENT_FROM,
      badgeGradientTo: DEFAULT_GRADIENT_TO
    }
  };

  // ==========================================================================
  // DOM ELEMENTS CACHE
  // ==========================================================================
  const el = {
    html: document.documentElement,
    statBadge: document.getElementById('dictionary-stat-badge'),
    btnTheme: document.getElementById('btn-theme-toggle'),
    btnHeaderAuth: document.getElementById('btn-header-auth'),
    headerAuthLabel: document.getElementById('header-auth-label'),
    headerCrownBadge: document.getElementById('header-crown-badge'),

    // Tab 1: Translation
    sourceLangLabel: document.getElementById('source-lang-label'),
    targetLangLabel: document.getElementById('target-lang-label'),
    btnSwapDirection: document.getElementById('btn-swap-direction'),
    searchInput: document.getElementById('search-input'),
    btnClearSearch: document.getElementById('btn-clear-search'),
    btnSpeakSource: document.getElementById('btn-speak-source'),
    typingIndicator: document.getElementById('typing-indicator'),

    resultPlaceholder: document.getElementById('result-placeholder'),
    detailedResultCard: document.getElementById('detailed-result-card'),
    resultPartOfSpeech: document.getElementById('result-part-of-speech'),
    resultTargetWord: document.getElementById('result-target-word'),
    resultSourceWord: document.getElementById('result-source-word'),
    resultExampleBox: document.getElementById('result-example-box'),
    resultExampleTarget: document.getElementById('result-example-target'),
    resultExampleSource: document.getElementById('result-example-source'),

    btnSpeakTarget: document.getElementById('btn-speak-target'),
    btnCopyTarget: document.getElementById('btn-copy-target'),
    btnFavTarget: document.getElementById('btn-fav-target'),
    btnSpeakExample: document.getElementById('btn-speak-example'),

    suggestionsBox: document.getElementById('suggestions-box'),
    suggestionsList: document.getElementById('suggestions-list'),
    suggestionsCount: document.getElementById('suggestions-count'),
    quickTagsContainer: document.getElementById('quick-tags-container'),

    // Tab 2: Community (Threads style)
    commTagFilterList: document.getElementById('comm-tag-filter-list'),
    composerAvatar: document.getElementById('composer-avatar'),
    threadsInputText: document.getElementById('threads-input-text'),
    threadsComposerTag: document.getElementById('threads-composer-tag'),
    threadsCharCount: document.getElementById('threads-char-count'),
    btnPostThread: document.getElementById('btn-post-thread'),
    threadsFeedList: document.getElementById('threads-feed-list'),

    // Tab 3: Leaderboard (Glassmorphism inspired by user image)
    lbCurrentMonthDisplay: document.getElementById('lb-current-month-display'),
    btnAdminManageScores: document.getElementById('btn-admin-manage-scores'),
    btnLbMonthly: document.getElementById('btn-lb-monthly'),
    btnLbAlltime: document.getElementById('btn-lb-alltime'),
    lbPodiumRoot: document.getElementById('lb-podium-root'),
    lbBestPlayerCard: document.getElementById('lb-best-player-card'),
    userMyRankBanner: document.getElementById('user-my-rank-banner'),
    myRankNumber: document.getElementById('my-rank-number'),
    myRankName: document.getElementById('my-rank-name'),
    myRankDetail: document.getElementById('my-rank-detail'),
    btnGotoAddWord: document.getElementById('btn-goto-add-word'),
    lbRankListItems: document.getElementById('lb-rank-list-items'),

    // Tab 4: Learn (Browse + Quiz)
    btnSubBrowse: document.getElementById('btn-sub-browse'),
    btnSubQuiz: document.getElementById('btn-sub-quiz'),
    subviewBrowse: document.getElementById('subview-browse'),
    subviewQuiz: document.getElementById('subview-quiz'),

    browseFilterInput: document.getElementById('browse-filter-input'),
    browseCategorySelect: document.getElementById('browse-category-select'),
    browseTotalCount: document.getElementById('browse-total-count'),
    browseDictionaryList: document.getElementById('browse-dictionary-list'),

    quizIntroScreen: document.getElementById('quiz-intro-screen'),
    quizStudyScreen: document.getElementById('quiz-study-screen'),
    quizTestScreen: document.getElementById('quiz-test-screen'),
    quizResultScreen: document.getElementById('quiz-result-screen'),
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    btnShuffleStudy: document.getElementById('btn-shuffle-study'),
    quizStudyList: document.getElementById('quiz-study-list'),
    btnStartRecallTest: document.getElementById('btn-start-recall-test'),
    quizFilledCounter: document.getElementById('quiz-filled-counter'),
    quizTestList: document.getElementById('quiz-test-list'),
    btnSubmitRecallTest: document.getElementById('btn-submit-recall-test'),
    quizFinalScore: document.getElementById('quiz-final-score'),
    quizFinalRating: document.getElementById('quiz-final-rating'),
    quizFinalMessage: document.getElementById('quiz-final-message'),
    quizResultBreakdown: document.getElementById('quiz-result-breakdown'),
    btnQuizRetrySame: document.getElementById('btn-quiz-retry-same'),
    btnQuizRestart: document.getElementById('btn-quiz-restart'),

    // Tab 5: Account & Admin
    accountGuestView: document.getElementById('account-guest-view'),
    accountLoggedView: document.getElementById('account-logged-view'),
    btnAuthTabGoogle: document.getElementById('btn-auth-tab-google'),
    btnAuthTabUsername: document.getElementById('btn-auth-tab-username'),
    authPanelGoogle: document.getElementById('auth-panel-google'),
    authPanelUsername: document.getElementById('auth-panel-username'),
    btnUserModeLogin: document.getElementById('btn-user-mode-login'),
    btnUserModeRegister: document.getElementById('btn-user-mode-register'),
    usernameAuthNotice: document.getElementById('username-auth-notice'),
    formUsernameLogin: document.getElementById('form-username-login'),
    loginUsername: document.getElementById('login-username'),
    loginPassword: document.getElementById('login-password'),
    formUsernameRegister: document.getElementById('form-username-register'),
    regUsername: document.getElementById('reg-username'),
    regDisplayname: document.getElementById('reg-displayname'),
    regPassword: document.getElementById('reg-password'),
    regPasswordRules: document.getElementById('reg-password-rules'),
    regConfirmPassword: document.getElementById('reg-confirm-password'),
    btnGoogleSignin: document.getElementById('btn-google-signin'),
    btnExportLocalLegacy: document.getElementById('btn-export-local-legacy'),

    // Logged profile
    profileAvatarBig: document.getElementById('profile-avatar-big'),
    profileDisplayName: document.getElementById('profile-display-name'),
    profileCrownBadge: document.getElementById('profile-crown-badge'),
    profileBadgesRow: document.getElementById('profile-badges-row'),
    profileContactInfo: document.getElementById('profile-contact-info'),
    profileJoinDate: document.getElementById('profile-join-date'),
    statPointsMonth: document.getElementById('stat-points-month'),
    statPointsAll: document.getElementById('stat-points-all'),
    statWordsAdded: document.getElementById('stat-words-added'),
    btnOpenProfileCustomize: document.getElementById('btn-open-profile-customize'),
    btnLogout: document.getElementById('btn-logout'),

    // Contact Link Card
    contactAuthBadge: document.getElementById('contact-auth-badge'),
    formLinkContact: document.getElementById('form-link-contact'),
    inputLinkEmail: document.getElementById('input-link-email'),
    inputLinkPhone: document.getElementById('input-link-phone'),
    btnSaveContactLink: document.getElementById('btn-save-contact-link'),
    btnLinkGoogleAccount: document.getElementById('btn-link-google-account'),

    // Admin Tools
    adminToolsCard: document.getElementById('admin-tools-card'),
    btnOpenUserManager: document.getElementById('btn-open-user-manager'),
    btnExportBackupJson: document.getElementById('btn-export-backup-json'),
    inputImportBackupFile: document.getElementById('input-import-backup-file'),

    // Add Word Form
    formAddWord: document.getElementById('form-add-word'),
    inputNewVi: document.getElementById('input-new-vi'),
    inputNewJrai: document.getElementById('input-new-jrai'),
    selectNewType: document.getElementById('select-new-type'),
    inputNewExVi: document.getElementById('input-new-ex-vi'),
    inputNewExJrai: document.getElementById('input-new-ex-jrai'),
    inputNewAudioJrai: document.getElementById('input-new-audio-jrai'),
    userWordsCount: document.getElementById('user-words-count'),
    userWordsList: document.getElementById('user-words-list'),
    btnClearUserWords: document.getElementById('btn-clear-user-words'),

    // Navigation
    navItems: document.querySelectorAll('.nav-item'),
    navAdminPendingDot: document.getElementById('nav-admin-pending-dot'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    toastContainer: document.getElementById('toast-container'),

    // Modals
    threadsReplyModal: document.getElementById('threads-reply-modal'),
    btnCloseReplyModal: document.getElementById('btn-close-reply-modal'),
    replyModalParentPost: document.getElementById('reply-modal-parent-post'),
    replyModalRepliesList: document.getElementById('reply-modal-replies-list'),
    formSubmitReply: document.getElementById('form-submit-reply'),
    replyInputText: document.getElementById('reply-input-text'),

    adminUserModal: document.getElementById('admin-user-modal'),
    btnCloseUserModal: document.getElementById('btn-close-user-modal'),
    btnAdminResetMonth: document.getElementById('btn-admin-reset-month'),
    mainBulkSelectAllCb: document.getElementById('main-bulk-select-all-cb'),
    mainBulkSelectedCount: document.getElementById('main-bulk-selected-count'),
    mainBulkBadgeInput: document.getElementById('main-bulk-badge-input'),
    mainBulkBadgeColor: document.getElementById('main-bulk-badge-color'),
    btnMainBulkApply: document.getElementById('btn-main-bulk-apply'),
    adminUserListContainer: document.getElementById('admin-user-list-container'),

    // User Profile Modal (Click avatar anywhere)
    userProfileModal: document.getElementById('user-profile-modal'),
    btnCloseProfileModal: document.getElementById('btn-close-profile-modal'),
    modalProfileAvatar: document.getElementById('modal-profile-avatar'),
    modalProfileName: document.getElementById('modal-profile-name'),
    modalProfileBadges: document.getElementById('modal-profile-badges'),
    modalProfileJoined: document.getElementById('modal-profile-joined'),
    modalProfileFollowers: document.getElementById('modal-profile-followers'),
    modalProfileFollowing: document.getElementById('modal-profile-following'),
    modalProfilePoints: document.getElementById('modal-profile-points'),
    modalProfileWords: document.getElementById('modal-profile-words'),
    btnToggleFollowUser: document.getElementById('btn-toggle-follow-user'),
    btnAdminEditThisUser: document.getElementById('btn-admin-edit-this-user'),
    modalProfilePostsCount: document.getElementById('modal-profile-posts-count'),
    modalProfilePostsList: document.getElementById('modal-profile-posts-list'),

    // Admin User Edit Modal (Points, Badges & Contributed Words)
    adminUserEditModal: document.getElementById('admin-user-edit-modal'),
    btnCloseEditModal: document.getElementById('btn-close-edit-modal'),
    formAdminEditUser: document.getElementById('form-admin-edit-user'),
    adminEditUserId: document.getElementById('admin-edit-user-id'),
    adminEditTargetName: document.getElementById('admin-edit-target-name'),
    adminEditMonthLabel: document.getElementById('admin-edit-month-label'),
    inputEditPointsMonth: document.getElementById('input-edit-points-month'),
    inputEditPointsAll: document.getElementById('input-edit-points-all'),
    adminEditBadgesContainer: document.getElementById('admin-edit-badges-container'),
    mainAdminCloudBadgesQuick: document.getElementById('main-admin-cloud-badges-quick'),
    mainBadgeEditorTitle: document.getElementById('main-badge-editor-title'),
    adminEmblemPicker: document.getElementById('admin-emblem-picker'),
    selectPresetBadge: document.getElementById('select-preset-badge'),
    selectBadgeColor: document.getElementById('select-badge-color'),
    mainBadgeGradRow: document.getElementById('main-badge-grad-row'),
    mainBadgeGradFrom: document.getElementById('main-badge-grad-from'),
    mainBadgeGradTo: document.getElementById('main-badge-grad-to'),
    mainEditBadgeImageFile: document.getElementById('main-edit-badge-image-file'),
    mainEditBadgeImgPreview: document.getElementById('main-edit-badge-img-preview'),
    btnClearMainBadgeImg: document.getElementById('btn-clear-main-badge-img'),
    inputCustomBadge: document.getElementById('input-custom-badge'),
    btnCancelMainBadgeEdit: document.getElementById('btn-cancel-main-badge-edit'),
    btnAddBadgeToUser: document.getElementById('btn-add-badge-to-user'),
    adminUserWordsCount: document.getElementById('admin-user-words-count'),
    adminUserContributedWords: document.getElementById('admin-user-contributed-words'),
    selectEditRole: document.getElementById('select-edit-role'),
    btnCancelUserEdit: document.getElementById('btn-cancel-user-edit'),

    // Profile Customize Modal
    profileCustomizeModal: document.getElementById('profile-customize-modal'),
    btnCloseCustModal: document.getElementById('btn-close-cust-modal'),
    formProfileCustomize: document.getElementById('form-profile-customize'),
    custPreviewAvatar: document.getElementById('cust-preview-avatar'),
    custPreviewName: document.getElementById('cust-preview-name'),
    custUnlockNotice: document.getElementById('cust-unlock-notice'),
    inputCustAvatarFile: document.getElementById('input-cust-avatar-file'),
    btnCustResetAvatar: document.getElementById('btn-cust-reset-avatar'),
    inputCustDisplayName: document.getElementById('input-cust-display-name'),
    custFontPicker: document.getElementById('cust-font-picker'),
    custColorPicker: document.getElementById('cust-color-picker'),
    custGradRow: document.getElementById('cust-grad-row'),
    custGradFrom: document.getElementById('cust-grad-from'),
    custGradTo: document.getElementById('cust-grad-to'),
    custGradPresets: document.getElementById('cust-grad-presets'),
    custMilestoneBadgeBox: document.getElementById('cust-milestone-badge-box'),
    custMilestoneBadgePreview: document.getElementById('cust-milestone-badge-preview'),
    custBadgeGradFrom: document.getElementById('cust-badge-grad-from'),
    custBadgeGradTo: document.getElementById('cust-badge-grad-to'),
    btnResetMilestoneColors: document.getElementById('btn-reset-milestone-colors'),
    btnCancelCust: document.getElementById('btn-cancel-cust')
  };

  // ==========================================================================
  // TOAST NOTIFICATIONS (Subtle & Clean)
  // ==========================================================================
  function showToast(message, isError = false) {
    if (!el.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'toast-error' : ''}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 2800);
  }

  function formatActionError(err, fallback) {
    if (!(err instanceof Error)) return fallback;
    const msg = String(err.message || '').trim();
    if (!msg || msg.startsWith('{')) return fallback;
    return msg;
  }

  // ==========================================================================
  // THEME MANAGEMENT
  // ==========================================================================
  function applyTheme(theme) {
    state.theme = theme;
    el.html.setAttribute('data-theme', theme);
    localStorage.setItem('app_theme', theme);
  }

  function initTheme() {
    applyTheme(state.theme);
    let themeAnimTimer = null;
    el.btnTheme?.addEventListener('click', () => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      if (el.btnTheme) {
        el.btnTheme.classList.remove('is-switching');
        void el.btnTheme.offsetWidth;
        el.btnTheme.classList.add('is-switching');
        if (themeAnimTimer) clearTimeout(themeAnimTimer);
        themeAnimTimer = setTimeout(() => el.btnTheme?.classList.remove('is-switching'), 560);
      }
      applyTheme(nextTheme);
    });
  }

  // ==========================================================================
  // AUTHENTICATION & FIREBASE REALTIME SYNC
  // ==========================================================================
  function hasLegacyLocalData() {
    try {
      const u = JSON.parse(localStorage.getItem('jraifast_users') || '[]');
      const w = JSON.parse(localStorage.getItem('user_custom_words') || '[]');
      const t = JSON.parse(localStorage.getItem('jraifast_threads') || '[]');
      return (Array.isArray(u) && u.length > 0) || (Array.isArray(w) && w.length > 0) || (Array.isArray(t) && t.length > 0);
    } catch {
      return false;
    }
  }

  function exportLegacyLocalOnly() {
    let users = [];
    let threads = [];
    let customWords = [];
    try { users = JSON.parse(localStorage.getItem('jraifast_users') || '[]'); } catch {}
    try { threads = JSON.parse(localStorage.getItem('jraifast_threads') || '[]'); } catch {}
    try { customWords = JSON.parse(localStorage.getItem('user_custom_words') || '[]'); } catch {}

    const payload = {
      appName: 'JraiFast',
      source: 'legacy-localstorage',
      exportDate: new Date().toISOString(),
      users: Array.isArray(users) ? users : [],
      threads: Array.isArray(threads) ? threads : [],
      customWords: Array.isArray(customWords) ? customWords : []
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jraifast_legacy_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất dữ liệu cũ ra file JSON! Hãy nạp vào trang /admin.html.');
  }

  function initUsersAndAuth() {
    if (el.btnExportLocalLegacy) {
      el.btnExportLocalLegacy.classList.toggle('hidden', !hasLegacyLocalData());
    }

    subscribeAuth(async fbUser => {
      if (typeof state.favoritesUnsub === 'function') {
        state.favoritesUnsub();
        state.favoritesUnsub = null;
      }

      if (!fbUser) {
        state.currentUser = null;
        state.authEmail = '';
        state.hasGoogleProvider = false;
        state.privateInfo = { email: '', phone: '', authType: 'google' };
        state.favoriteWordIds = [];
        state.favoritesLoadedForUid = null;
        state.badgeBaselineReadyForUid = null;
        state.knownBadgeKeys = new Set();
        updateFavButtonState();
        updateAuthUI();
        renderThreadsFeed();
        renderLeaderboard();
        return;
      }

      try {
        const [profile, isAdmin, privInfo] = await Promise.all([
          ensureUserProfile(fbUser),
          checkIsFirebaseAdmin(fbUser),
          getMyPrivateInfo(sanitizeId(fbUser.uid, 'usr')).catch(() => ({ email: '', phone: '', authType: 'google' }))
        ]);
        const finalProfile = {
          ...profile,
          role: isAdmin ? 'admin' : profile.role
        };
        state.currentUser = finalProfile;
        state.hasGoogleProvider = fbUser.providerData?.some(p => p.providerId === 'google.com') || false;
        const rawEmail = fbUser.email || '';
        state.authEmail = rawEmail.endsWith('@jraifast.local') ? (privInfo.email || '') : rawEmail;
        state.privateInfo = privInfo;

        if (el.inputLinkEmail) el.inputLinkEmail.value = privInfo.email || state.authEmail || '';
        if (el.inputLinkPhone) {
          const rawSavedPhone = String(privInfo.phone || '').trim();
          el.inputLinkPhone.value = /^\+84\d{9}$/.test(rawSavedPhone) ? `0${rawSavedPhone.slice(3)}` : rawSavedPhone;
        }

        state.favoritesUnsub = subscribeFavorites(finalProfile.id, favIds => {
          state.favoriteWordIds = favIds;
          state.favoritesLoadedForUid = finalProfile.id;
          updateFavButtonState();
          updateAuthUI();
          if (state.badgeBaselineReadyForUid !== finalProfile.id) {
            if (state.usersLoaded && state.threadsLoaded) {
              syncBadgeUnlockTracking(false);
            }
          } else {
            syncBadgeUnlockTracking(true);
          }
        });

        if (finalProfile.role === 'admin') {
          try {
            const autoRes = await tryAutoMigrateLegacyOnAdminLogin();
            if (autoRes.migrated && el.btnExportLocalLegacy) {
              el.btnExportLocalLegacy.classList.add('hidden');
            }
          } catch (migErr) {
            console.warn('Auto migration skipped:', migErr);
          }
        }

        const existingIdx = state.users.findIndex(u => u.id === finalProfile.id);
        if (existingIdx === -1) {
          state.users.unshift(finalProfile);
        } else {
          state.users[existingIdx] = finalProfile;
        }

        // Bảo đảm sau khi đăng nhập luôn lấy đầy đủ danh sách người dùng từ máy chủ
        fetchUsersFromCloud()
          .then(serverUsers => {
            if (Array.isArray(serverUsers) && serverUsers.length > 0) {
              const merged = serverUsers.map(u => (u.id === finalProfile.id ? { ...u, role: finalProfile.role } : u));
              if (!merged.some(u => u.id === finalProfile.id)) merged.unshift(finalProfile);
              state.users = merged;
              updateAuthUI();
              renderThreadsFeed();
              renderLeaderboard();
            }
          })
          .catch(() => {});

        updateAuthUI();
        renderThreadsFeed();
        renderLeaderboard();
      } catch (err) {
        console.warn('Background profile sync warning:', err);
      }
    });

    // Real-time cloud listeners (public non-PII collections)
    subscribeUsers(
      users => {
        if (state.currentUser) {
          const updatedMe = users.find(u => u.id === state.currentUser.id);
          if (updatedMe) {
            state.currentUser = {
              ...updatedMe,
              role: state.currentUser.role === 'admin' ? 'admin' : updatedMe.role
            };
          }
        }
        state.users = users;
        state.usersLoaded = true;
        updateAuthUI();
        if (state.currentUser) {
          if (state.badgeBaselineReadyForUid !== state.currentUser.id) {
            if (state.threadsLoaded && state.favoritesLoadedForUid === state.currentUser.id) {
              syncBadgeUnlockTracking(false);
            }
          } else {
            syncBadgeUnlockTracking(true);
          }
        }
        renderLeaderboard();
        renderThreadsFeed();
        if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
          openUserProfileModal(state.activeViewingUserId);
        }
      },
      err => {
        console.warn('Background user list sync warning:', err);
      }
    );

    subscribeCustomBadges(
      badges => {
        state.customBadges = badges;
        if (state.activeEditingUserId && !el.adminUserEditModal?.classList.contains('hidden')) {
          renderMainPresetBadgeOptions();
          renderMainQuickCloudBadges();
        }
      },
      () => {}
    );

    subscribeSystemBadges(
      overrides => {
        state.systemOverrides = overrides;
        updateAuthUI();
        renderLeaderboard();
        renderThreadsFeed();
        if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
          openUserProfileModal(state.activeViewingUserId);
        }
      },
      () => {}
    );

    subscribeFollows(edges => {
      state.followEdges = edges;
      if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
        openUserProfileModal(state.activeViewingUserId);
      }
    });

    updateAuthUI();
  }

  function showUsernameAuthNotice(msg) {
    if (!el.usernameAuthNotice) return;
    if (!msg) {
      el.usernameAuthNotice.classList.add('hidden');
      el.usernameAuthNotice.textContent = '';
      return;
    }
    el.usernameAuthNotice.textContent = msg;
    el.usernameAuthNotice.classList.remove('hidden');
  }

  async function handleGoogleSignIn() {
    try {
      await signInWithGoogle();
      showToast('Đăng nhập Google thành công!');
    } catch (err) {
      console.error('Google Sign-In error:', err);
      showToast(formatGoogleAuthError(err), true);
    }
  }

  async function handleUsernameLogin(e) {
    e.preventDefault();
    showUsernameAuthNotice('');
    const username = el.loginUsername?.value || '';
    const password = el.loginPassword?.value || '';
    try {
      await signInWithUsername(username, password);
      if (el.formUsernameLogin) el.formUsernameLogin.reset();
      showToast('Đăng nhập thành công!');
    } catch (err) {
      const msg = formatActionError(err, 'Không thể đăng nhập. Vui lòng thử lại.');
      if (msg.startsWith('ADMIN_NEED_ENABLE_EMAIL_PASS:')) {
        showUsernameAuthNotice(msg.replace('ADMIN_NEED_ENABLE_EMAIL_PASS:', '').trim());
      } else {
        showToast(msg, true);
      }
    }
  }

  function updatePasswordChecklistUI(pw) {
    if (!el.regPasswordRules) return;
    const { checks } = validateStrongPassword(pw || '');
    el.regPasswordRules.querySelectorAll('[data-pw-rule]').forEach(item => {
      const ruleKey = item.getAttribute('data-pw-rule');
      const ok = Boolean(pw && ruleKey && checks[ruleKey]);
      item.classList.toggle('is-ok', ok);
    });
  }

  async function handleUsernameRegister(e) {
    e.preventDefault();
    showUsernameAuthNotice('');
    const username = el.regUsername?.value || '';
    const displayName = el.regDisplayname?.value || '';
    const password = el.regPassword?.value || '';
    const confirmPw = el.regConfirmPassword?.value || '';

    const userCheck = validateUsernameForRegister(username);
    if (!userCheck.valid) {
      const msg = userCheck.error || 'Tên đăng nhập không hợp lệ.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    const nameCheck = validateDisplayName(displayName);
    if (!nameCheck.valid) {
      const msg = nameCheck.error || 'Tên hiển thị không hợp lệ.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    const pwCheck = validateStrongPassword(password);
    if (!pwCheck.valid) {
      const msg = pwCheck.error || 'Mật khẩu chưa đạt yêu cầu.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    if (password !== confirmPw) {
      const msg = 'Mật khẩu nhập lại chưa khớp.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    try {
      await registerWithUsername(userCheck.username, password, nameCheck.name);
      if (el.formUsernameRegister) el.formUsernameRegister.reset();
      updatePasswordChecklistUI('');
      showToast('Tạo tài khoản thành công! Đã tự động đồng bộ lên cơ sở dữ liệu.');
    } catch (err) {
      const msg = formatActionError(err, 'Không thể tạo tài khoản. Vui lòng thử lại.');
      if (msg.startsWith('ADMIN_NEED_ENABLE_EMAIL_PASS:')) {
        showUsernameAuthNotice(msg.replace('ADMIN_NEED_ENABLE_EMAIL_PASS:', '').trim());
      } else {
        showUsernameAuthNotice(msg);
        showToast(msg, true);
      }
    }
  }

  async function handleSaveContactLink(e) {
    e.preventDefault();
    if (!state.currentUser) return;
    const rawEmail = el.inputLinkEmail?.value.trim() || '';
    const rawPhone = el.inputLinkPhone?.value.trim() || '';

    if (!rawEmail && !rawPhone) {
      showToast('Vui lòng nhập Gmail/Email hoặc Số điện thoại (bắt đầu bằng số 0) để kết nối.', true);
      return;
    }

    const phoneCheck = validateVietnamPhone(rawPhone);
    if (!phoneCheck.valid) {
      showToast(phoneCheck.error || 'Số điện thoại không hợp lệ (phải bắt đầu bằng số 0).', true);
      return;
    }

    const submitBtn = el.btnSaveContactLink;
    const prevBtnText = submitBtn ? submitBtn.textContent : 'Lưu Email / SĐT';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = rawEmail ? 'Đang kiểm tra Email...' : 'Đang lưu...';
    }

    try {
      const emailCheck = await verifyEmailAddressExists(rawEmail);
      if (!emailCheck.valid) {
        showToast(emailCheck.error || 'Email không hợp lệ hoặc không tồn tại.', true);
        return;
      }

      if (el.inputLinkEmail && emailCheck.normalized) {
        el.inputLinkEmail.value = emailCheck.normalized;
      }
      if (el.inputLinkPhone && phoneCheck.normalized) {
        el.inputLinkPhone.value = phoneCheck.normalized;
      }

      await updateMyPrivateContactInCloud(state.currentUser.id, {
        email: emailCheck.normalized,
        phone: phoneCheck.normalized
      });
      state.privateInfo = {
        ...state.privateInfo,
        email: emailCheck.normalized,
        phone: phoneCheck.normalized
      };
      if (emailCheck.normalized) state.authEmail = emailCheck.normalized;
      updateAuthUI();
      if (emailCheck.warning) {
        showToast(`Đã lưu liên kết. Lưu ý: ${emailCheck.warning}`);
      } else {
        showToast('Đã xác thực & lưu Email / SĐT kết nối lên cơ sở dữ liệu!');
      }
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể lưu thông tin liên kết.'), true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevBtnText;
      }
    }
  }

  async function handleLinkGoogleAccount() {
    if (!state.currentUser) return;
    try {
      const linkedEmail = await linkGoogleToCurrentUser();
      state.hasGoogleProvider = true;
      if (linkedEmail) {
        state.authEmail = linkedEmail;
        state.privateInfo = { ...state.privateInfo, email: linkedEmail };
        if (el.inputLinkEmail) el.inputLinkEmail.value = linkedEmail;
      }
      updateAuthUI();
      showToast('Đã liên kết tài khoản Google thành công!');
    } catch (err) {
      const msg = formatActionError(err, 'Không thể liên kết Google.');
      showToast(msg, true);
    }
  }

  async function handleLogout() {
    try {
      await signOutFirebase();
      state.currentUser = null;
      state.authEmail = '';
      state.hasGoogleProvider = false;
      state.privateInfo = { email: '', phone: '', authType: 'google' };
      updateAuthUI();
      renderThreadsFeed();
      renderLeaderboard();
      showToast('Đã đăng xuất tài khoản.');
    } catch (err) {
      console.error('Logout error:', err);
      showToast('Có lỗi khi đăng xuất.', true);
    }
  }

  function updateAuthUI() {
    const user = state.currentUser;
    const isLogged = !!user;
    const isAdmin = isLogged && user.role === 'admin';

    // 1. Header Auth Button
    if (el.headerAuthLabel) {
      if (isLogged) {
        const rawLast = (user.name || '').trim().split(/\s+/).slice(-1)[0] || 'Tài khoản';
        el.headerAuthLabel.textContent = rawLast.length > 14 ? `${rawLast.slice(0, 12)}…` : rawLast;
      } else {
        el.headerAuthLabel.textContent = 'Đăng nhập';
      }
    }
    if (el.headerCrownBadge) {
      el.headerCrownBadge.classList.toggle('hidden', !isAdmin);
    }

    // Community Composer Avatar
    if (el.composerAvatar) {
      el.composerAvatar.innerHTML = renderUserAvatarHtml(user, 38);
    }

    // 2. Tab Account: Guest vs Logged
    if (el.accountGuestView) el.accountGuestView.classList.toggle('hidden', isLogged);
    if (el.accountLoggedView) el.accountLoggedView.classList.toggle('hidden', !isLogged);

    if (isLogged) {
      if (el.profileAvatarBig) {
        el.profileAvatarBig.innerHTML = renderUserAvatarHtml(user, 56);
      }
      if (el.profileDisplayName) {
        el.profileDisplayName.textContent = user.name;
        applyStyledNameToElement(el.profileDisplayName, user, 'profile-name');
      }
      if (el.profileCrownBadge) el.profileCrownBadge.classList.toggle('hidden', !isAdmin);

      if (el.profileBadgesRow) {
        const sorted = [...state.users].sort((a, b) => (Number(b.pointsMonth) || 0) - (Number(a.pointsMonth) || 0));
        const isTop1 = sorted[0] && sorted[0].id === user.id;
        const badges = getUserBadges(user, isTop1, getUserBadgeStats(user.id), state.systemOverrides);
        el.profileBadgesRow.innerHTML = badges.map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
      }

      if (el.profileContactInfo) {
        const parts = [];
        if (user.username) parts.push(`@${user.username}`);
        if (state.privateInfo.email || state.authEmail) parts.push(state.privateInfo.email || state.authEmail);
        if (state.privateInfo.phone) parts.push(state.privateInfo.phone);
        el.profileContactInfo.textContent = parts.length > 0 ? parts.join(' · ') : 'Chưa liên kết Email / SĐT';
      }
      if (el.profileJoinDate) {
        const d = new Date(user.joinedAt || Date.now());
        el.profileJoinDate.textContent = `Gia nhập: ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
      }

      if (el.contactAuthBadge) {
        if (state.hasGoogleProvider && user.username) {
          el.contactAuthBadge.textContent = 'Google + Tên ĐN';
        } else if (user.username) {
          el.contactAuthBadge.textContent = `Tên ĐN: @${user.username}`;
        } else {
          el.contactAuthBadge.textContent = 'Đã xác thực Google';
        }
      }
      if (el.btnLinkGoogleAccount) {
        el.btnLinkGoogleAccount.classList.toggle('hidden', state.hasGoogleProvider);
      }

      if (el.statPointsMonth) el.statPointsMonth.textContent = String(user.pointsMonth || 0);
      if (el.statPointsAll) el.statPointsAll.textContent = String(user.pointsAll || 0);
      if (el.statWordsAdded) el.statWordsAdded.textContent = String(user.wordsAdded || 0);

      if (el.adminToolsCard) el.adminToolsCard.classList.toggle('hidden', !isAdmin);
      renderUserWordsList();
    }
    updateAdminPendingNavDot();
  }

  function updateAdminPendingNavDot() {
    if (!el.navAdminPendingDot) return;
    const isAdmin = Boolean(state.currentUser && state.currentUser.role === 'admin');
    const pendingCount = state.customWords.filter(w => w.status === 'pending').length;
    el.navAdminPendingDot.classList.toggle('hidden', !(isAdmin && pendingCount > 0));
  }

  // ==========================================================================
  // THREADS COMMUNITY & MEMBERS DIRECTORY (Firebase Firestore Real-time)
  // ==========================================================================
  function getUserPostsCount(uid) {
    if (!uid) return 0;
    return state.threads.filter(t => t.authorId === uid || t.authorUid === uid).length;
  }

  function getUserBadgeStats(uid) {
    return {
      postsCount: getUserPostsCount(uid),
      favoritesCount: state.currentUser && state.currentUser.id === uid ? state.favoriteWordIds.length : 0
    };
  }

  function getCurrentUserResolvedBadges() {
    if (!state.currentUser) return [];
    const sorted = [...state.users].sort((a, b) => (Number(b.pointsMonth) || 0) - (Number(a.pointsMonth) || 0));
    const isTop1 = sorted[0] && sorted[0].id === state.currentUser.id;
    return getUserBadges(state.currentUser, isTop1, getUserBadgeStats(state.currentUser.id), state.systemOverrides);
  }

  function getCurrentUserBadgeCount() {
    return getCurrentUserResolvedBadges().length;
  }

  function syncBadgeUnlockTracking(announce = true) {
    if (!state.currentUser) {
      state.badgeBaselineReadyForUid = null;
      state.knownBadgeKeys = new Set();
      return;
    }
    const badges = getCurrentUserResolvedBadges();
    const keys = new Set(badges.map(b => b.autoKey || `lbl:${(b.label || '').toLowerCase()}`));

    if (!announce || state.badgeBaselineReadyForUid !== state.currentUser.id) {
      state.badgeBaselineReadyForUid = state.currentUser.id;
      state.knownBadgeKeys = keys;
      return;
    }

    const newlyEarned = badges.filter(b => {
      const k = b.autoKey || `lbl:${(b.label || '').toLowerCase()}`;
      return !state.knownBadgeKeys.has(k);
    });
    state.knownBadgeKeys = keys;

    if (newlyEarned.length > 0) {
      const labels = newlyEarned.slice(0, 3).map(b => b.label).join(', ');
      const extra = newlyEarned.length > 3 ? ` (+${newlyEarned.length - 3})` : '';
      showToast(`Chúc mừng! Bạn vừa đạt danh hiệu mới: ${labels}${extra}`);
    }
  }

  function initThreadsCommunity() {
    subscribeThreads(threads => {
      state.threads = threads;
      state.threadsLoaded = true;
      updateAuthUI();
      if (state.currentUser) {
        if (state.badgeBaselineReadyForUid !== state.currentUser.id) {
          if (state.usersLoaded && state.favoritesLoadedForUid === state.currentUser.id) {
            syncBadgeUnlockTracking(false);
          }
        } else {
          syncBadgeUnlockTracking(true);
        }
      }
      renderThreadsFeed();
      if (state.activeReplyingThreadId) {
        const activeThread = state.threads.find(t => t.id === state.activeReplyingThreadId);
        if (activeThread) renderReplyList(activeThread);
      }
      if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
        openUserProfileModal(state.activeViewingUserId);
      }
    });
    renderThreadsFeed();
  }

  async function handleCreateThread() {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để đăng bài thảo luận!');
      switchTab('tab-account');
      return;
    }

    const text = cleanString(el.threadsInputText?.value);
    const tag = el.threadsComposerTag?.value || 'hỏi-đáp';

    if (!text) {
      showToast('Vui lòng nhập nội dung bài viết.');
      return;
    }

    if (text.length > 500) {
      showToast('Nội dung tối đa 500 ký tự.');
      return;
    }

    try {
      await createThreadInCloud(state.currentUser, tag, text);
      if (el.threadsInputText) el.threadsInputText.value = '';
      if (el.threadsCharCount) el.threadsCharCount.textContent = '0/500';
      showToast('Đã đăng bài viết mới lên bảng tin!');
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể đăng bài viết. Vui lòng thử lại.'), true);
    }
  }

  async function toggleLikeThread(threadId) {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để thả tim bài viết!');
      switchTab('tab-account');
      return;
    }

    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    try {
      await toggleLikeInCloud(thread, state.currentUser.id);
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật lượt thích.', true);
    }
  }

  // Admin Pin / Unpin Post
  async function togglePinThread(threadId) {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới có quyền ghim bài!', true);
      return;
    }

    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    try {
      await togglePinThreadInCloud(threadId, !thread.isPinned);
      showToast(!thread.isPinned ? 'Đã ghim bài viết lên đầu trang!' : 'Đã bỏ ghim bài viết.');
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật trạng thái ghim.', true);
    }
  }

  // Delete Post (Admin deletes any, user deletes own)
  async function deleteThread(threadId) {
    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    const isAuthor = state.currentUser && state.currentUser.id === thread.authorId;
    const isAdmin = state.currentUser && state.currentUser.role === 'admin';

    if (!isAuthor && !isAdmin) {
      showToast('Bạn không có quyền xóa bài viết này!', true);
      return;
    }

    if (confirm('Xác nhận xóa bài thảo luận này?')) {
      try {
        await deleteThreadInCloud(threadId);
        showToast('Đã xóa bài viết.');
      } catch (err) {
        console.error(err);
        showToast('Không thể xóa bài viết.', true);
      }
    }
  }

  // Reply Drawer / Modal
  function openReplyModal(threadId) {
    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    state.activeReplyingThreadId = threadId;

    if (el.replyModalParentPost) {
      const isPinnedBadge = thread.isPinned ? `
        <span class="pinned-tag">
          ${getPinSvg(11)}
          <span>Đã ghim</span>
        </span>` : '';
      const parentAuthor = state.users.find(u => u.id === thread.authorId || u.name === thread.authorName);
      const parentAuthorId = thread.authorId || (parentAuthor ? parentAuthor.id : '');
      const parentBadges = getUserBadges(parentAuthor, false, getUserBadgeStats(parentAuthorId), state.systemOverrides).map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
      const parentDisplayName = parentAuthor ? parentAuthor.name : thread.authorName;
      const parentNameAttrs = getStyledNameAttrs(parentAuthor);

      el.replyModalParentPost.innerHTML = `
        <div class="thread-item-card mini">
          <div class="thread-header-row">
            <div class="thread-author-wrap">
              <div class="user-avatar-sm" data-user-id="${escapeHTML(parentAuthorId)}" title="Bấm xem hồ sơ" style="cursor: pointer;">${renderUserAvatarHtml(parentAuthor, 32)}</div>
              <div class="thread-author-meta">
                <div class="author-name-badge">
                  <span class="author-name ${parentNameAttrs.className}"${parentNameAttrs.styleAttr} data-user-id="${escapeHTML(parentAuthorId)}" title="Bấm xem hồ sơ" style="cursor: pointer;">${escapeHTML(parentDisplayName)}</span>
                  ${parentBadges}
                </div>
                <span class="thread-time-tag">${formatRelativeTime(thread.createdAt)}</span>
              </div>
            </div>
            ${isPinnedBadge}
          </div>
          <p class="thread-content-body">${escapeHTML(thread.content)}</p>
        </div>
      `;
    }

    state.editingReplyId = null;
    renderReplyList(thread);

    if (el.threadsReplyModal) el.threadsReplyModal.classList.remove('hidden');
    if (el.replyInputText) {
      el.replyInputText.value = '';
      el.replyInputText.focus();
    }
  }

  function closeReplyModal() {
    state.activeReplyingThreadId = null;
    state.editingReplyId = null;
    if (el.threadsReplyModal) el.threadsReplyModal.classList.add('hidden');
  }

  function renderReplyList(thread) {
    if (!el.replyModalRepliesList) return;
    el.replyModalRepliesList.innerHTML = '';

    const replies = thread.replies || [];
    if (replies.length === 0) {
      el.replyModalRepliesList.innerHTML = `
        <p class="empty-list-notice">Chưa có câu trả lời nào. Hãy là người đầu tiên thảo luận!</p>
      `;
      return;
    }

    replies.forEach(rep => {
      const item = document.createElement('div');
      item.className = 'reply-item-row';
      const repAuthor = state.users.find(u => u.id === rep.authorId || u.name === rep.authorName);
      const repAuthorId = rep.authorId || (repAuthor ? repAuthor.id : '');
      const repDisplayName = repAuthor ? repAuthor.name : rep.authorName;
      const repNameAttrs = getStyledNameAttrs(repAuthor);
      const repBadgesHtml = repAuthor
        ? getUserBadges(repAuthor, false, getUserBadgeStats(repAuthor.id), state.systemOverrides).map(b => renderBadgeSymbolHtml(b, 'sm')).join('')
        : (rep.authorRole === 'admin' ? renderBadgeSymbolHtml({ icon: 'crown', label: 'Quản trị viên (Admin)', color: 'gold' }, 'sm') : '');
      const isCanEditOrDelete = state.currentUser && (state.currentUser.role === 'admin' || state.currentUser.id === rep.authorId);
      const isEditingThis = Boolean(isCanEditOrDelete && state.editingReplyId === rep.id);
      const editedTagHtml = rep.editedAt ? '<span class="reply-edited-tag">(đã sửa)</span>' : '';

      item.innerHTML = `
        <div class="user-avatar-xs" data-user-id="${escapeHTML(repAuthorId)}" title="Bấm xem hồ sơ" style="cursor: pointer;">${renderUserAvatarHtml(repAuthor, 24)}</div>
        <div class="reply-bubble">
          <div class="reply-header-line">
            <span class="reply-author-name ${repNameAttrs.className}"${repNameAttrs.styleAttr} data-user-id="${escapeHTML(repAuthorId)}" title="Bấm xem hồ sơ" style="cursor: pointer;">${escapeHTML(repDisplayName)}</span>
            ${repBadgesHtml}
            <span class="reply-time">${formatRelativeTime(rep.createdAt)}</span>
            ${editedTagHtml}
            ${isCanEditOrDelete ? `
              <span class="reply-header-actions">
                <button type="button" class="btn-edit-reply" title="Sửa bình luận" aria-label="Sửa bình luận">${getPencilSvg(12)}</button>
                <button type="button" class="btn-del-reply" title="Xóa trả lời">×</button>
              </span>
            ` : ''}
          </div>
          ${isEditingThis ? `
            <form class="reply-edit-form">
              <input type="text" class="reply-edit-input" maxlength="400" value="${escapeHTML(rep.text)}" required />
              <div class="reply-edit-actions">
                <button type="button" class="btn-secondary-sm btn-cancel-reply-edit">Hủy</button>
                <button type="submit" class="btn-user-action-sm promote">Lưu</button>
              </div>
            </form>
          ` : `<p class="reply-text">${escapeHTML(rep.text)}</p>`}
        </div>
      `;

      if (isCanEditOrDelete) {
        item.querySelector('.btn-edit-reply')?.addEventListener('click', () => {
          state.editingReplyId = state.editingReplyId === rep.id ? null : rep.id;
          renderReplyList(thread);
        });

        item.querySelector('.btn-cancel-reply-edit')?.addEventListener('click', () => {
          state.editingReplyId = null;
          renderReplyList(thread);
        });

        item.querySelector('.reply-edit-form')?.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const input = item.querySelector('.reply-edit-input');
          const nextText = cleanString(input?.value || '');
          if (!nextText) {
            showToast('Nội dung bình luận không được để trống.', true);
            return;
          }
          try {
            await updateReplyInCloud(thread.id, rep.id, nextText);
            state.editingReplyId = null;
            showToast('Đã cập nhật bình luận!');
          } catch (err) {
            console.error(err);
            showToast(formatActionError(err, 'Không thể sửa bình luận.'), true);
          }
        });

        item.querySelector('.btn-del-reply')?.addEventListener('click', async () => {
          try {
            await deleteReplyInCloud(thread, rep.id);
            showToast('Đã xóa phản hồi.');
          } catch (err) {
            console.error(err);
            showToast('Không thể xóa phản hồi.', true);
          }
        });
      }

      el.replyModalRepliesList.appendChild(item);
      if (isEditingThis) {
        const editInp = item.querySelector('.reply-edit-input');
        editInp?.focus();
      }
    });
  }

  async function handleAddReply(e) {
    e.preventDefault();

    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để bình luận!');
      closeReplyModal();
      switchTab('tab-account');
      return;
    }

    const thread = state.threads.find(t => t.id === state.activeReplyingThreadId);
    if (!thread) return;

    const text = cleanString(el.replyInputText?.value);
    if (!text) {
      showToast('Vui lòng nhập nội dung phản hồi.');
      return;
    }

    try {
      await addReplyInCloud(thread, state.currentUser, text);
      if (el.replyInputText) el.replyInputText.value = '';
      showToast('Đã gửi phản hồi thành công!');
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể gửi phản hồi.'), true);
    }
  }

  function renderThreadsFeed() {
    if (!el.threadsFeedList) return;
    el.threadsFeedList.innerHTML = '';

    // Lọc theo tag
    let list = [...state.threads];
    if (state.activeTagFilter !== 'all') {
      list = list.filter(t => t.tag === state.activeTagFilter);
    }

    // Sắp xếp: Đã ghim lên đầu, sau đó theo thời gian mới nhất
    list.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return Number(b.createdAt) - Number(a.createdAt);
    });

    if (list.length === 0) {
      el.threadsFeedList.innerHTML = `
        <div class="empty-feed-card">
          <p class="empty-list-notice">Chưa có bài viết nào trong chủ đề này. Hãy là người đầu tiên chia sẻ!</p>
        </div>
      `;
      return;
    }

    const currentUserId = state.currentUser ? state.currentUser.id : null;
    const isCurrentUserAdmin = state.currentUser && state.currentUser.role === 'admin';

    list.forEach(thread => {
      const card = document.createElement('div');
      card.className = `thread-post-card ${thread.isPinned ? 'pinned-post' : ''}`;

      const isLiked = Array.isArray(thread.likes) && thread.likes.includes(currentUserId);
      const likesCount = Array.isArray(thread.likes) ? thread.likes.length : 0;
      const repliesCount = Array.isArray(thread.replies) ? thread.replies.length : 0;
      const isAuthor = currentUserId === thread.authorId;
      const authorUser = state.users.find(u => u.id === thread.authorId || u.name === thread.authorName);
      const authorId = thread.authorId || (authorUser ? authorUser.id : '');
      const authorDisplayName = authorUser ? authorUser.name : thread.authorName;
      const authorNameAttrs = getStyledNameAttrs(authorUser);
      const authorBadges = getUserBadges(authorUser, false, getUserBadgeStats(authorId), state.systemOverrides);
      const badgesHtml = authorBadges.map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
      const pinLabel = thread.isPinned ? `
        <span class="pinned-tag">
          ${getPinSvg(11)}
          <span>Đã ghim</span>
        </span>` : '';
      const isEditingPost = Boolean((isAuthor || isCurrentUserAdmin) && state.editingThreadId === thread.id);

      card.id = `thread-card-${thread.id}`;
      card.innerHTML = `
        <div class="thread-card-top">
          <div class="thread-avatar-circle" data-user-id="${escapeHTML(authorId)}" title="Bấm xem hồ sơ ${escapeHTML(authorDisplayName)}" style="cursor: pointer;">${renderUserAvatarHtml(authorUser, 38)}</div>
          <div class="thread-header-meta">
            <div class="thread-author-line">
              <span class="thread-user-name ${authorNameAttrs.className}"${authorNameAttrs.styleAttr} data-user-id="${escapeHTML(authorId)}" title="Bấm xem hồ sơ ${escapeHTML(authorDisplayName)}" style="cursor: pointer;">${escapeHTML(authorDisplayName)}</span>
              ${badgesHtml}
              <span class="thread-tag-badge">#${escapeHTML(thread.tag || 'thảo-luận')}</span>
            </div>
            <span class="thread-pub-time">${formatRelativeTime(thread.createdAt)}</span>
          </div>
          <div class="thread-top-right">
            ${pinLabel}
            ${(isAuthor || isCurrentUserAdmin) ? `
              <div class="post-menu-actions">
                ${isCurrentUserAdmin ? `
                  <button class="btn-pin-post ${thread.isPinned ? 'active' : ''}" title="${thread.isPinned ? 'Bỏ ghim' : 'Ghim bài'}" aria-label="Ghim bài">
                    ${getPinSvg(14)}
                  </button>
                ` : ''}
                <button class="btn-edit-post" title="Sửa bài viết" aria-label="Sửa bài">
                  ${getPencilSvg(13)}
                </button>
                <button class="btn-delete-post" title="Xóa bài viết" aria-label="Xóa bài">
                  ${getTrashSvg(14)}
                </button>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="thread-content-body">
          ${isEditingPost ? `
            <form class="reply-edit-form post-edit-form">
              <textarea class="reply-edit-input post-edit-input" rows="3" maxlength="500" required>${escapeHTML(thread.content)}</textarea>
              <div class="reply-edit-actions">
                <button type="button" class="btn-secondary-sm btn-cancel-post-edit">Hủy</button>
                <button type="submit" class="btn-user-action-sm promote">Lưu bài</button>
              </div>
            </form>
          ` : `<p class="thread-post-text">${escapeHTML(thread.content)}</p>`}
        </div>

        <div class="thread-footer-interactions">
          <button class="thread-action-btn btn-like-action ${isLiked ? 'liked' : ''}" aria-label="Thích">
            <svg class="heart-icon" viewBox="0 0 24 24" width="18" height="18" fill="${isLiked ? '#ef4444' : 'none'}" stroke="${isLiked ? '#ef4444' : 'currentColor'}" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            <span class="action-count">${likesCount}</span>
          </button>

          <button class="thread-action-btn btn-reply-action" aria-label="Bình luận">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            <span class="action-count">${repliesCount}</span>
          </button>
        </div>
      `;

      // Event Listeners
      const btnLike = card.querySelector('.btn-like-action');
      btnLike?.addEventListener('click', throttle(() => toggleLikeThread(thread.id), 300));

      const btnReply = card.querySelector('.btn-reply-action');
      btnReply?.addEventListener('click', () => openReplyModal(thread.id));

      const btnPin = card.querySelector('.btn-pin-post');
      btnPin?.addEventListener('click', () => togglePinThread(thread.id));

      const btnEditPost = card.querySelector('.btn-edit-post');
      btnEditPost?.addEventListener('click', () => {
        state.editingThreadId = state.editingThreadId === thread.id ? null : thread.id;
        renderThreadsFeed();
      });

      card.querySelector('.btn-cancel-post-edit')?.addEventListener('click', () => {
        state.editingThreadId = null;
        renderThreadsFeed();
      });

      card.querySelector('.post-edit-form')?.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const input = card.querySelector('.post-edit-input');
        const nextText = cleanString(input?.value || '');
        if (!nextText) {
          showToast('Nội dung bài viết không được để trống.', true);
          return;
        }
        try {
          await updateThreadInCloud(thread.id, nextText);
          state.editingThreadId = null;
          showToast('Đã cập nhật bài viết!');
        } catch (err) {
          console.error(err);
          showToast(formatActionError(err, 'Không thể cập nhật bài viết.'), true);
        }
      });

      const btnDelete = card.querySelector('.btn-delete-post');
      btnDelete?.addEventListener('click', () => deleteThread(thread.id));

      el.threadsFeedList.appendChild(card);
    });
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Bespoke Hand-Drawn SVG Podium Trophy / Medals (no HTML number overlay)
  function getTrophySvg(rank) {
    if (rank === 1) {
      return `
        <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
          <defs>
            <linearGradient id="goldCupGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="55%" stop-color="#facc15"/>
              <stop offset="100%" stop-color="#ca8a04"/>
            </linearGradient>
          </defs>
          <path d="M13 10H35V20C35 26.2 30.1 31 24 31C17.9 31 13 26.2 13 20V10Z" fill="url(#goldCupGrad)" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M13 13H8C8 18.8 10.2 22.5 13.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M35 13H40C40 18.8 37.8 22.5 34.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="21.5" y="31" width="5" height="6" fill="#ca8a04"/>
          <rect x="15" y="37" width="18" height="4.5" rx="2" fill="#92400e" stroke="#facc15" stroke-width="1"/>
          <text x="24" y="23.5" text-anchor="middle" font-size="13" font-weight="900" fill="#78350f" font-family="system-ui, sans-serif">1</text>
        </svg>
      `;
    } else if (rank === 2) {
      return `
        <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
          <path d="M15 6L19 15H13L9 6H15Z" fill="#3b82f6"/>
          <path d="M29 6L25 15H31L35 6H29Z" fill="#2563eb"/>
          <circle cx="22" cy="25" r="13" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
          <circle cx="22" cy="25" r="9.5" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.2"/>
          <text x="22" y="29.5" text-anchor="middle" font-size="13" font-weight="900" fill="#1e293b" font-family="system-ui, sans-serif">2</text>
        </svg>
      `;
    } else {
      return `
        <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
          <path d="M15 6L19 15H13L9 6H15Z" fill="#ea580c"/>
          <path d="M29 6L25 15H31L35 6H29Z" fill="#c2410c"/>
          <circle cx="22" cy="25" r="13" fill="#fed7aa" stroke="#9a3412" stroke-width="2"/>
          <circle cx="22" cy="25" r="9.5" fill="#fb923c" stroke="#c2410c" stroke-width="1.2"/>
          <text x="22" y="29.5" text-anchor="middle" font-size="13" font-weight="900" fill="#431407" font-family="system-ui, sans-serif">3</text>
        </svg>
      `;
    }
  }

  function getBestPlayerTrophySvg() {
    return `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <path d="M13 10H35V20C35 26.2 30.1 31 24 31C17.9 31 13 26.2 13 20V10Z" fill="#facc15" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M13 13H8C8 18.8 10.2 22.5 13.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M35 13H40C40 18.8 37.8 22.5 34.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="21.5" y="31" width="5" height="6" fill="#ca8a04"/>
        <rect x="15" y="37" width="18" height="4.5" rx="2" fill="#92400e" stroke="#facc15" stroke-width="1"/>
        <text x="24" y="23.5" text-anchor="middle" font-size="13" font-weight="900" fill="#78350f" font-family="system-ui, sans-serif">1</text>
      </svg>
    `;
  }

  // ==========================================================================
  // LEADERBOARD (Glassmorphism Inspired by User Image: Monthly & All-time)
  // ==========================================================================
  function initLeaderboard() {
    if (el.lbCurrentMonthDisplay) {
      el.lbCurrentMonthDisplay.textContent = getCurrentMonthDisplay();
    }

    el.btnLbMonthly?.addEventListener('click', () => {
      state.activeLbPeriod = 'month';
      el.btnLbMonthly.classList.add('active');
      el.btnLbAlltime?.classList.remove('active');
      renderLeaderboard();
    });

    el.btnLbAlltime?.addEventListener('click', () => {
      state.activeLbPeriod = 'all';
      el.btnLbAlltime.classList.add('active');
      el.btnLbMonthly?.classList.remove('active');
      renderLeaderboard();
    });

    el.btnGotoAddWord?.addEventListener('click', () => {
      switchTab('tab-account');
      setTimeout(() => {
        el.inputNewVi?.focus();
      }, 300);
    });

    // Admin Quick Edit Shortcut Button on Leaderboard Header
    el.btnAdminManageScores?.addEventListener('click', () => {
      if (state.currentUser && state.currentUser.role === 'admin') {
        openUserManagerModal();
      }
    });

    renderLeaderboard();
  }

  function renderLeaderboard() {
    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';

    // Đảm bảo nút quản lý BXH của admin hiển thị nếu là Admin
    if (el.btnAdminManageScores) {
      const isAdmin = state.currentUser && state.currentUser.role === 'admin';
      el.btnAdminManageScores.classList.toggle('hidden', !isAdmin);
    }

    // Sắp xếp chuẩn xác logic: Điểm giảm dần -> Số từ giảm dần -> Ngày tham gia sớm hơn
    const sorted = [...state.users].sort((a, b) => {
      const scoreA = Number(a[scoreKey]) || 0;
      const scoreB = Number(b[scoreKey]) || 0;
      if (scoreB !== scoreA) return scoreB - scoreA;
      const wordsA = Number(a.wordsAdded) || 0;
      const wordsB = Number(b.wordsAdded) || 0;
      if (wordsB !== wordsA) return wordsB - wordsA;
      return (Number(a.joinedAt) || 0) - (Number(b.joinedAt) || 0);
    });

    const top1 = sorted[0];
    const top2 = sorted[1];
    const top3 = sorted[2];

    // 1. RENDER TOP 3 PODIUM (#2 bên trái, #1 ở giữa cao hơn, #3 bên phải)
    if (el.lbPodiumRoot) {
      el.lbPodiumRoot.innerHTML = '';

      function createPodiumBlock(user, rankNum, rankClass) {
        if (!user) return `
          <div class="lb-glass-trophy-block ${rankClass}">
            <div class="lb-trophy-icon-wrap">
              ${getTrophySvg(rankNum)}
            </div>
            <div class="lb-podium-avatar">${renderUserAvatarHtml(null, rankNum === 1 ? 40 : 34)}</div>
            <div class="lb-podium-name-row">
              <span class="lb-podium-user-name">Chưa có</span>
            </div>
            <div class="lb-podium-badges-row"></div>
            <span class="lb-podium-points-pill">0 pts</span>
            <span class="lb-podium-words-label">0 từ</span>
          </div>
        `;

        const score = Number(user[scoreKey]) || 0;
        const words = Number(user.wordsAdded) || 0;
        const userBadges = getUserBadges(user, rankNum === 1, getUserBadgeStats(user.id), state.systemOverrides).slice(0, 3);
        const badgesHtml = userBadges.map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
        const podiumNameAttrs = getStyledNameAttrs(user);

        return `
          <div class="lb-glass-trophy-block ${rankClass}" data-user-id="${user.id}" title="Bấm để xem hồ sơ ${escapeHTML(user.name)}">
            <div class="lb-trophy-icon-wrap">
              ${getTrophySvg(rankNum)}
            </div>
            <div class="lb-podium-avatar">
              ${renderUserAvatarHtml(user, rankNum === 1 ? 40 : 34)}
            </div>
            <div class="lb-podium-name-row">
              <span class="lb-podium-user-name ${podiumNameAttrs.className}"${podiumNameAttrs.styleAttr}>${escapeHTML(user.name)}</span>
            </div>
            <div class="lb-podium-badges-row">${badgesHtml}</div>
            <span class="lb-podium-points-pill">${score} pts</span>
            <span class="lb-podium-words-label">${words} từ đóng góp</span>
          </div>
        `;
      }

      el.lbPodiumRoot.innerHTML = `
        ${createPodiumBlock(top2, 2, 'rank-2')}
        ${createPodiumBlock(top1, 1, 'rank-1')}
        ${createPodiumBlock(top3, 3, 'rank-3')}
      `;
    }

    // 2. RENDER BEST PLAYER SHOWCASE CARD
    if (el.lbBestPlayerCard) {
      if (top1) {
        const top1Score = Number(top1[scoreKey]) || 0;
        const top1Badges = getUserBadges(top1, true, getUserBadgeStats(top1.id), state.systemOverrides).slice(0, 4);
        const top1BadgesHtml = top1Badges.map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
        const top1NameAttrs = getStyledNameAttrs(top1);

        el.lbBestPlayerCard.innerHTML = `
          <div class="bp-left-col" data-user-id="${top1.id}" title="Xem hồ sơ người dẫn đầu" style="cursor: pointer;">
            <div class="bp-trophy-emblem">
              ${getBestPlayerTrophySvg()}
            </div>
            <div class="bp-text-meta">
              <span class="bp-headline">NGƯỜI XUẤT SẮC NHẤT</span>
              <span class="bp-points-label">ĐIỂM CỐNG HIẾN: <strong class="bp-points-numeral">${top1Score} PTS</strong></span>
            </div>
          </div>
          <div class="bp-name-pill" data-user-id="${top1.id}" title="Bấm xem hồ sơ" style="cursor: pointer;">
            <div style="width: 24px; height: 24px; border-radius: 50%; overflow: hidden; display: flex; flex-shrink: 0;">
              ${renderUserAvatarHtml(top1, 24)}
            </div>
            <span class="bp-name-text ${top1NameAttrs.className}"${top1NameAttrs.styleAttr}>${escapeHTML(top1.name)}</span>
            <span class="lb-row-badges">${top1BadgesHtml}</span>
          </div>
        `;
        el.lbBestPlayerCard.classList.remove('hidden');
      } else {
        el.lbBestPlayerCard.classList.add('hidden');
      }
    }

    // 3. RENDER USER CURRENT STICKY RANK BAR
    if (el.userMyRankBanner) {
      if (state.currentUser) {
        const myRankIndex = sorted.findIndex(u => u.id === state.currentUser.id);
        const myRankNum = myRankIndex !== -1 ? myRankIndex + 1 : '--';
        const formattedMyRank = typeof myRankNum === 'number' && myRankNum < 10 ? `0${myRankNum}` : `${myRankNum}`;
        const myScore = Number(state.currentUser[scoreKey]) || 0;

        if (el.myRankNumber) el.myRankNumber.textContent = `#${formattedMyRank}`;
        if (el.myRankName) {
          el.myRankName.textContent = state.currentUser.name;
          applyStyledNameToElement(el.myRankName, state.currentUser, 'my-rank-name');
        }
        if (el.myRankDetail) {
          el.myRankDetail.textContent = `${myScore} điểm cống hiến · Đã đóng góp ${state.currentUser.wordsAdded || 0} từ`;
        }
      } else {
        if (el.myRankNumber) el.myRankNumber.textContent = '#--';
        if (el.myRankName) {
          el.myRankName.textContent = 'Chưa đăng nhập';
          el.myRankName.className = 'my-rank-name';
          el.myRankName.style.removeProperty('--uname-grad-from');
          el.myRankName.style.removeProperty('--uname-grad-to');
        }
        if (el.myRankDetail) el.myRankDetail.textContent = 'Đăng nhập để nhận điểm và ghi danh bảng vàng';
      }
    }

    // 4. RENDER GLASS RANK LIST TABLE (01, 02, 03...)
    if (el.lbRankListItems) {
      el.lbRankListItems.innerHTML = '';

      if (sorted.length === 0) {
        el.lbRankListItems.innerHTML = `
          <p class="empty-list-notice">Hãy đóng góp từ mới đầu tiên để ghi danh vào bảng vàng!</p>
        `;
        return;
      }

      sorted.forEach((u, index) => {
        const rankPos = index + 1;
        const rankStr = rankPos < 10 ? `0${rankPos}` : `${rankPos}`;
        const isMe = state.currentUser && state.currentUser.id === u.id;
        const badges = getUserBadges(u, rankPos === 1, getUserBadgeStats(u.id), state.systemOverrides);
        const badgesHtml = badges.map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
        const rowNameAttrs = getStyledNameAttrs(u);

        const row = document.createElement('div');
        row.className = `lb-glass-row ${isMe ? 'is-me' : ''}`;
        row.setAttribute('data-user-id', u.id);
        row.setAttribute('title', `Bấm để xem hồ sơ ${escapeHTML(u.name)}`);

        row.innerHTML = `
          <span class="lb-row-rank">${rankStr}</span>
          <div class="lb-row-user-col">
            <div class="lb-row-avatar">${renderUserAvatarHtml(u, 28)}</div>
            <div class="lb-row-name-wrap">
              <span class="lb-row-name ${rowNameAttrs.className}"${rowNameAttrs.styleAttr}>${escapeHTML(u.name)}</span>
              <span class="lb-row-badges">${badgesHtml}</span>
            </div>
          </div>
          <span class="lb-row-points">${Number(u[scoreKey]) || 0} pts</span>
        `;

        el.lbRankListItems.appendChild(row);
      });
    }
  }

  // ==========================================================================
  // USER PROFILE MODAL & FOLLOW ENGINE
  // ==========================================================================
  function openUserProfileModal(userId) {
    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    state.activeViewingUserId = userId;

    if (el.modalProfileAvatar) {
      el.modalProfileAvatar.innerHTML = renderUserAvatarHtml(user, 58);
    }
    if (el.modalProfileName) {
      el.modalProfileName.textContent = user.name;
      applyStyledNameToElement(el.modalProfileName, user, 'up-name');
    }

    // Top 1 user ID hiện tại
    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';
    const sorted = [...state.users].sort((a, b) => (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0));
    const isTop1 = sorted[0] && sorted[0].id === user.id;

    if (el.modalProfileBadges) {
      const badges = getUserBadges(user, isTop1, getUserBadgeStats(user.id), state.systemOverrides);
      el.modalProfileBadges.innerHTML = badges.map(b => renderBadgeSymbolHtml(b)).join('');
    }

    if (el.modalProfileJoined) {
      const joinStr = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '01/01/2025';
      el.modalProfileJoined.textContent = `Gia nhập: ${joinStr}`;
    }

    // Số liệu người theo dõi / đang theo dõi từ bảng follows trên Firebase
    const followerUids = state.followEdges.filter(e => e.targetUid === user.id).map(e => e.followerUid);
    const followingUids = state.followEdges.filter(e => e.followerUid === user.id).map(e => e.targetUid);
    if (el.modalProfileFollowers) el.modalProfileFollowers.textContent = followerUids.length;
    if (el.modalProfileFollowing) el.modalProfileFollowing.textContent = followingUids.length;
    if (el.modalProfilePoints) el.modalProfilePoints.textContent = user.pointsAll || 0;
    if (el.modalProfileWords) el.modalProfileWords.textContent = user.wordsAdded || 0;

    // Nút theo dõi
    if (el.btnToggleFollowUser) {
      const isSelf = state.currentUser && state.currentUser.id === user.id;
      if (isSelf) {
        el.btnToggleFollowUser.textContent = 'Hồ sơ của bạn';
        el.btnToggleFollowUser.classList.add('following');
        el.btnToggleFollowUser.disabled = true;
      } else {
        el.btnToggleFollowUser.disabled = false;
        const isFollowing = Boolean(state.currentUser && followerUids.includes(state.currentUser.id));
        el.btnToggleFollowUser.classList.toggle('following', isFollowing);
        el.btnToggleFollowUser.textContent = isFollowing ? 'Đang theo dõi' : '+ Theo dõi';
      }
    }

    // Nút quản lý của Admin
    if (el.btnAdminEditThisUser) {
      const isAdmin = state.currentUser && state.currentUser.role === 'admin';
      el.btnAdminEditThisUser.classList.toggle('hidden', !isAdmin);
    }

    // Danh sách bài viết của thành viên này
    if (el.modalProfilePostsList) {
      const userPosts = state.threads.filter(t => t.authorId === user.id || (!t.authorId && t.authorName === user.name));
      if (el.modalProfilePostsCount) el.modalProfilePostsCount.textContent = userPosts.length;

      if (userPosts.length === 0) {
        el.modalProfilePostsList.innerHTML = `
          <p class="empty-list-notice">Thành viên này chưa đăng bài viết nào.</p>
        `;
      } else {
        el.modalProfilePostsList.innerHTML = '';
        userPosts.forEach(post => {
          const item = document.createElement('div');
          item.className = 'profile-post-card';
          item.innerHTML = `
            <div class="post-preview-header">
              <span class="post-tag">#${escapeHTML(post.tag)}</span>
              <span class="post-time">${formatRelativeTime(post.createdAt)}</span>
            </div>
            <p class="post-preview-text">${escapeHTML(post.content)}</p>
            <div class="post-preview-stats">
              <span class="post-stat-pill">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                <span>${(post.likes || []).length} thích</span>
              </span>
              <span class="post-stat-pill">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                <span>${(post.replies || []).length} bình luận</span>
              </span>
            </div>
          `;
          item.addEventListener('click', () => {
            closeUserProfileModal();
            switchTab('tab-community');
            setTimeout(() => {
              const targetCard = document.getElementById(`thread-card-${post.id}`);
              if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 300);
          });
          el.modalProfilePostsList.appendChild(item);
        });
      }
    }

    if (el.userProfileModal) el.userProfileModal.classList.remove('hidden');
  }

  function closeUserProfileModal() {
    if (el.userProfileModal) el.userProfileModal.classList.add('hidden');
    state.activeViewingUserId = null;
  }

  async function toggleFollowUser() {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để theo dõi thành viên!', true);
      closeUserProfileModal();
      switchTab('tab-account');
      return;
    }

    const targetUserId = state.activeViewingUserId;
    if (!targetUserId || targetUserId === state.currentUser.id) return;

    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return;

    const isFollowing = state.followEdges.some(
      e => e.followerUid === state.currentUser.id && e.targetUid === target.id
    );

    try {
      await toggleFollowInCloud(state.currentUser.id, target.id, isFollowing);
      showToast(isFollowing ? `Đã hủy theo dõi ${target.name}.` : `Đã theo dõi ${target.name}!`);
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật theo dõi.', true);
    }
  }

  // ==========================================================================
  // ADMIN USER SCORE, BADGES & CONTRIBUTIONS EDIT MODAL
  // ==========================================================================
  function renderMainPresetBadgeOptions() {
    if (!el.selectPresetBadge) return;
    const prev = el.selectPresetBadge.value;
    el.selectPresetBadge.innerHTML = '<option value="">-- Chọn danh hiệu có sẵn --</option>';

    const seen = new Set();
    state.customBadges.forEach(b => {
      const k = b.label.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        const opt = document.createElement('option');
        opt.value = b.label;
        opt.textContent = `[Cloud] ${b.label}`;
        opt.dataset.icon = b.icon;
        opt.dataset.color = b.color;
        if (b.gradientFrom) opt.dataset.gradientFrom = b.gradientFrom;
        if (b.gradientTo) opt.dataset.gradientTo = b.gradientTo;
        if (b.imageUrl) opt.dataset.imageUrl = b.imageUrl;
        el.selectPresetBadge.appendChild(opt);
      }
    });

    PRESET_BADGE_TEMPLATES.forEach(tpl => {
      const k = tpl.label.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        const opt = document.createElement('option');
        opt.value = tpl.label;
        opt.textContent = tpl.label;
        opt.dataset.icon = tpl.icon;
        opt.dataset.color = tpl.color;
        if (tpl.gradientFrom) opt.dataset.gradientFrom = tpl.gradientFrom;
        if (tpl.gradientTo) opt.dataset.gradientTo = tpl.gradientTo;
        el.selectPresetBadge.appendChild(opt);
      }
    });
    el.selectPresetBadge.value = prev;
  }

  function renderMainQuickCloudBadges() {
    if (!el.mainAdminCloudBadgesQuick) return;
    el.mainAdminCloudBadgesQuick.innerHTML = '';

    const items = [
      ...state.customBadges,
      ...PRESET_BADGE_TEMPLATES.filter(t => !state.customBadges.some(c => c.label.toLowerCase() === t.label.toLowerCase())).slice(0, 6)
    ];

    items.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-cloud-badge-btn';
      btn.innerHTML = `${getBadgeVisualHtml(item, 16)}<span>+ ${escapeHTML(item.label)}</span>`;
      btn.addEventListener('click', () => {
        const exists = state.tempEditBadges.some(b => b.label.toLowerCase() === item.label.toLowerCase());
        if (!exists) {
          state.tempEditBadges.push({
            icon: item.icon,
            label: item.label,
            color: item.color,
            ...(item.color === 'gradient' ? {
              gradientFrom: sanitizeHexColor(item.gradientFrom, DEFAULT_GRADIENT_FROM),
              gradientTo: sanitizeHexColor(item.gradientTo, DEFAULT_GRADIENT_TO)
            } : {}),
            ...(item.imageUrl ? { imageUrl: item.imageUrl } : {})
          });
          renderAdminEditBadges();
          showToast(`Đã gắn "${item.label}"!`);
        } else {
          showToast('Thành viên đã có danh hiệu này rồi.');
        }
      });
      el.mainAdminCloudBadgesQuick.appendChild(btn);
    });
  }

  function syncMainBadgeGradVisibility() {
    const isGrad = el.selectBadgeColor?.value === 'gradient';
    el.mainBadgeGradRow?.classList.toggle('hidden', !isGrad);
  }

  function renderMainBadgeImagePreview() {
    const hasImg = Boolean(state.mainUserBadgeImageUrl);
    el.btnClearMainBadgeImg?.classList.toggle('hidden', !hasImg);
    if (!el.mainEditBadgeImgPreview) return;
    if (!hasImg) {
      el.mainEditBadgeImgPreview.classList.add('hidden');
      el.mainEditBadgeImgPreview.innerHTML = '';
    } else {
      el.mainEditBadgeImgPreview.classList.remove('hidden');
      el.mainEditBadgeImgPreview.innerHTML = `${getBadgeVisualHtml({ icon: 'star', color: 'gray', imageUrl: state.mainUserBadgeImageUrl, label: 'Ảnh' }, 18)}<span>Ảnh đã tải</span>`;
    }
  }

  function resetMainBadgeChipEditor() {
    state.editingMainBadgeChipIdx = null;
    state.mainUserBadgeImageUrl = '';
    state.selectedEmblemKey = 'star';
    if (el.mainBadgeEditorTitle) el.mainBadgeEditorTitle.textContent = 'Chọn biểu tượng tự vẽ hoặc tải ảnh huy hiệu:';
    if (el.selectPresetBadge) el.selectPresetBadge.value = '';
    if (el.selectBadgeColor) el.selectBadgeColor.value = 'gray';
    if (el.mainBadgeGradFrom) el.mainBadgeGradFrom.value = DEFAULT_GRADIENT_FROM;
    if (el.mainBadgeGradTo) el.mainBadgeGradTo.value = DEFAULT_GRADIENT_TO;
    if (el.inputCustomBadge) el.inputCustomBadge.value = '';
    if (el.btnAddBadgeToUser) el.btnAddBadgeToUser.textContent = '+ Thêm danh hiệu';
    el.btnCancelMainBadgeEdit?.classList.add('hidden');
    syncMainBadgeGradVisibility();
    renderMainBadgeImagePreview();
    renderAdminEmblemPicker();
  }

  function renderAdminEmblemPicker() {
    if (!el.adminEmblemPicker) return;
    const chosenColor = sanitizeBadgeColor(el.selectBadgeColor?.value, 'gray');
    const gFrom = el.mainBadgeGradFrom?.value || DEFAULT_GRADIENT_FROM;
    const gTo = el.mainBadgeGradTo?.value || DEFAULT_GRADIENT_TO;
    el.adminEmblemPicker.innerHTML = '';

    CUSTOM_BADGE_CATALOG.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `emblem-pick-btn ${state.selectedEmblemKey === item.key && !state.mainUserBadgeImageUrl ? 'active' : ''}`;
      btn.setAttribute('data-emblem-key', item.key);
      btn.setAttribute('title', item.name);
      btn.setAttribute('aria-label', item.name);
      btn.innerHTML = getBadgeEmblemSvg(item.key, chosenColor, 24, gFrom, gTo);
      btn.addEventListener('click', () => {
        state.selectedEmblemKey = item.key;
        state.mainUserBadgeImageUrl = '';
        renderMainBadgeImagePreview();
        renderAdminEmblemPicker();
      });
      el.adminEmblemPicker.appendChild(btn);
    });
  }

  function openAdminEditUserModal(userId) {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới được chỉnh sửa điểm & danh sách!', true);
      return;
    }

    const target = state.users.find(u => u.id === userId);
    if (!target) return;

    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';
    const sorted = [...state.users].sort((a, b) => (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0));
    const isTop1 = sorted[0] && sorted[0].id === target.id;

    state.activeEditingUserId = userId;
    state.tempSuppressedAuto = Array.isArray(target.suppressedAutoBadges) ? [...target.suppressedAutoBadges] : [];
    state.tempEditBadges = getUserBadges(target, isTop1, getUserBadgeStats(target.id), state.systemOverrides).map(b => ({ ...b }));

    if (el.adminEditUserId) el.adminEditUserId.value = target.id;
    if (el.adminEditTargetName) el.adminEditTargetName.textContent = target.name;
    if (el.adminEditMonthLabel) el.adminEditMonthLabel.textContent = getCurrentMonthDisplay();
    if (el.inputEditPointsMonth) el.inputEditPointsMonth.value = String(target.pointsMonth ?? 0);
    if (el.inputEditPointsAll) el.inputEditPointsAll.value = String(target.pointsAll ?? 0);
    if (el.selectEditRole) el.selectEditRole.value = target.role || 'user';

    resetMainBadgeChipEditor();
    renderMainPresetBadgeOptions();
    renderMainQuickCloudBadges();
    renderAdminEditBadges();
    renderAdminUserContributedWords(target);

    if (el.adminUserEditModal) el.adminUserEditModal.classList.remove('hidden');
  }

  function closeAdminEditUserModal() {
    if (el.adminUserEditModal) el.adminUserEditModal.classList.add('hidden');
    state.activeEditingUserId = null;
    state.tempEditBadges = [];
    state.tempSuppressedAuto = [];
    resetMainBadgeChipEditor();
  }

  function renderAdminEditBadges() {
    if (!el.adminEditBadgesContainer) return;
    el.adminEditBadgesContainer.innerHTML = '';

    if (state.tempEditBadges.length === 0) {
      el.adminEditBadgesContainer.innerHTML = '<span style="font-size: 0.74rem; color: var(--text-muted);">(Chưa có danh hiệu)</span>';
      return;
    }

    state.tempEditBadges.forEach((badge, idx) => {
      const chip = document.createElement('span');
      chip.className = 'admin-badge-chip';
      chip.innerHTML = `
        ${getBadgeVisualHtml(badge, 18)}
        <span>${escapeHTML(badge.label)}</span>
        <button type="button" class="btn-edit-badge-chip" data-idx="${idx}" title="Sửa tên / ảnh danh hiệu">✎</button>
        <button type="button" class="btn-remove-badge-chip" data-idx="${idx}" title="Xóa danh hiệu">×</button>
      `;
      chip.querySelector('.btn-edit-badge-chip')?.addEventListener('click', () => {
        state.editingMainBadgeChipIdx = idx;
        state.selectedEmblemKey = badge.icon || 'star';
        state.mainUserBadgeImageUrl = sanitizeDataImageUrl(badge.imageUrl, 120000);
        if (el.mainBadgeEditorTitle) el.mainBadgeEditorTitle.textContent = `Đang sửa danh hiệu: ${badge.label}`;
        if (el.inputCustomBadge) el.inputCustomBadge.value = badge.label;
        if (el.selectBadgeColor) el.selectBadgeColor.value = sanitizeBadgeColor(badge.color, 'gray');
        if (el.mainBadgeGradFrom) el.mainBadgeGradFrom.value = sanitizeHexColor(badge.gradientFrom, DEFAULT_GRADIENT_FROM);
        if (el.mainBadgeGradTo) el.mainBadgeGradTo.value = sanitizeHexColor(badge.gradientTo, DEFAULT_GRADIENT_TO);
        if (el.btnAddBadgeToUser) el.btnAddBadgeToUser.textContent = 'Cập nhật danh hiệu';
        el.btnCancelMainBadgeEdit?.classList.remove('hidden');
        syncMainBadgeGradVisibility();
        renderMainBadgeImagePreview();
        renderAdminEmblemPicker();
        el.inputCustomBadge?.focus();
      });
      chip.querySelector('.btn-remove-badge-chip')?.addEventListener('click', () => {
        const removed = state.tempEditBadges.splice(idx, 1)[0];
        if (removed && removed.autoKey && !state.tempSuppressedAuto.includes(removed.autoKey)) {
          state.tempSuppressedAuto.push(removed.autoKey);
        }
        if (state.editingMainBadgeChipIdx === idx) resetMainBadgeChipEditor();
        renderAdminEditBadges();
      });
      el.adminEditBadgesContainer.appendChild(chip);
    });
  }

  function handleAddBadgeToUser() {
    const preset = el.selectPresetBadge?.value?.trim();
    const custom = el.inputCustomBadge?.value?.trim();
    const badgeLabel = (custom || preset || '').slice(0, 40);
    const chosenColor = sanitizeBadgeColor(el.selectBadgeColor?.value, 'gray');
    const chosenIcon = state.selectedEmblemKey || 'star';
    const gradFrom = sanitizeHexColor(el.mainBadgeGradFrom?.value, DEFAULT_GRADIENT_FROM);
    const gradTo = sanitizeHexColor(el.mainBadgeGradTo?.value, DEFAULT_GRADIENT_TO);

    if (!badgeLabel) {
      showToast('Vui lòng chọn hoặc nhập tên danh hiệu.');
      return;
    }

    const nextBadge = {
      icon: chosenIcon,
      label: badgeLabel,
      color: chosenColor,
      ...(chosenColor === 'gradient' ? { gradientFrom: gradFrom, gradientTo: gradTo } : {}),
      ...(state.mainUserBadgeImageUrl ? { imageUrl: state.mainUserBadgeImageUrl } : {})
    };

    if (state.editingMainBadgeChipIdx !== null && state.tempEditBadges[state.editingMainBadgeChipIdx]) {
      const oldBadge = state.tempEditBadges[state.editingMainBadgeChipIdx];
      if (oldBadge.autoKey && !state.tempSuppressedAuto.includes(oldBadge.autoKey)) {
        state.tempSuppressedAuto.push(oldBadge.autoKey);
      }
      state.tempEditBadges[state.editingMainBadgeChipIdx] = nextBadge;
      renderAdminEditBadges();
      resetMainBadgeChipEditor();
      showToast(`Đã cập nhật danh hiệu "${badgeLabel}".`);
      return;
    }

    const exists = state.tempEditBadges.some(b => b.label.toLowerCase() === badgeLabel.toLowerCase());
    if (!exists) {
      state.tempEditBadges.push(nextBadge);
      const lower = badgeLabel.toLowerCase();
      SYSTEM_DEFAULT_BADGES.forEach(def => {
        if (lower.includes(def.label.toLowerCase())) {
          state.tempSuppressedAuto = state.tempSuppressedAuto.filter(k => k !== def.autoKey);
        }
      });
      renderAdminEditBadges();
      showToast(`Đã thêm danh hiệu "${badgeLabel}".`);
    } else {
      showToast('Thành viên đã có danh hiệu này rồi.');
    }

    resetMainBadgeChipEditor();
  }

  function renderAdminUserContributedWords(targetUser) {
    if (!el.adminUserContributedWords) return;
    el.adminUserContributedWords.innerHTML = '';

    const words = state.customWords.filter(w =>
      w.contributedByUserId === targetUser.id ||
      (!w.contributedByUserId && w.contributedBy === targetUser.name)
    );

    if (el.adminUserWordsCount) el.adminUserWordsCount.textContent = String(words.length);

    if (words.length === 0) {
      el.adminUserContributedWords.innerHTML = '<p class="empty-list-notice">Thành viên này chưa đóng góp từ nào.</p>';
      return;
    }

    words.forEach(w => {
      const row = document.createElement('div');
      row.className = 'admin-word-row';
      row.innerHTML = `
        <span class="admin-word-text"><strong>${escapeHTML(w.tiengViet)}</strong> → ${escapeHTML(w.tiengJrai)}</span>
        <button type="button" class="btn-del-contrib-word" data-word-id="${escapeHTML(w.id)}" title="Admin xóa từ này của thành viên">
          Xóa từ
        </button>
      `;

      row.querySelector('.btn-del-contrib-word')?.addEventListener('click', async () => {
        if (confirm(`Admin xác nhận xóa từ "${w.tiengViet}" của thành viên ${targetUser.name}?`)) {
          try {
            await deleteWordInCloud(w.id, targetUser);
            if (el.inputEditPointsMonth) el.inputEditPointsMonth.value = String(Math.max(0, (Number(targetUser.pointsMonth) || 1) - 1));
            if (el.inputEditPointsAll) el.inputEditPointsAll.value = String(Math.max(0, (Number(targetUser.pointsAll) || 1) - 1));
            showToast(`Đã xóa từ "${w.tiengViet}" và giảm 1 điểm cống hiến cho ${targetUser.name}.`);
          } catch (err) {
            console.error(err);
            showToast('Không thể xóa từ vựng.', true);
          }
        }
      });

      el.adminUserContributedWords.appendChild(row);
    });
  }

  async function handleAdminSaveUser(e) {
    e.preventDefault();

    const userId = state.activeEditingUserId;
    if (!userId) return;

    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    const newPointsMonth = Math.max(0, parseInt(el.inputEditPointsMonth?.value, 10) || 0);
    const newPointsAll = Math.max(0, parseInt(el.inputEditPointsAll?.value, 10) || 0);
    const newRole = el.selectEditRole?.value === 'admin' ? 'admin' : 'user';
    const customBadges = state.tempEditBadges
      .filter(b => !b.isAuto)
      .map(b => ({
        icon: b.icon,
        label: b.label,
        color: b.color,
        ...(b.color === 'gradient' ? {
          gradientFrom: sanitizeHexColor(b.gradientFrom, DEFAULT_GRADIENT_FROM),
          gradientTo: sanitizeHexColor(b.gradientTo, DEFAULT_GRADIENT_TO)
        } : {}),
        ...(b.imageUrl ? { imageUrl: b.imageUrl } : {})
      }));

    try {
      await adminUpdateUserInCloud(userId, {
        pointsMonth: newPointsMonth,
        pointsAll: newPointsAll,
        role: newRole,
        badges: customBadges,
        suppressedAutoBadges: [...state.tempSuppressedAuto]
      });
      closeAdminEditUserModal();
      showToast(`Đã cập nhật điểm & danh hiệu cho ${user.name}!`);
    } catch (err) {
      console.error(err);
      showToast('Không thể lưu thay đổi lên Firebase.', true);
    }
  }

  // ==========================================================================
  // PROFILE CUSTOMIZATION MODAL (AVATAR, DISPLAY NAME, NITRO FONTS, 2-COLOR GRADIENT)
  // ==========================================================================
  function getProfileCustomizePermissions() {
    const badgeCount = getCurrentUserBadgeCount();
    const unlockedEffects = hasUnlockedProfileEffects(state.currentUser, badgeCount);
    const unlockedMilestone = canCustomizeMilestoneBadge(state.currentUser);
    return { badgeCount, unlockedEffects, unlockedMilestone };
  }

  function renderCustMilestoneBadgePreview() {
    if (!el.custMilestoneBadgePreview) return;
    el.custMilestoneBadgePreview.innerHTML = getBadgeVisualHtml({
      icon: 'book',
      color: 'gradient',
      gradientFrom: state.custDraft.badgeGradientFrom,
      gradientTo: state.custDraft.badgeGradientTo,
      label: 'Người đóng góp (100+ từ)'
    }, 28);
  }

  function renderCustPreview() {
    if (el.custPreviewAvatar) {
      el.custPreviewAvatar.innerHTML = renderUserAvatarHtml({
        name: state.custDraft.name || 'Thành viên',
        avatarUrl: state.custDraft.avatarUrl
      }, 56);
    }
    if (el.custPreviewName) {
      el.custPreviewName.textContent = state.custDraft.name || 'Tên người dùng';
      applyStyledNameToElement(el.custPreviewName, state.custDraft, 'cust-preview-name');
    }
  }

  function renderCustFontPicker() {
    if (!el.custFontPicker) return;
    const { badgeCount, unlockedEffects } = getProfileCustomizePermissions();
    el.custFontPicker.innerHTML = '';
    NAME_FONTS.forEach(f => {
      const isLocked = !unlockedEffects && f.key !== 'default';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cust-font-chip uname-font-${f.key} ${state.custDraft.nameFont === f.key ? 'active' : ''} ${isLocked ? 'is-locked' : ''}`;
      btn.innerHTML = `
        <div style="display:flex;align-items:center;gap:6px;width:100%;">
          <span>${escapeHTML(f.label)}</span>
          ${isLocked ? `<span class="lock-badge-mini">Cần ${PROFILE_STYLE_REQUIRED_BADGES}+ danh hiệu</span>` : ''}
        </div>
        <span class="cust-font-sub">${escapeHTML(f.nitroNote)}</span>
      `;
      btn.addEventListener('click', () => {
        if (isLocked) {
          showToast(`Cần từ ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu trở lên để đổi font chữ (bạn hiện có ${badgeCount}/${PROFILE_STYLE_REQUIRED_BADGES}).`, true);
          return;
        }
        state.custDraft.nameFont = f.key;
        renderCustFontPicker();
        renderCustPreview();
      });
      el.custFontPicker.appendChild(btn);
    });
  }

  function renderCustGradPresets() {
    if (!el.custGradPresets) return;
    el.custGradPresets.innerHTML = '';
    DISCORD_GRADIENT_PRESETS.forEach(preset => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cust-grad-preset-btn';
      btn.innerHTML = `<span class="swatch-dot" style="background: linear-gradient(135deg, ${preset.from}, ${preset.to});"></span><span>${escapeHTML(preset.label)}</span>`;
      btn.addEventListener('click', () => {
        state.custDraft.nameGradientFrom = preset.from;
        state.custDraft.nameGradientTo = preset.to;
        if (el.custGradFrom) el.custGradFrom.value = preset.from;
        if (el.custGradTo) el.custGradTo.value = preset.to;
        renderCustColorPicker();
        renderCustPreview();
      });
      el.custGradPresets.appendChild(btn);
    });
  }

  function renderCustColorPicker() {
    if (!el.custColorPicker) return;
    const { badgeCount, unlockedEffects } = getProfileCustomizePermissions();
    el.custColorPicker.innerHTML = '';
    NAME_COLORS.forEach(c => {
      const isGradientChoice = c.key === 'gradient-sunset' || c.key === 'gradient-ocean' || c.key === 'custom-gradient';
      const isLocked = !unlockedEffects && isGradientChoice;
      const swatchBg = c.key === 'custom-gradient'
        ? `linear-gradient(135deg, ${state.custDraft.nameGradientFrom}, ${state.custDraft.nameGradientTo})`
        : c.swatch;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cust-color-swatch ${state.custDraft.nameColor === c.key ? 'active' : ''} ${isLocked ? 'is-locked' : ''}`;
      btn.innerHTML = `
        <span class="swatch-dot" style="background: ${swatchBg};"></span>
        <span>${escapeHTML(c.label)}</span>
        ${isLocked ? `<span class="lock-badge-mini">3+ DH</span>` : ''}
      `;
      btn.addEventListener('click', () => {
        if (isLocked) {
          showToast(`Cần từ ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu trở lên để dùng tên chuyển màu (bạn hiện có ${badgeCount}/${PROFILE_STYLE_REQUIRED_BADGES}).`, true);
          return;
        }
        state.custDraft.nameColor = c.key;
        renderCustColorPicker();
        renderCustPreview();
      });
      el.custColorPicker.appendChild(btn);
    });
    if (el.custGradRow) {
      el.custGradRow.classList.toggle('hidden', !unlockedEffects || state.custDraft.nameColor !== 'custom-gradient');
    }
  }

  function openProfileCustomizeModal() {
    if (!state.currentUser) return;
    const { badgeCount, unlockedEffects, unlockedMilestone } = getProfileCustomizePermissions();
    const rawFont = sanitizeNameFont(state.currentUser.nameFont);
    const rawColor = sanitizeNameColor(state.currentUser.nameColor);
    const isGrad = rawColor === 'gradient-sunset' || rawColor === 'gradient-ocean' || rawColor === 'custom-gradient';

    state.custDraft = {
      name: state.currentUser.name || '',
      avatarUrl: sanitizeDataImageUrl(state.currentUser.avatarUrl, 200000),
      nameFont: unlockedEffects ? rawFont : 'default',
      nameColor: unlockedEffects || !isGrad ? rawColor : 'default',
      nameGradientFrom: sanitizeHexColor(state.currentUser.nameGradientFrom, DEFAULT_GRADIENT_FROM),
      nameGradientTo: sanitizeHexColor(state.currentUser.nameGradientTo, DEFAULT_GRADIENT_TO),
      badgeGradientFrom: sanitizeHexColor(state.currentUser.badgeGradientFrom, DEFAULT_GRADIENT_FROM),
      badgeGradientTo: sanitizeHexColor(state.currentUser.badgeGradientTo, DEFAULT_GRADIENT_TO)
    };
    if (el.inputCustDisplayName) el.inputCustDisplayName.value = state.custDraft.name;
    if (el.custGradFrom) el.custGradFrom.value = state.custDraft.nameGradientFrom;
    if (el.custGradTo) el.custGradTo.value = state.custDraft.nameGradientTo;
    if (el.custBadgeGradFrom) el.custBadgeGradFrom.value = state.custDraft.badgeGradientFrom;
    if (el.custBadgeGradTo) el.custBadgeGradTo.value = state.custDraft.badgeGradientTo;

    if (el.custUnlockNotice) {
      if (!unlockedEffects) {
        el.custUnlockNotice.textContent = `Bạn hiện có ${badgeCount}/${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu. Đạt từ ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu trở lên để mở khóa kiểu chữ (Font) và tên chuyển màu!`;
        el.custUnlockNotice.classList.remove('hidden');
      } else {
        el.custUnlockNotice.classList.add('hidden');
      }
    }
    if (el.custMilestoneBadgeBox) {
      el.custMilestoneBadgeBox.classList.toggle('hidden', !unlockedMilestone);
      if (unlockedMilestone) renderCustMilestoneBadgePreview();
    }

    renderCustFontPicker();
    renderCustGradPresets();
    renderCustColorPicker();
    renderCustPreview();
    el.profileCustomizeModal?.classList.remove('hidden');
  }

  function closeProfileCustomizeModal() {
    el.profileCustomizeModal?.classList.add('hidden');
  }

  async function handleSaveProfileCustomize(e) {
    e.preventDefault();
    if (!state.currentUser) return;
    const nameCheck = validateDisplayName(el.inputCustDisplayName?.value || '');
    if (!nameCheck.valid) {
      showToast(nameCheck.error || 'Tên hiển thị không hợp lệ.', true);
      return;
    }
    const { unlockedEffects, unlockedMilestone } = getProfileCustomizePermissions();
    try {
      await updateOwnProfileInCloud(
        state.currentUser.id,
        {
          name: nameCheck.name,
          avatarUrl: state.custDraft.avatarUrl,
          nameFont: unlockedEffects ? state.custDraft.nameFont : 'default',
          nameColor: unlockedEffects ? state.custDraft.nameColor : (
            state.custDraft.nameColor === 'gradient-sunset' ||
            state.custDraft.nameColor === 'gradient-ocean' ||
            state.custDraft.nameColor === 'custom-gradient'
              ? 'default'
              : state.custDraft.nameColor
          ),
          nameGradientFrom: state.custDraft.nameGradientFrom,
          nameGradientTo: state.custDraft.nameGradientTo,
          ...(unlockedMilestone ? {
            badgeGradientFrom: state.custDraft.badgeGradientFrom,
            badgeGradientTo: state.custDraft.badgeGradientTo
          } : {})
        },
        { unlockedEffects, unlockedMilestoneBadge: unlockedMilestone }
      );
      closeProfileCustomizeModal();
      showToast('Đã lưu tùy chỉnh hồ sơ lên Firebase!');
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể lưu hồ sơ.'), true);
    }
  }

  function initUserProfileAndAdminEdit() {
    // User profile modal listeners
    el.btnCloseProfileModal?.addEventListener('click', closeUserProfileModal);
    el.userProfileModal?.addEventListener('click', (e) => {
      if (e.target === el.userProfileModal) closeUserProfileModal();
    });
    el.btnToggleFollowUser?.addEventListener('click', toggleFollowUser);
    el.btnAdminEditThisUser?.addEventListener('click', () => {
      if (state.activeViewingUserId) {
        closeUserProfileModal();
        openAdminEditUserModal(state.activeViewingUserId);
      }
    });

    // Profile customization modal listeners
    el.btnOpenProfileCustomize?.addEventListener('click', openProfileCustomizeModal);
    el.btnCloseCustModal?.addEventListener('click', closeProfileCustomizeModal);
    el.btnCancelCust?.addEventListener('click', closeProfileCustomizeModal);
    el.profileCustomizeModal?.addEventListener('click', (e) => {
      if (e.target === el.profileCustomizeModal) closeProfileCustomizeModal();
    });
    el.inputCustDisplayName?.addEventListener('input', (e) => {
      state.custDraft.name = e.target.value;
      renderCustPreview();
    });
    el.custGradFrom?.addEventListener('input', (e) => {
      state.custDraft.nameGradientFrom = sanitizeHexColor(e.target.value, DEFAULT_GRADIENT_FROM);
      renderCustColorPicker();
      renderCustPreview();
    });
    el.custGradTo?.addEventListener('input', (e) => {
      state.custDraft.nameGradientTo = sanitizeHexColor(e.target.value, DEFAULT_GRADIENT_TO);
      renderCustColorPicker();
      renderCustPreview();
    });
    el.custBadgeGradFrom?.addEventListener('input', (e) => {
      state.custDraft.badgeGradientFrom = sanitizeHexColor(e.target.value, DEFAULT_GRADIENT_FROM);
      renderCustMilestoneBadgePreview();
    });
    el.custBadgeGradTo?.addEventListener('input', (e) => {
      state.custDraft.badgeGradientTo = sanitizeHexColor(e.target.value, DEFAULT_GRADIENT_TO);
      renderCustMilestoneBadgePreview();
    });
    el.btnResetMilestoneColors?.addEventListener('click', () => {
      state.custDraft.badgeGradientFrom = DEFAULT_GRADIENT_FROM;
      state.custDraft.badgeGradientTo = DEFAULT_GRADIENT_TO;
      if (el.custBadgeGradFrom) el.custBadgeGradFrom.value = DEFAULT_GRADIENT_FROM;
      if (el.custBadgeGradTo) el.custBadgeGradTo.value = DEFAULT_GRADIENT_TO;
      renderCustMilestoneBadgePreview();
    });
    el.inputCustAvatarFile?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        state.custDraft.avatarUrl = await compressImageFileToDataUrl(file, 160, 0.8);
        renderCustPreview();
        showToast('Đã chọn ảnh đại diện mới! Bấm "Lưu hồ sơ" để áp dụng.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể xử lý ảnh.', true);
      } finally {
        e.target.value = '';
      }
    });
    el.btnCustResetAvatar?.addEventListener('click', () => {
      state.custDraft.avatarUrl = '';
      renderCustPreview();
    });
    el.formProfileCustomize?.addEventListener('submit', handleSaveProfileCustomize);

    // Admin user edit modal listeners
    el.btnCloseEditModal?.addEventListener('click', closeAdminEditUserModal);
    el.btnCancelUserEdit?.addEventListener('click', closeAdminEditUserModal);
    el.adminUserEditModal?.addEventListener('click', (e) => {
      if (e.target === el.adminUserEditModal) closeAdminEditUserModal();
    });
    el.selectBadgeColor?.addEventListener('change', () => {
      syncMainBadgeGradVisibility();
      renderAdminEmblemPicker();
    });
    el.mainBadgeGradFrom?.addEventListener('input', renderAdminEmblemPicker);
    el.mainBadgeGradTo?.addEventListener('input', renderAdminEmblemPicker);
    el.selectPresetBadge?.addEventListener('change', (e) => {
      const opt = e.target.selectedOptions?.[0];
      if (!opt || !opt.value) return;
      if (opt.dataset.icon) state.selectedEmblemKey = opt.dataset.icon;
      if (opt.dataset.color && el.selectBadgeColor) {
        el.selectBadgeColor.value = sanitizeBadgeColor(opt.dataset.color, 'gray');
      }
      if (opt.dataset.gradientFrom && el.mainBadgeGradFrom) {
        el.mainBadgeGradFrom.value = sanitizeHexColor(opt.dataset.gradientFrom, DEFAULT_GRADIENT_FROM);
      }
      if (opt.dataset.gradientTo && el.mainBadgeGradTo) {
        el.mainBadgeGradTo.value = sanitizeHexColor(opt.dataset.gradientTo, DEFAULT_GRADIENT_TO);
      }
      state.mainUserBadgeImageUrl = opt.dataset.imageUrl || '';
      syncMainBadgeGradVisibility();
      renderMainBadgeImagePreview();
      renderAdminEmblemPicker();
    });
    el.mainEditBadgeImageFile?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        state.mainUserBadgeImageUrl = await compressImageFileToDataUrl(file, 64, 0.85);
        renderMainBadgeImagePreview();
        renderAdminEmblemPicker();
        showToast('Đã tải ảnh cho danh hiệu!');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể xử lý ảnh.', true);
      } finally {
        e.target.value = '';
      }
    });
    el.btnClearMainBadgeImg?.addEventListener('click', () => {
      state.mainUserBadgeImageUrl = '';
      renderMainBadgeImagePreview();
      renderAdminEmblemPicker();
    });
    el.btnCancelMainBadgeEdit?.addEventListener('click', resetMainBadgeChipEditor);
    el.btnAddBadgeToUser?.addEventListener('click', handleAddBadgeToUser);
    el.formAdminEditUser?.addEventListener('submit', handleAdminSaveUser);

    // Stepper buttons (-5, -1, +1, +5) for Leaderboard points
    el.formAdminEditUser?.querySelectorAll('.btn-score-step').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const delta = parseInt(btn.getAttribute('data-delta'), 10) || 0;
        const input = targetId ? document.getElementById(targetId) : null;
        if (!input) return;
        const current = Math.max(0, parseInt(input.value, 10) || 0);
        input.value = String(Math.max(0, current + delta));
      });
    });

    // Global click delegation for [data-user-id] and [data-badge-title]
    document.addEventListener('click', (e) => {
      const badgeEl = e.target.closest('.badge-symbol-only[data-badge-title]');
      if (badgeEl) {
        const title = badgeEl.getAttribute('data-badge-title');
        if (title) {
          e.stopPropagation();
          showToast(`Danh hiệu: ${title}`);
          return;
        }
      }

      const trigger = e.target.closest('[data-user-id]');
      if (trigger) {
        if (e.target.closest('button:not([data-user-id]), a')) return;
        const uId = trigger.getAttribute('data-user-id');
        if (uId) {
          openUserProfileModal(uId);
        }
      }
    });
  }

  // ==========================================================================
  // ADMIN SYSTEM TOOLS (User Management, Backup & Restore JSON)
  // ==========================================================================
  function initAdminTools() {
    // Open user manager
    el.btnOpenUserManager?.addEventListener('click', openUserManagerModal);
    el.btnCloseUserModal?.addEventListener('click', () => {
      if (el.adminUserModal) el.adminUserModal.classList.add('hidden');
    });
    el.adminUserModal?.addEventListener('click', (e) => {
      if (e.target === el.adminUserModal) el.adminUserModal.classList.add('hidden');
    });

    // Reset monthly leaderboard points
    el.btnAdminResetMonth?.addEventListener('click', async () => {
      if (!state.currentUser || state.currentUser.role !== 'admin') return;
      if (confirm('Đặt lại điểm tháng của toàn bộ thành viên về 0? (Điểm vĩnh viễn được giữ nguyên)')) {
        try {
          await adminResetMonthlyPointsInCloud(state.users);
          if (el.adminUserModal && !el.adminUserModal.classList.contains('hidden')) {
            openUserManagerModal();
          }
          showToast('Đã đặt lại điểm tháng của toàn bộ bảng xếp hạng về 0.');
        } catch (err) {
          console.error(err);
          showToast('Không thể đặt lại điểm tháng.', true);
        }
      }
    });

    // Export JSON Backup
    el.btnExportBackupJson?.addEventListener('click', exportBackupJSON);

    // Import JSON Backup
    el.inputImportBackupFile?.addEventListener('change', handleImportBackupJSON);

    // Quick Bulk Badge Actions in Main User Manager Modal
    el.mainBulkSelectAllCb?.addEventListener('change', (e) => {
      const checked = e.target.checked;
      state.users.forEach(u => {
        if (checked) state.mainSelectedUserIds.add(u.id);
        else state.mainSelectedUserIds.delete(u.id);
      });
      openUserManagerModal();
    });

    el.btnMainBulkApply?.addEventListener('click', async () => {
      if (!state.currentUser || state.currentUser.role !== 'admin') return;
      const targets = state.users.filter(u => state.mainSelectedUserIds.has(u.id));
      if (targets.length === 0) {
        showToast('Vui lòng chọn ít nhất 1 thành viên.', true);
        return;
      }
      const label = (el.mainBulkBadgeInput?.value || '').trim().slice(0, 40);
      if (!label) {
        showToast('Vui lòng nhập tên danh hiệu muốn tặng chung.', true);
        el.mainBulkBadgeInput?.focus();
        return;
      }
      const color = sanitizeBadgeColor(el.mainBulkBadgeColor?.value, 'gray');
      const btn = el.btnMainBulkApply;
      if (btn) btn.disabled = true;
      try {
        const res = await adminBulkUpdateUsersInCloud(
          targets,
          {
            addBadge: {
              icon: 'star',
              label,
              color
            }
          },
          state.currentUser.id
        );
        if (el.mainBulkBadgeInput) el.mainBulkBadgeInput.value = '';
        state.mainSelectedUserIds.clear();
        openUserManagerModal();
        showToast(`Đã tặng danh hiệu "${label}" cho ${res.updatedCount} thành viên!`);
      } catch (err) {
        console.error(err);
        showToast('Không thể tặng danh hiệu hàng loạt.', true);
      } finally {
        syncMainBulkToolbarState();
      }
    });
  }

  function syncMainBulkToolbarState(listUsers = state.users) {
    const count = state.mainSelectedUserIds.size;
    if (el.mainBulkSelectedCount) el.mainBulkSelectedCount.textContent = `Đã chọn: ${count}`;
    if (el.btnMainBulkApply) el.btnMainBulkApply.disabled = count === 0;
    if (el.mainBulkSelectAllCb) {
      const allSel = listUsers.length > 0 && listUsers.every(u => state.mainSelectedUserIds.has(u.id));
      const someSel = listUsers.some(u => state.mainSelectedUserIds.has(u.id));
      el.mainBulkSelectAllCb.checked = allSel;
      el.mainBulkSelectAllCb.indeterminate = !allSel && someSel;
    }
  }

  function openUserManagerModal() {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới được mở tính năng này!', true);
      return;
    }

    if (!el.adminUserListContainer) return;
    el.adminUserListContainer.innerHTML = '';

    const validIds = new Set(state.users.map(u => u.id));
    state.mainSelectedUserIds.forEach(id => {
      if (!validIds.has(id)) state.mainSelectedUserIds.delete(id);
    });

    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';
    const sortedUsers = [...state.users].sort((a, b) => (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0));
    syncMainBulkToolbarState(sortedUsers);

    sortedUsers.forEach((user, idx) => {
      const row = document.createElement('div');
      row.className = 'user-item-row';
      const isSelf = user.id === state.currentUser.id;
      const isChecked = state.mainSelectedUserIds.has(user.id);
      const crown = user.role === 'admin'
        ? renderBadgeSymbolHtml({ icon: 'crown', label: 'Quản trị viên (Admin)', color: 'gold' }, 'sm')
        : '<span class="role-tag">Thành viên</span>';

      const rowNameAttrs = getStyledNameAttrs(user);
      row.innerHTML = `
        <div class="user-row-check-wrap">
          <input type="checkbox" class="main-user-select-cb" ${isChecked ? 'checked' : ''} aria-label="Chọn ${escapeHTML(user.name)}" />
          <div class="user-meta-left" data-user-id="${user.id}" title="Xem hồ sơ" style="cursor: pointer;">
            <div class="user-row-name">#${idx + 1} <span class="${rowNameAttrs.className}"${rowNameAttrs.styleAttr}>${escapeHTML(user.name)}</span> ${crown}</div>
            <span class="user-row-stats">Điểm tháng: ${user.pointsMonth || 0} · Vĩnh viễn: ${user.pointsAll || 0} · ${user.wordsAdded || 0} từ</span>
          </div>
        </div>
        <div class="user-row-actions">
          <button class="btn-user-action-sm edit" data-action="edit-user" title="Sửa điểm, danh hiệu & từ">
            ${getPencilSvg(12)}
            <span>Sửa BXH</span>
          </button>
          ${!isSelf ? `
            <button class="btn-user-action-sm ${user.role === 'admin' ? '' : 'promote'}" data-action="toggle-admin">
              ${user.role === 'admin' ? 'Gỡ Admin' : 'Làm Admin'}
            </button>
            <button class="btn-user-action-sm danger" data-action="delete-user">
              Xóa
            </button>
          ` : '<span style="font-size: 0.72rem; color: var(--text-muted);">(Tài khoản của bạn)</span>'}
        </div>
      `;

      const cb = row.querySelector('.main-user-select-cb');
      cb?.addEventListener('change', () => {
        if (cb.checked) state.mainSelectedUserIds.add(user.id);
        else state.mainSelectedUserIds.delete(user.id);
        syncMainBulkToolbarState(sortedUsers);
      });

      row.querySelector('[data-action="edit-user"]')?.addEventListener('click', () => {
        if (el.adminUserModal) el.adminUserModal.classList.add('hidden');
        openAdminEditUserModal(user.id);
      });

      if (!isSelf) {
        row.querySelector('[data-action="toggle-admin"]')?.addEventListener('click', async () => {
          const nextRole = user.role === 'admin' ? 'user' : 'admin';
          try {
            await adminUpdateUserInCloud(user.id, {
              pointsMonth: user.pointsMonth || 0,
              pointsAll: user.pointsAll || 0,
              role: nextRole,
              badges: (user.badges || []).filter(b => !b.isAuto),
              suppressedAutoBadges: user.suppressedAutoBadges || []
            });
            showToast(`Đã cập nhật quyền của ${user.name}`);
            openUserManagerModal();
          } catch (err) {
            console.error(err);
            showToast('Không thể cập nhật quyền.', true);
          }
        });

        row.querySelector('[data-action="delete-user"]')?.addEventListener('click', async () => {
          if (confirm(`Xác nhận xóa tài khoản "${user.name}"?`)) {
            try {
              await adminDeleteUserInCloud(user.id);
              state.mainSelectedUserIds.delete(user.id);
              showToast(`Đã xóa tài khoản "${user.name}".`);
              openUserManagerModal();
            } catch (err) {
              console.error(err);
              showToast('Không thể xóa tài khoản.', true);
            }
          }
        });
      }

      el.adminUserListContainer.appendChild(row);
    });

    if (el.adminUserModal) el.adminUserModal.classList.remove('hidden');
  }

  // Sao lưu toàn bộ dữ liệu Cloud ra file JSON
  function exportBackupJSON() {
    const backupData = {
      appName: 'JraiFast',
      version: '3.0.0',
      exportDate: new Date().toISOString(),
      users: state.users,
      threads: state.threads,
      customWords: state.customWords
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', url);
    dlAnchorElem.setAttribute('download', `jraifast_backup_${Date.now()}.json`);
    dlAnchorElem.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống file sao lưu JSON từ Firebase!');
  }

  // Khôi phục dữ liệu từ file JSON lên Firebase
  function handleImportBackupJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function (event) {
      try {
        const imported = JSON.parse(event.target.result);
        const res = await migrateLegacyDataToCloud({
          users: Array.isArray(imported.users) ? imported.users : [],
          threads: Array.isArray(imported.threads) ? imported.threads : [],
          customWords: Array.isArray(imported.customWords) ? imported.customWords : []
        });
        showToast(`Đã nạp lên Firebase: ${res.usersCount} thành viên, ${res.wordsCount} từ, ${res.threadsCount} bài!`);
      } catch (err) {
        console.error('Lỗi nhập backup:', err);
        showToast('File JSON không hợp lệ hoặc bị lỗi khi đồng bộ!', true);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  // ==========================================================================
  // DATA LOADING & FIREBASE CUSTOM WORDS SUBSCRIPTION
  // ==========================================================================
  function loadCustomWords() {
    subscribeCustomWords(words => {
      state.customWords = words;
      mergeDictionaries();
    });
  }

  function mergeDictionaries() {
    const approvedWords = state.customWords.filter(w => w.status !== 'pending' && w.status !== 'rejected');
    state.dictionary = [...state.baseDictionary, ...approvedWords];
    if (el.statBadge) {
      el.statBadge.textContent = `${state.dictionary.length} từ vựng`;
    }
    renderUserWordsList();
    renderBrowseList();
    updateAdminPendingNavDot();
  }

  async function loadDictionaryData() {
    try {
      if (el.statBadge) el.statBadge.textContent = 'Đang tải...';
      let response = await fetch('./dictionary.json');
      if (!response.ok) {
        response = await fetch('/dictionary.json');
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rawData = await response.json();

      state.baseDictionary = rawData.map(item => ({
        id: item.id,
        tiengViet: cleanString(item.tiengViet),
        tiengJrai: cleanString(item.tiengJrai),
        loaiTu: cleanString(item.loaiTu) || 'Từ vựng',
        viDuViet: cleanString(item.viDuViet),
        viDuJrai: cleanString(item.viDuJrai),
        amThanhViet: cleanString(item.amThanhViet),
        amThanhJrai: cleanString(item.amThanhJrai)
      }));

      loadCustomWords();
      mergeDictionaries();
    } catch (err) {
      console.error('Lỗi nạp dictionary.json:', err);
      if (el.statBadge) el.statBadge.textContent = 'Không tải được file';
      showToast('Không thể tải dictionary.json.');
    }
  }

  // ==========================================================================
  // AUDIO PRONUNCIATION
  // ==========================================================================
  function pronounce(text, audioUrl, lang = 'vi-VN', buttonEl = null) {
    if (!text && !audioUrl) return;

    if (buttonEl) {
      buttonEl.classList.add('speaking');
      setTimeout(() => buttonEl.classList.remove('speaking'), 1200);
    }

    if (audioUrl && typeof audioUrl === 'string' && audioUrl.trim().length > 0) {
      const cleanAudioUrl = audioUrl.trim();
      if (/^https?:\/\//i.test(cleanAudioUrl) || cleanAudioUrl.startsWith('/')) {
        try {
          const audio = new Audio(cleanAudioUrl);
          audio.play().catch(() => {
            speakWithWebSpeech(text, lang);
          });
          return;
        } catch (e) {
          // fallback
        }
      }
    }

    speakWithWebSpeech(text, lang);
  }

  function speakWithWebSpeech(text, lang) {
    if (!('speechSynthesis' in window)) {
      showToast('Trình duyệt chưa hỗ trợ bộ tổng hợp giọng nói.');
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.92;
      utterance.pitch = 1.0;
      utterance.lang = lang === 'vi-VN' ? 'vi-VN' : 'vi-VN';
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Speech error:', err);
    }
  }

  // ==========================================================================
  // SEARCH & TRANSLATION ENGINE (Debounced & Anti-Lag)
  // ==========================================================================
  function normalizeSearchText(str) {
    if (!str) return '';
    return str
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function performSearch(query) {
    const rawQuery = cleanString(query);
    if (!rawQuery) {
      el.resultPlaceholder?.classList.remove('hidden');
      el.detailedResultCard?.classList.add('hidden');
      el.suggestionsBox?.classList.add('hidden');
      el.btnClearSearch?.classList.add('hidden');
      el.btnSpeakSource?.classList.add('hidden');
      state.currentMatchedWord = null;
      return;
    }

    el.btnClearSearch?.classList.remove('hidden');
    el.btnSpeakSource?.classList.remove('hidden');

    const cleanQ = rawQuery.toLowerCase();
    const normalizedQ = normalizeSearchText(cleanQ);

    const isViToJrai = state.direction === 'vi-jrai';
    const sourceKey = isViToJrai ? 'tiengViet' : 'tiengJrai';
    const targetKey = isViToJrai ? 'tiengJrai' : 'tiengViet';

    const exactMatches = [];
    const startsWithMatches = [];
    const containsMatches = [];

    state.dictionary.forEach(item => {
      const sourceVal = (item[sourceKey] || '').toLowerCase();
      const normSourceVal = normalizeSearchText(sourceVal);
      const targetVal = (item[targetKey] || '').toLowerCase();
      const normTargetVal = normalizeSearchText(targetVal);

      if (sourceVal === cleanQ || normSourceVal === normalizedQ) {
        exactMatches.push(item);
      } else if (sourceVal.startsWith(cleanQ) || normSourceVal.startsWith(normalizedQ)) {
        startsWithMatches.push(item);
      } else if (
        sourceVal.includes(cleanQ) ||
        normSourceVal.includes(normalizedQ) ||
        targetVal.includes(cleanQ) ||
        normTargetVal.includes(normalizedQ)
      ) {
        containsMatches.push(item);
      }
    });

    const allMatches = [...exactMatches, ...startsWithMatches, ...containsMatches];

    if (allMatches.length > 0) {
      displayDetailedResult(allMatches[0]);
      displaySuggestions(allMatches.slice(1, 7));
    } else {
      displayNotFound(rawQuery);
    }
  }

  const debouncedSearch = debounce(performSearch, 180);

  function updateFavButtonState() {
    if (!el.btnFavTarget) return;
    const word = state.currentMatchedWord;
    if (!word || !state.currentUser) {
      el.btnFavTarget.classList.remove('fav-active');
      el.btnFavTarget.setAttribute('aria-pressed', 'false');
      return;
    }
    const cleanId = sanitizeId(String(word.id || word.tiengViet), 'fav');
    const isFav = state.favoriteWordIds.includes(cleanId);
    el.btnFavTarget.classList.toggle('fav-active', isFav);
    el.btnFavTarget.setAttribute('aria-pressed', isFav ? 'true' : 'false');
  }

  function displayDetailedResult(wordObj) {
    state.currentMatchedWord = wordObj;
    el.resultPlaceholder?.classList.add('hidden');
    el.detailedResultCard?.classList.remove('hidden');

    const isViToJrai = state.direction === 'vi-jrai';
    const targetText = isViToJrai ? wordObj.tiengJrai : wordObj.tiengViet;
    const sourceText = isViToJrai ? wordObj.tiengViet : wordObj.tiengJrai;
    const targetExample = isViToJrai ? wordObj.viDuJrai : wordObj.viDuViet;
    const sourceExample = isViToJrai ? wordObj.viDuViet : wordObj.viDuJrai;

    if (el.resultPartOfSpeech) el.resultPartOfSpeech.textContent = wordObj.loaiTu || 'Từ vựng';
    if (el.resultTargetWord) el.resultTargetWord.textContent = targetText;
    if (el.resultSourceWord) el.resultSourceWord.textContent = `Nghĩa gốc: ${sourceText}`;

    if (targetExample || sourceExample) {
      el.resultExampleBox?.classList.remove('hidden');
      if (el.resultExampleTarget) el.resultExampleTarget.textContent = targetExample || '';
      if (el.resultExampleSource) el.resultExampleSource.textContent = sourceExample || '';
    } else {
      el.resultExampleBox?.classList.add('hidden');
    }

    updateFavButtonState();
  }

  function displayNotFound(query) {
    state.currentMatchedWord = null;
    updateFavButtonState();
    el.resultPlaceholder?.classList.add('hidden');
    el.detailedResultCard?.classList.remove('hidden');

    if (el.resultPartOfSpeech) el.resultPartOfSpeech.textContent = 'Chưa có trong từ điển';
    if (el.resultTargetWord) el.resultTargetWord.textContent = '—';
    if (el.resultSourceWord) {
      el.resultSourceWord.textContent = `Chưa có dữ liệu cho "${query}". Bạn có thể thêm từ này tại mục "Tài khoản / Đóng góp".`;
    }
    el.resultExampleBox?.classList.add('hidden');
    el.suggestionsBox?.classList.add('hidden');
  }

  function displaySuggestions(items) {
    if (!items || items.length === 0) {
      el.suggestionsBox?.classList.add('hidden');
      return;
    }

    el.suggestionsBox?.classList.remove('hidden');
    if (el.suggestionsCount) el.suggestionsCount.textContent = items.length;
    if (el.suggestionsList) {
      el.suggestionsList.innerHTML = '';
      const isViToJrai = state.direction === 'vi-jrai';

      items.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'suggestion-item';
        const term = isViToJrai ? item.tiengViet : item.tiengJrai;
        const meaning = isViToJrai ? item.tiengJrai : item.tiengViet;

        itemEl.innerHTML = `
          <div>
            <span class="sugg-term">${escapeHTML(term)}</span>
            <span class="sugg-meaning">${escapeHTML(meaning)}</span>
          </div>
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        `;

        itemEl.addEventListener('click', () => {
          if (el.searchInput) {
            el.searchInput.value = term;
            performSearch(term);
          }
        });

        el.suggestionsList.appendChild(itemEl);
      });
    }
  }

  function toggleDirection() {
    state.direction = state.direction === 'vi-jrai' ? 'jrai-vi' : 'vi-jrai';
    const isViToJrai = state.direction === 'vi-jrai';

    if (el.sourceLangLabel) {
      el.sourceLangLabel.textContent = isViToJrai ? 'Tiếng Việt' : 'Tiếng Jrai';
      el.sourceLangLabel.classList.add('active');
    }
    if (el.targetLangLabel) {
      el.targetLangLabel.textContent = isViToJrai ? 'Tiếng Jrai' : 'Tiếng Việt';
      el.targetLangLabel.classList.remove('active');
    }
    if (el.searchInput) {
      el.searchInput.placeholder = isViToJrai ? 'Nhập tiếng Việt cần tra...' : 'Nhập tiếng Jrai cần tra...';
    }

    if (el.searchInput && el.searchInput.value.trim()) {
      performSearch(el.searchInput.value);
    }
  }

  // ==========================================================================
  // TAB 4: LEARN HUB (BROWSE DICTIONARY & 10-WORD QUIZ)
  // ==========================================================================
  function initLearnHub() {
    el.btnSubBrowse?.addEventListener('click', () => switchLearnSub('browse'));
    el.btnSubQuiz?.addEventListener('click', () => switchLearnSub('quiz'));
  }

  function switchLearnSub(sub) {
    state.activeLearnSub = sub;
    const isBrowse = sub === 'browse';

    el.btnSubBrowse?.classList.toggle('active', isBrowse);
    el.btnSubQuiz?.classList.toggle('active', !isBrowse);

    if (el.subviewBrowse) {
      el.subviewBrowse.classList.toggle('active', isBrowse);
      el.subviewBrowse.classList.toggle('hidden', !isBrowse);
    }
    if (el.subviewQuiz) {
      el.subviewQuiz.classList.toggle('active', !isBrowse);
      el.subviewQuiz.classList.toggle('hidden', isBrowse);
    }

    if (isBrowse) renderBrowseList();
  }

  function renderBrowseList() {
    if (!el.browseDictionaryList) return;

    const filterVal = (el.browseFilterInput?.value || '').toLowerCase();
    const catVal = el.browseCategorySelect?.value || 'all';

    const filtered = state.dictionary.filter(item => {
      const matchCat = catVal === 'all' || item.loaiTu === catVal;
      const matchSearch = !filterVal ||
        item.tiengViet.toLowerCase().includes(filterVal) ||
        item.tiengJrai.toLowerCase().includes(filterVal) ||
        (item.viDuViet && item.viDuViet.toLowerCase().includes(filterVal)) ||
        (item.viDuJrai && item.viDuJrai.toLowerCase().includes(filterVal));
      return matchCat && matchSearch;
    });

    if (el.browseTotalCount) {
      el.browseTotalCount.textContent = `Hiển thị: ${filtered.length} / ${state.dictionary.length} từ`;
    }

    el.browseDictionaryList.innerHTML = '';

    if (filtered.length === 0) {
      el.browseDictionaryList.innerHTML = `
        <p class="empty-list-notice">Không tìm thấy từ vựng phù hợp với bộ lọc.</p>
      `;
      return;
    }

    filtered.forEach(item => {
      const row = document.createElement('div');
      row.className = 'word-row';
      row.innerHTML = `
        <div class="word-pair">
          <span class="word-vi">${escapeHTML(item.tiengViet)}</span>
          <span class="word-jrai">${escapeHTML(item.tiengJrai)}</span>
        </div>
        <div class="word-meta">
          <span class="word-type-text">${escapeHTML(item.loaiTu || 'Từ')}</span>
          <button class="inline-audio-btn btn-browse-speak" aria-label="Phát âm" title="Phát âm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
        </div>
      `;

      row.addEventListener('click', (e) => {
        if (e.target.closest('.btn-browse-speak')) return;
        switchTab('tab-translate');
        if (el.searchInput) {
          state.direction = 'vi-jrai';
          if (el.sourceLangLabel) el.sourceLangLabel.textContent = 'Tiếng Việt';
          if (el.targetLangLabel) el.targetLangLabel.textContent = 'Tiếng Jrai';
          el.searchInput.value = item.tiengViet;
          performSearch(item.tiengViet);
        }
      });

      const speakBtn = row.querySelector('.btn-browse-speak');
      speakBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        pronounce(item.tiengJrai, item.amThanhJrai, 'vi-VN', speakBtn);
      });

      el.browseDictionaryList.appendChild(row);
    });
  }

  const debouncedBrowse = debounce(renderBrowseList, 200);

  // 2-Phase 10-word recall practice logic
  function shuffleArray(arr) {
    const array = [...arr];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function showQuizScreen(screenName) {
    el.quizIntroScreen?.classList.toggle('active', screenName === 'intro');
    el.quizStudyScreen?.classList.toggle('active', screenName === 'study');
    el.quizTestScreen?.classList.toggle('active', screenName === 'test');
    el.quizResultScreen?.classList.toggle('active', screenName === 'result');
  }

  function startStudyQuiz() {
    if (state.dictionary.length === 0) {
      showToast('Kho từ vựng đang được tải, vui lòng thử lại sau giây lát.');
      return;
    }

    const picked = shuffleArray(state.dictionary).slice(0, Math.min(10, state.dictionary.length));
    state.quiz.studyWords = picked;
    state.quiz.testItems = [];
    state.quiz.userAnswers = {};

    renderStudyWordList();
    showQuizScreen('study');
  }

  function renderStudyWordList() {
    if (!el.quizStudyList) return;
    el.quizStudyList.innerHTML = '';

    state.quiz.studyWords.forEach((word, index) => {
      const card = document.createElement('div');
      card.className = 'quiz-study-card';
      const numStr = String(index + 1).padStart(2, '0');

      card.innerHTML = `
        <div class="quiz-card-head">
          <div class="quiz-card-num-group">
            <span class="quiz-num-badge">#${numStr}</span>
            <span class="quiz-pos-label">${escapeHTML(word.loaiTu || 'Từ vựng')}</span>
          </div>
          <button type="button" class="inline-audio-btn btn-study-speak" aria-label="Phát âm" title="Nghe phát âm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
        </div>
        <div class="quiz-study-pair">
          <div class="quiz-pair-box">
            <span class="quiz-pair-lang">Tiếng Việt</span>
            <span class="quiz-pair-word">${escapeHTML(word.tiengViet)}</span>
          </div>
          <div class="quiz-pair-box">
            <span class="quiz-pair-lang">Tiếng Jrai</span>
            <span class="quiz-pair-word is-jrai">${escapeHTML(word.tiengJrai)}</span>
          </div>
        </div>
      `;

      const speakBtn = card.querySelector('.btn-study-speak');
      speakBtn?.addEventListener('click', () => {
        pronounce(word.tiengJrai, word.amThanhJrai, 'vi-VN', speakBtn);
      });

      el.quizStudyList.appendChild(card);
    });
  }

  function startRecallTest() {
    if (!state.quiz.studyWords || state.quiz.studyWords.length === 0) {
      startStudyQuiz();
      return;
    }

    // Xáo trộn thứ tự khi kiểm tra & ẩn ngẫu nhiên nghĩa Tiếng Việt hoặc Tiếng Jrai cho từng từ
    const shuffledForTest = shuffleArray(state.quiz.studyWords);
    state.quiz.testItems = shuffledForTest.map((word, idx) => {
      const hideSide = Math.random() < 0.5 ? 'vi' : 'jrai';
      return {
        index: idx,
        word,
        hideSide,
        givenLangLabel: hideSide === 'vi' ? 'Tiếng Jrai' : 'Tiếng Việt',
        givenWord: hideSide === 'vi' ? word.tiengJrai : word.tiengViet,
        expectedLangLabel: hideSide === 'vi' ? 'Nghĩa Tiếng Việt' : 'Từ Tiếng Jrai',
        expectedWord: hideSide === 'vi' ? word.tiengViet : word.tiengJrai
      };
    });
    state.quiz.userAnswers = {};

    renderRecallTestList();
    updateRecallFilledCounter();
    showQuizScreen('test');
  }

  function updateRecallFilledCounter() {
    if (!el.quizFilledCounter) return;
    const total = state.quiz.testItems.length;
    const filled = state.quiz.testItems.filter(item => {
      const val = state.quiz.userAnswers[item.index] || '';
      return val.trim().length > 0;
    }).length;
    el.quizFilledCounter.textContent = `${filled} / ${total} đã điền`;
  }

  function renderRecallTestList() {
    if (!el.quizTestList) return;
    el.quizTestList.innerHTML = '';

    state.quiz.testItems.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'quiz-test-card';
      const numStr = String(idx + 1).padStart(2, '0');

      card.innerHTML = `
        <div class="quiz-card-head">
          <div class="quiz-card-num-group">
            <span class="quiz-num-badge">#${numStr}</span>
            <span class="quiz-pos-label">${escapeHTML(item.word.loaiTu || 'Từ vựng')}</span>
          </div>
          <button type="button" class="inline-audio-btn btn-test-speak" aria-label="Phát âm từ gợi ý" title="Nghe phát âm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
        </div>

        <div class="quiz-test-prompt-row">
          <div class="quiz-test-given">
            <span class="quiz-pair-lang">${item.givenLangLabel}</span>
            <span class="quiz-pair-word ${item.hideSide === 'vi' ? 'is-jrai' : ''}">${escapeHTML(item.givenWord)}</span>
          </div>
        </div>

        <div class="quiz-input-wrap">
          <label class="quiz-input-label" for="quiz-recall-input-${idx}">Điền ${item.expectedLangLabel} còn thiếu:</label>
          <input
            type="text"
            id="quiz-recall-input-${idx}"
            class="quiz-answer-input"
            placeholder="Nhập ${item.expectedLangLabel.toLowerCase()}..."
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
          />
        </div>
      `;

      const speakBtn = card.querySelector('.btn-test-speak');
      speakBtn?.addEventListener('click', () => {
        pronounce(item.givenWord, item.hideSide === 'vi' ? item.word.amThanhJrai : '', 'vi-VN', speakBtn);
      });

      const inputEl = card.querySelector('.quiz-answer-input');
      inputEl?.addEventListener('input', (e) => {
        state.quiz.userAnswers[item.index] = e.target.value;
        updateRecallFilledCounter();
      });

      el.quizTestList.appendChild(card);
    });
  }

  function normalizeQuizAnswer(str) {
    if (!str) return '';
    return str
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .normalize('NFC');
  }

  function submitRecallTest() {
    const items = state.quiz.testItems;
    if (!items || items.length === 0) return;

    let score = 0;
    if (el.quizResultBreakdown) el.quizResultBreakdown.innerHTML = '';

    items.forEach((item, idx) => {
      const rawUserAnswer = (state.quiz.userAnswers[item.index] || '').trim();
      const normUser = normalizeQuizAnswer(rawUserAnswer);
      const normExpected = normalizeQuizAnswer(item.expectedWord);
      const isCorrect = normUser.length > 0 && normUser === normExpected;
      if (isCorrect) score += 1;

      if (el.quizResultBreakdown) {
        const resCard = document.createElement('div');
        resCard.className = `quiz-result-item ${isCorrect ? 'is-correct' : 'is-wrong'}`;
        const numStr = String(idx + 1).padStart(2, '0');
        resCard.innerHTML = `
          <div class="quiz-res-top">
            <span class="quiz-res-prompt">#${numStr} · ${escapeHTML(item.givenWord)} (${item.givenLangLabel})</span>
            <span class="quiz-res-status">${isCorrect ? 'Đúng' : 'Sai'}</span>
          </div>
          <div class="quiz-res-detail">
            <span>Bạn điền: <strong>${rawUserAnswer ? escapeHTML(rawUserAnswer) : '(Bỏ trống)'}</strong></span>
            ${!isCorrect ? `<span>Đáp án đúng (${item.expectedLangLabel}): <strong>${escapeHTML(item.expectedWord)}</strong></span>` : ''}
          </div>
        `;
        el.quizResultBreakdown.appendChild(resCard);
      }
    });

    const total = items.length;
    if (el.quizFinalScore) el.quizFinalScore.textContent = `${score} / ${total}`;

    let rating = 'Hoàn thành';
    let message = 'Bạn đã hoàn tất bài kiểm tra 10 từ.';
    if (score === total) {
      rating = 'Xuất Sắc';
      message = 'Bạn đã ghi nhớ chính xác tuyệt đối toàn bộ 10 từ!';
    } else if (score >= Math.ceil(total * 0.8)) {
      rating = 'Rất Tốt';
      message = 'Khả năng ghi nhớ nghĩa Việt — Jrai của bạn rất vững.';
    } else if (score >= Math.ceil(total * 0.5)) {
      rating = 'Đạt Yêu Cầu';
      message = 'Bạn đã nhớ được phần lớn bộ từ, hãy làm lại để đạt điểm tối đa.';
    } else {
      rating = 'Cần Luyện Thêm';
      message = 'Hãy ôn lại 10 từ này rồi kiểm tra lại một lần nữa nhé.';
    }

    if (el.quizFinalRating) el.quizFinalRating.textContent = rating;
    if (el.quizFinalMessage) el.quizFinalMessage.textContent = message;

    if (state.currentUser) {
      if (state.badgeBaselineReadyForUid !== state.currentUser.id) {
        syncBadgeUnlockTracking(false);
      }
      const nextQuizCount = (Number(state.currentUser.quizCount) || 0) + 1;
      const nextBestScore = Math.max(Number(state.currentUser.bestQuizScore) || 0, score);
      state.currentUser.quizCount = nextQuizCount;
      state.currentUser.bestQuizScore = nextBestScore;
      const userIdx = state.users.findIndex(u => u.id === state.currentUser.id);
      if (userIdx !== -1) {
        state.users[userIdx] = {
          ...state.users[userIdx],
          quizCount: nextQuizCount,
          bestQuizScore: nextBestScore
        };
      }
      updateAuthUI();
      renderLeaderboard();
      syncBadgeUnlockTracking(true);

      recordQuizAttemptInCloud(state.currentUser.id, score, total)
        .then(res => {
          if (state.currentUser && res) {
            state.currentUser.quizCount = res.quizCount;
            state.currentUser.bestQuizScore = res.bestQuizScore;
            const idx2 = state.users.findIndex(u => u.id === state.currentUser.id);
            if (idx2 !== -1) {
              state.users[idx2] = {
                ...state.users[idx2],
                quizCount: res.quizCount,
                bestQuizScore: res.bestQuizScore
              };
            }
            updateAuthUI();
            renderLeaderboard();
            syncBadgeUnlockTracking(true);
          }
        })
        .catch(err => {
          console.warn('Không thể lưu lịch sử luyện tập:', err);
        });
    }

    showQuizScreen('result');
  }

  // ==========================================================================
  // ADD WORD (EARN +1 POINT FOR LEADERBOARD ON FIREBASE)
  // ==========================================================================
  async function handleAddWord(e) {
    e.preventDefault();

    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để đóng góp từ mới & nhận +1 điểm!');
      switchTab('tab-account');
      return;
    }

    const vi = cleanString(el.inputNewVi?.value);
    const jrai = cleanString(el.inputNewJrai?.value);
    const type = el.selectNewType?.value || 'Từ vựng';
    const exVi = cleanString(el.inputNewExVi?.value);
    const exJrai = cleanString(el.inputNewExJrai?.value);
    const audioJrai = cleanString(el.inputNewAudioJrai?.value);

    const spamCheck = validateWordContribution({
      tiengViet: vi,
      tiengJrai: jrai,
      viDuViet: exVi,
      viDuJrai: exJrai,
      amThanhJrai: audioJrai
    });
    if (!spamCheck.valid) {
      showToast(spamCheck.error || 'Từ đóng góp chứa nội dung spam hoặc liên kết không hợp lệ.', true);
      return;
    }

    try {
      const res = await contributeWordToCloud(state.currentUser, {
        tiengViet: vi,
        tiengJrai: jrai,
        loaiTu: type,
        viDuViet: exVi,
        viDuJrai: exJrai,
        amThanhJrai: audioJrai
      });

      el.formAddWord?.reset();
      if (res.status === 'approved') {
        showToast(`+1 Điểm Bảng Vàng! Đã đồng bộ từ "${vi}".`);
        setTimeout(() => {
          switchTab('tab-translate');
          if (el.searchInput) {
            state.direction = 'vi-jrai';
            if (el.sourceLangLabel) el.sourceLangLabel.textContent = 'Tiếng Việt';
            if (el.targetLangLabel) el.targetLangLabel.textContent = 'Tiếng Jrai';
            el.searchInput.value = vi;
            performSearch(vi);
          }
        }, 450);
      } else {
        showToast(`Đã gửi từ "${vi}"! Vui lòng chờ Quản trị viên duyệt để vào từ điển và cộng +1 điểm.`);
      }
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể gửi từ mới lên Firebase.'), true);
    }
  }

  function renderUserWordsList() {
    if (!el.userWordsList) return;
    const myWords = state.currentUser
      ? state.customWords.filter(w => w.contributedByUserId === state.currentUser.id)
      : state.customWords;

    if (el.userWordsCount) el.userWordsCount.textContent = myWords.length;
    el.userWordsList.innerHTML = '';

    if (myWords.length === 0) {
      el.userWordsList.innerHTML = `
        <p class="empty-list-notice">Bạn chưa đóng góp từ nào.</p>
      `;
      return;
    }

    myWords.forEach(word => {
      const status = word.status || 'approved';
      const statusLabel = status === 'pending' ? 'Chờ duyệt' : status === 'rejected' ? 'Từ chối' : 'Đã duyệt';
      const statusClass = status === 'pending' ? 'is-pending' : status === 'rejected' ? 'is-rejected' : 'is-approved';
      const item = document.createElement('div');
      item.className = 'custom-word-row';
      item.innerHTML = `
        <div>
          <span style="font-weight: 600;">${escapeHTML(word.tiengViet)}</span> ➔ <span style="color: var(--accent); font-weight: 600;">${escapeHTML(word.tiengJrai)}</span>
          <span style="font-size: 0.75rem; color: var(--text-muted); margin-left: 6px;">(${escapeHTML(word.loaiTu)})</span>
          <span class="word-status-pill ${statusClass}" style="margin-left: 6px;">${statusLabel}</span>
          ${status === 'rejected' && word.rejectReason ? `<div class="word-reject-reason">Lý do: ${escapeHTML(word.rejectReason)}</div>` : ''}
        </div>
        <button class="delete-item-btn" title="Xóa từ này" aria-label="Xóa">
          ${getTrashSvg(15)}
        </button>
      `;

      item.querySelector('.delete-item-btn')?.addEventListener('click', () => {
        deleteUserWord(word.id);
      });

      el.userWordsList.appendChild(item);
    });
  }

  async function deleteUserWord(wordId) {
    if (!state.currentUser) return;
    const isAdmin = state.currentUser.role === 'admin';
    const targetWord = state.customWords.find(w => w.id === wordId);
    const shouldDeduct = Boolean(isAdmin && targetWord && (targetWord.status || 'approved') === 'approved');
    try {
      await deleteWordInCloud(wordId, shouldDeduct ? state.currentUser : null);
      showToast('Đã xóa từ khỏi danh sách.');
    } catch (err) {
      console.error(err);
      showToast('Không thể xóa từ này.', true);
    }
  }

  async function clearAllUserWords() {
    if (!state.currentUser) return;
    const myWords = state.customWords.filter(w => w.contributedByUserId === state.currentUser.id);
    if (myWords.length === 0) return;
    if (confirm('Xác nhận xóa toàn bộ từ bạn đã đóng góp?')) {
      try {
        for (const w of myWords) {
          await deleteWordInCloud(w.id, null);
        }
        showToast('Đã xóa các từ bạn đã đóng góp.');
      } catch (err) {
        console.error(err);
        showToast('Có lỗi khi xóa từ.', true);
      }
    }
  }

  // ==========================================================================
  // NAVIGATION (5 TABS: Translate, Community, Leaderboard, Learn, Account)
  // ==========================================================================
  function switchTab(targetTabId) {
    el.tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === targetTabId);
    });

    let activeIndex = 0;
    el.navItems.forEach((btn, index) => {
      const isActive = btn.getAttribute('data-tab') === targetTabId;
      btn.classList.toggle('active', isActive);
      if (isActive) activeIndex = index;
    });

    const bottomNavEl = document.querySelector('.bottom-nav');
    if (bottomNavEl) {
      bottomNavEl.style.setProperty('--nav-idx', String(activeIndex));
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (targetTabId === 'tab-community') {
      renderThreadsFeed();
    } else if (targetTabId === 'tab-leaderboard') {
      renderLeaderboard();
    } else if (targetTabId === 'tab-learn') {
      renderBrowseList();
    }
  }

  // ==========================================================================
  // EVENT LISTENERS INITIALIZATION
  // ==========================================================================
  function initEventListeners() {
    // 1. Header Auth Shortcut
    el.btnHeaderAuth?.addEventListener('click', () => switchTab('tab-account'));

    // 2. Search & Translate Tab
    el.searchInput?.addEventListener('input', (e) => {
      debouncedSearch(e.target.value);
    });

    el.btnClearSearch?.addEventListener('click', () => {
      if (el.searchInput) {
        el.searchInput.value = '';
        el.searchInput.focus();
        performSearch('');
      }
    });

    el.btnSwapDirection?.addEventListener('click', toggleDirection);

    el.btnSpeakSource?.addEventListener('click', () => {
      const q = el.searchInput?.value.trim();
      if (!q) return;
      const isViToJrai = state.direction === 'vi-jrai';
      pronounce(q, '', isViToJrai ? 'vi-VN' : 'vi-VN', el.btnSpeakSource);
    });

    el.btnSpeakTarget?.addEventListener('click', () => {
      if (!state.currentMatchedWord) return;
      const isViToJrai = state.direction === 'vi-jrai';
      const text = isViToJrai ? state.currentMatchedWord.tiengJrai : state.currentMatchedWord.tiengViet;
      const audioUrl = isViToJrai ? state.currentMatchedWord.amThanhJrai : state.currentMatchedWord.amThanhViet;
      pronounce(text, audioUrl, isViToJrai ? 'vi-VN' : 'vi-VN', el.btnSpeakTarget);
    });

    el.btnSpeakExample?.addEventListener('click', () => {
      if (!state.currentMatchedWord) return;
      const isViToJrai = state.direction === 'vi-jrai';
      const example = isViToJrai ? state.currentMatchedWord.viDuJrai : state.currentMatchedWord.viDuViet;
      pronounce(example, '', isViToJrai ? 'vi-VN' : 'vi-VN', el.btnSpeakExample);
    });

    el.btnCopyTarget?.addEventListener('click', () => {
      if (!state.currentMatchedWord) return;
      const isViToJrai = state.direction === 'vi-jrai';
      const text = isViToJrai ? state.currentMatchedWord.tiengJrai : state.currentMatchedWord.tiengViet;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(`Đã sao chép: "${text}"`);
        });
      } else {
        showToast(`Đã sao chép: "${text}"`);
      }
    });

    el.btnFavTarget?.addEventListener('click', async () => {
      if (!state.currentMatchedWord) return;
      if (!state.currentUser) {
        showToast('Vui lòng đăng nhập tài khoản để lưu từ yêu thích!');
        switchTab('tab-account');
        return;
      }
      const cleanId = sanitizeId(String(state.currentMatchedWord.id || state.currentMatchedWord.tiengViet), 'fav');
      const isFav = state.favoriteWordIds.includes(cleanId);
      try {
        const added = await toggleFavoriteInCloud(state.currentUser.id, state.currentMatchedWord, isFav);
        showToast(added ? 'Đã lưu từ vào mục yêu thích trên tài khoản.' : 'Đã bỏ lưu khỏi mục yêu thích.');
      } catch (err) {
        console.error(err);
        showToast('Không thể cập nhật mục yêu thích.', true);
      }
    });

    el.quickTagsContainer?.addEventListener('click', (e) => {
      const tag = e.target.closest('.term-btn');
      if (!tag) return;
      const word = tag.getAttribute('data-word');
      if (word && el.searchInput) {
        el.searchInput.value = word;
        performSearch(word);
      }
    });

    // 3. Community Tab
    el.commTagFilterList?.addEventListener('click', (e) => {
      const pill = e.target.closest('.comm-filter-pill');
      if (!pill) return;
      el.commTagFilterList.querySelectorAll('.comm-filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.activeTagFilter = pill.getAttribute('data-tag') || 'all';
      renderThreadsFeed();
    });

    el.threadsInputText?.addEventListener('input', (e) => {
      const len = e.target.value.length;
      if (el.threadsCharCount) el.threadsCharCount.textContent = `${len}/500`;
    });

    el.btnPostThread?.addEventListener('click', throttle(handleCreateThread, 400));

    // Reply Drawer
    el.btnCloseReplyModal?.addEventListener('click', closeReplyModal);
    el.threadsReplyModal?.addEventListener('click', (e) => {
      if (e.target === el.threadsReplyModal) closeReplyModal();
    });
    el.formSubmitReply?.addEventListener('submit', throttle(handleAddReply, 400));

    // 4. Learn Tab (Browse & Quiz)
    el.browseFilterInput?.addEventListener('input', debouncedBrowse);
    el.browseCategorySelect?.addEventListener('change', renderBrowseList);

    el.btnStartQuiz?.addEventListener('click', startStudyQuiz);
    el.btnShuffleStudy?.addEventListener('click', startStudyQuiz);
    el.btnStartRecallTest?.addEventListener('click', startRecallTest);
    el.btnSubmitRecallTest?.addEventListener('click', submitRecallTest);
    el.btnQuizRetrySame?.addEventListener('click', startRecallTest);
    el.btnQuizRestart?.addEventListener('click', startStudyQuiz);

    // 5. Account, Username Auth, Google Link & Contact Info
    el.btnAuthTabGoogle?.addEventListener('click', () => {
      el.btnAuthTabGoogle?.classList.add('active');
      el.btnAuthTabUsername?.classList.remove('active');
      el.authPanelGoogle?.classList.remove('hidden');
      el.authPanelUsername?.classList.add('hidden');
    });
    el.btnAuthTabUsername?.addEventListener('click', () => {
      el.btnAuthTabUsername?.classList.add('active');
      el.btnAuthTabGoogle?.classList.remove('active');
      el.authPanelUsername?.classList.remove('hidden');
      el.authPanelGoogle?.classList.add('hidden');
    });
    el.btnUserModeLogin?.addEventListener('click', () => {
      el.btnUserModeLogin?.classList.add('active');
      el.btnUserModeRegister?.classList.remove('active');
      el.formUsernameLogin?.classList.remove('hidden');
      el.formUsernameRegister?.classList.add('hidden');
      showUsernameAuthNotice('');
    });
    el.btnUserModeRegister?.addEventListener('click', () => {
      el.btnUserModeRegister?.classList.add('active');
      el.btnUserModeLogin?.classList.remove('active');
      el.formUsernameRegister?.classList.remove('hidden');
      el.formUsernameLogin?.classList.add('hidden');
      showUsernameAuthNotice('');
    });

    el.regPassword?.addEventListener('input', (e) => {
      updatePasswordChecklistUI(e.target.value);
    });
    el.formUsernameLogin?.addEventListener('submit', handleUsernameLogin);
    el.formUsernameRegister?.addEventListener('submit', handleUsernameRegister);
    el.formLinkContact?.addEventListener('submit', handleSaveContactLink);
    el.btnLinkGoogleAccount?.addEventListener('click', handleLinkGoogleAccount);

    el.btnGoogleSignin?.addEventListener('click', handleGoogleSignIn);
    el.btnExportLocalLegacy?.addEventListener('click', exportLegacyLocalOnly);
    el.btnLogout?.addEventListener('click', handleLogout);

    // Add Word Form
    el.formAddWord?.addEventListener('submit', handleAddWord);
    el.btnClearUserWords?.addEventListener('click', clearAllUserWords);

    // Bottom Navigation Switch
    el.navItems.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        if (targetTab) switchTab(targetTab);
      });
    });
  }

  // ==========================================================================
  // BOOTSTRAP APP
  // ==========================================================================
  function bootstrap() {
    initTheme();
    initUsersAndAuth();
    initThreadsCommunity();
    initLeaderboard();
    initLearnHub();
    initAdminTools();
    initUserProfileAndAdminEdit();
    initEventListeners();
    loadDictionaryData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

})();
