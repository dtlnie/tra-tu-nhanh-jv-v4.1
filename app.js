/**
 * ============================================================================
 * JRAIFAST - TỪ ĐIỂN, DỊCH THUẬT & CỘNG ĐỒNG THẢO LUẬN VIỆT - JRAI
 * File: app.js
 * Senior Full-Stack Architecture - High Performance, Mobile-First
 * ============================================================================
 */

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

  // Helper tạo SVG Avatar mặc định chuẩn Facebook silhouette (không dùng emoji)
  function getFacebookAvatarSvg(size = 38) {
    return `
      <svg class="fb-default-avatar-svg" viewBox="0 0 36 36" width="${size}" height="${size}" aria-hidden="true">
        <circle cx="18" cy="18" r="18" fill="var(--fb-avatar-bg, #e4e6eb)"/>
        <circle cx="18" cy="13.5" r="6" fill="var(--fb-avatar-figure, #8a8d91)"/>
        <path d="M7.5 30.5c0-5.8 4.7-10.5 10.5-10.5s10.5 4.7 10.5 10.5" fill="var(--fb-avatar-figure, #8a8d91)"/>
      </svg>
    `;
  }

  // Helper tạo SVG Vương miện Admin mạ vàng (không dùng emoji)
  function getCrownSvg(size = 14) {
    return `
      <svg class="crown-icon-svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">
        <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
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

    // Quiz assessment
    quiz: {
      mode: 'vi-to-jrai',
      questions: [],
      currentIndex: 0,
      score: 0,
      isAnswered: false
    },

    // Authentication & Users
    currentUser: null,
    users: [],
    authLockout: {
      failedCount: 0,
      lockoutUntil: 0
    },

    // Community / Threads
    threads: [],
    activeTagFilter: 'all',
    activeReplyingThreadId: null,

    // Leaderboard
    activeLbPeriod: 'month', // 'month' hoặc 'all'

    // Sub-view Learn
    activeLearnSub: 'browse', // 'browse' hoặc 'quiz'

    // Profile & Admin Edit Modals
    activeViewingUserId: null,
    activeEditingUserId: null,
    tempEditBadges: []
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
    quizPlayScreen: document.getElementById('quiz-play-screen'),
    quizResultScreen: document.getElementById('quiz-result-screen'),
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    quizQuestionCounter: document.getElementById('quiz-question-counter'),
    quizCurrentScore: document.getElementById('quiz-current-score'),
    quizProgressBar: document.getElementById('quiz-progress-bar'),
    quizTargetWord: document.getElementById('quiz-target-word'),
    quizWordType: document.getElementById('quiz-word-type'),
    btnQuizSpeak: document.getElementById('btn-quiz-speak'),
    quizOptionsContainer: document.getElementById('quiz-options-container'),
    quizFeedbackBox: document.getElementById('quiz-feedback-box'),
    quizFeedbackText: document.getElementById('quiz-feedback-text'),
    btnQuizNext: document.getElementById('btn-quiz-next'),
    quizFinalScore: document.getElementById('quiz-final-score'),
    quizFinalRating: document.getElementById('quiz-final-rating'),
    quizFinalMessage: document.getElementById('quiz-final-message'),
    btnQuizRestart: document.getElementById('btn-quiz-restart'),

    // Tab 5: Account & Admin
    accountGuestView: document.getElementById('account-guest-view'),
    accountLoggedView: document.getElementById('account-logged-view'),
    authLockoutBanner: document.getElementById('auth-lockout-banner'),
    lockoutCountdown: document.getElementById('lockout-countdown'),
    authTabBtnLogin: document.getElementById('auth-tab-btn-login'),
    authTabBtnRegister: document.getElementById('auth-tab-btn-register'),
    formAuthLogin: document.getElementById('form-auth-login'),
    loginAccountInput: document.getElementById('login-account-input'),
    loginPasswordInput: document.getElementById('login-password-input'),
    loginAttemptsHint: document.getElementById('login-attempts-hint'),
    btnSubmitLogin: document.getElementById('btn-submit-login'),

    formAuthRegister: document.getElementById('form-auth-register'),
    regNameInput: document.getElementById('reg-name-input'),
    regAccountInput: document.getElementById('reg-account-input'),
    regPasswordInput: document.getElementById('reg-password-input'),
    regConfirmPassword: document.getElementById('reg-confirm-password'),

    // Logged profile
    profileDisplayName: document.getElementById('profile-display-name'),
    profileCrownBadge: document.getElementById('profile-crown-badge'),
    profileContactInfo: document.getElementById('profile-contact-info'),
    profileJoinDate: document.getElementById('profile-join-date'),
    statPointsMonth: document.getElementById('stat-points-month'),
    statPointsAll: document.getElementById('stat-points-all'),
    statWordsAdded: document.getElementById('stat-words-added'),
    btnLogout: document.getElementById('btn-logout'),

    // Admin Tools
    adminToolsCard: document.getElementById('admin-tools-card'),
    btnOpenUserManager: document.getElementById('btn-open-user-manager'),
    btnExportBackupJson: document.getElementById('btn-export-backup-json'),
    inputImportBackupFile: document.getElementById('input-import-backup-file'),
    userAdminClaimBox: document.getElementById('user-admin-claim-box'),
    inputAdminSecretKey: document.getElementById('input-admin-secret-key'),
    btnSubmitAdminClaim: document.getElementById('btn-submit-admin-claim'),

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
    selectPresetBadge: document.getElementById('select-preset-badge'),
    inputCustomBadge: document.getElementById('input-custom-badge'),
    btnAddBadgeToUser: document.getElementById('btn-add-badge-to-user'),
    adminUserWordsCount: document.getElementById('admin-user-words-count'),
    adminUserContributedWords: document.getElementById('admin-user-contributed-words'),
    selectEditRole: document.getElementById('select-edit-role'),
    btnCancelUserEdit: document.getElementById('btn-cancel-user-edit')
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
    el.btnTheme?.addEventListener('click', () => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }

  // ==========================================================================
  // AUTHENTICATION & SECURITY (Free, Zero-Cloud, Phone Friendly)
  // ==========================================================================
  const ADMIN_SECRET_KEY = 'JRAIFAST_ADMIN_2026';

  function initUsersAndAuth() {
    // 1. Tải danh sách người dùng từ LocalStorage
    try {
      const storedUsers = localStorage.getItem('jraifast_users');
      if (storedUsers) {
        state.users = JSON.parse(storedUsers);
      } else {
        state.users = [];
      }
    } catch (e) {
      console.error('Lỗi đọc danh sách users:', e);
      state.users = [];
    }

    // ĐẢM BẢO TÀI KHOẢN ADMIN: tl / td123 LUÔN CÓ SẴN TRONG HỆ THỐNG
    const adminUser = state.users.find(u => u.account === 'tl' || u.id === 'usr_admin');
    if (adminUser) {
      adminUser.account = 'tl';
      adminUser.password = 'td123';
      adminUser.role = 'admin';
      adminUser.name = 'Quản Trị Viên (TungLam)';
      if (!Array.isArray(adminUser.badges) || adminUser.badges.length === 0) {
        adminUser.badges = ['👑 Admin', '🏆 Top 1 Bảng Vàng', '🎖️ 2 năm', '🌿 Chuyên gia Jrai'];
      }
      if (!Array.isArray(adminUser.followers)) adminUser.followers = ['usr_nay_y_ksor', 'usr_romah_hlan', 'usr_siu_blang'];
      if (!Array.isArray(adminUser.following)) adminUser.following = ['usr_nay_y_ksor'];
      if (!adminUser.joinedAt) adminUser.joinedAt = Date.now() - 730 * 86400000;
    } else {
      state.users.unshift({
        id: 'usr_admin',
        name: 'Quản Trị Viên (TungLam)',
        account: 'tl',
        phone: '0900000000',
        password: 'td123',
        role: 'admin',
        pointsMonth: 18,
        pointsAll: 95,
        wordsAdded: 95,
        joinedAt: Date.now() - 730 * 86400000,
        badges: ['👑 Admin', '🏆 Top 1 Bảng Vàng', '🎖️ 2 năm', '🌿 Chuyên gia Jrai'],
        followers: ['usr_nay_y_ksor', 'usr_romah_hlan', 'usr_siu_blang'],
        following: ['usr_nay_y_ksor']
      });
    }

    // Bổ sung các thành viên đóng góp mẫu nếu chưa có
    if (!state.users.some(u => u.id === 'usr_nay_y_ksor')) {
      state.users.push({
        id: 'usr_nay_y_ksor',
        name: 'Nay Y Ksor',
        account: 'nayyksor@gmail.com',
        phone: '0912345678',
        password: 'password123',
        role: 'user',
        pointsMonth: 12,
        pointsAll: 64,
        wordsAdded: 64,
        joinedAt: Date.now() - 400 * 86400000,
        badges: ['⭐ Người đóng góp', '🎖️ 1 năm', '✍️ Dịch giả tích cực'],
        followers: ['usr_admin', 'usr_siu_blang'],
        following: ['usr_admin']
      });
    }
    if (!state.users.some(u => u.id === 'usr_romah_hlan')) {
      state.users.push({
        id: 'usr_romah_hlan',
        name: "Rơ Mah H'Lan",
        account: 'romahhlan@gmail.com',
        phone: '0987654321',
        password: 'password123',
        role: 'user',
        pointsMonth: 9,
        pointsAll: 47,
        wordsAdded: 47,
        joinedAt: Date.now() - 250 * 86400000,
        badges: ['⭐ Người đóng góp', '🛡️ Kiểm duyệt viên'],
        followers: ['usr_admin'],
        following: ['usr_admin', 'usr_nay_y_ksor']
      });
    }
    if (!state.users.some(u => u.id === 'usr_siu_blang')) {
      state.users.push({
        id: 'usr_siu_blang',
        name: 'Siu Blang',
        account: 'siublang@gmail.com',
        phone: '0933221100',
        password: 'password123',
        role: 'user',
        pointsMonth: 6,
        pointsAll: 28,
        wordsAdded: 28,
        joinedAt: Date.now() - 100 * 86400000,
        badges: ['⭐ Người đóng góp'],
        followers: [],
        following: ['usr_admin']
      });
    }

    // Đảm bảo tất cả users có đủ trường dữ liệu an toàn
    state.users.forEach(u => {
      if (!Array.isArray(u.badges)) u.badges = [];
      if (!Array.isArray(u.followers)) u.followers = [];
      if (!Array.isArray(u.following)) u.following = [];
      if (!u.joinedAt) u.joinedAt = Date.now() - 30 * 86400000;
    });

    saveUsers();

    // 2. Tải phiên đăng nhập hiện tại
    try {
      const storedSession = localStorage.getItem('jraifast_session');
      if (storedSession) {
        const sessionUserId = JSON.parse(storedSession);
        const matched = state.users.find(u => u.id === sessionUserId);
        if (matched) {
          state.currentUser = matched;
        }
      }
    } catch (e) {
      console.error('Lỗi đọc session:', e);
    }

    // 3. Tải trạng thái khóa đăng nhập (Lockout sau 5 lần nhập sai)
    try {
      const storedLockout = localStorage.getItem('jraifast_auth_lockout');
      if (storedLockout) {
        state.authLockout = JSON.parse(storedLockout);
      }
    } catch (e) {
      state.authLockout = { failedCount: 0, lockoutUntil: 0 };
    }

    checkLockoutStatus();
    updateAuthUI();
  }

  function saveUsers() {
    try {
      localStorage.setItem('jraifast_users', JSON.stringify(state.users));
    } catch (e) {
      console.error('Lỗi lưu users:', e);
    }
  }

  function saveSession(userId) {
    if (userId) {
      localStorage.setItem('jraifast_session', JSON.stringify(userId));
    } else {
      localStorage.removeItem('jraifast_session');
    }
  }

  function saveLockout() {
    try {
      localStorage.setItem('jraifast_auth_lockout', JSON.stringify(state.authLockout));
    } catch (e) {
      console.error('Lỗi lưu lockout:', e);
    }
  }

  // Quản lý đếm ngược khóa đăng nhập 5 phút
  let lockoutInterval = null;
  function checkLockoutStatus() {
    const now = Date.now();
    if (state.authLockout.lockoutUntil && state.authLockout.lockoutUntil > now) {
      const remainingSec = Math.ceil((state.authLockout.lockoutUntil - now) / 1000);
      showLockoutBanner(remainingSec);
      disableLoginForm(true);
      return true;
    } else {
      hideLockoutBanner();
      disableLoginForm(false);
      return false;
    }
  }

  function showLockoutBanner(secondsRemaining) {
    if (!el.authLockoutBanner) return;
    el.authLockoutBanner.classList.remove('hidden');

    if (lockoutInterval) clearInterval(lockoutInterval);

    function updateTimer(sec) {
      const mins = Math.floor(sec / 60);
      const secs = sec % 60;
      if (el.lockoutCountdown) {
        el.lockoutCountdown.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
    }

    let remaining = secondsRemaining;
    updateTimer(remaining);

    lockoutInterval = setInterval(() => {
      remaining--;
      if (remaining <= 0) {
        clearInterval(lockoutInterval);
        state.authLockout.failedCount = 0;
        state.authLockout.lockoutUntil = 0;
        saveLockout();
        hideLockoutBanner();
        disableLoginForm(false);
        showToast('Hết thời gian khóa. Bạn có thể đăng nhập lại.');
      } else {
        updateTimer(remaining);
      }
    }, 1000);
  }

  function hideLockoutBanner() {
    if (el.authLockoutBanner) el.authLockoutBanner.classList.add('hidden');
    if (lockoutInterval) clearInterval(lockoutInterval);
  }

  function disableLoginForm(disabled) {
    if (el.loginAccountInput) el.loginAccountInput.disabled = disabled;
    if (el.loginPasswordInput) el.loginPasswordInput.disabled = disabled;
    if (el.btnSubmitLogin) el.btnSubmitLogin.disabled = disabled;
  }

  function handleLogin(e) {
    e.preventDefault();

    if (checkLockoutStatus()) {
      showToast('Đang bị khóa do nhập sai quá 5 lần. Vui lòng đợi!', true);
      return;
    }

    const accountVal = cleanString(el.loginAccountInput?.value).toLowerCase();
    const passwordVal = el.loginPasswordInput?.value || '';

    if (!accountVal || !passwordVal) {
      showToast('Vui lòng nhập tài khoản và mật khẩu.');
      return;
    }

    // Tìm kiếm bằng Username/Email hoặc Số điện thoại
    const matchedUser = state.users.find(u => 
      u.account?.toLowerCase() === accountVal || 
      u.phone === accountVal
    );

    if (!matchedUser || matchedUser.password !== passwordVal) {
      state.authLockout.failedCount = (state.authLockout.failedCount || 0) + 1;
      const attemptsLeft = 5 - state.authLockout.failedCount;

      if (state.authLockout.failedCount >= 5) {
        // KHÓA 5 PHÚT (5 * 60 * 1000 ms)
        state.authLockout.lockoutUntil = Date.now() + 5 * 60 * 1000;
        saveLockout();
        showLockoutBanner(300);
        disableLoginForm(true);
        showToast('Bạn đã nhập sai quá 5 lần! Tài khoản bị khóa trong 5 phút.', true);
      } else {
        saveLockout();
        if (el.loginAttemptsHint) {
          el.loginAttemptsHint.textContent = `Sai mật khẩu! Còn lại ${attemptsLeft} lần thử`;
          el.loginAttemptsHint.classList.add('text-danger');
        }
        showToast(`Sai thông tin đăng nhập! Còn ${attemptsLeft} lần thử.`, true);
      }
      return;
    }

    // Đăng nhập thành công -> Reset đếm sai
    state.authLockout.failedCount = 0;
    state.authLockout.lockoutUntil = 0;
    saveLockout();

    state.currentUser = matchedUser;
    saveSession(matchedUser.id);

    el.formAuthLogin?.reset();
    if (el.loginAttemptsHint) {
      el.loginAttemptsHint.textContent = 'Tối đa 5 lần thử sai';
      el.loginAttemptsHint.classList.remove('text-danger');
    }

    updateAuthUI();
    renderThreadsFeed();
    renderLeaderboard();
    showToast(`Chào mừng ${matchedUser.name}${matchedUser.role === 'admin' ? ' (Admin)' : ''}!`);
  }

  function handleRegister(e) {
    e.preventDefault();

    const name = cleanString(el.regNameInput?.value);
    const account = cleanString(el.regAccountInput?.value);
    const password = el.regPasswordInput?.value || '';
    const confirmPassword = el.regConfirmPassword?.value || '';

    if (!name || !account || !password) {
      showToast('Vui lòng điền đầy đủ các thông tin bắt buộc.');
      return;
    }

    if (password.length < 6) {
      showToast('Mật khẩu cần có ít nhất 6 ký tự.');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Xác nhận mật khẩu không khớp. Vui lòng kiểm tra lại.', true);
      return;
    }

    // Kiểm tra trùng email / phone
    const isExisted = state.users.some(u => 
      u.account?.toLowerCase() === account.toLowerCase() || 
      u.phone === account
    );

    if (isExisted) {
      showToast('Email hoặc Số điện thoại này đã được đăng ký!', true);
      return;
    }

    const isPhone = /^[0-9+]{9,15}$/.test(account);

    const newUser = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name,
      account: isPhone ? '' : account,
      phone: isPhone ? account : '',
      password,
      role: 'user',
      pointsMonth: 0,
      pointsAll: 0,
      wordsAdded: 0,
      joinedAt: Date.now()
    };

    state.users.push(newUser);
    saveUsers();

    state.currentUser = newUser;
    saveSession(newUser.id);

    el.formAuthRegister?.reset();
    updateAuthUI();
    renderThreadsFeed();
    renderLeaderboard();
    showToast(`Đăng ký thành công! Chào mừng ${newUser.name}.`);
  }

  function handleLogout() {
    state.currentUser = null;
    saveSession(null);
    updateAuthUI();
    renderThreadsFeed();
    renderLeaderboard();
    showToast('Đã đăng xuất tài khoản.');
  }

  function handleClaimAdmin() {
    const key = el.inputAdminSecretKey?.value?.trim();
    if (!key) {
      showToast('Vui lòng nhập mã bảo mật Admin.');
      return;
    }

    if (key === ADMIN_SECRET_KEY) {
      if (!state.currentUser) {
        showToast('Vui lòng đăng nhập tài khoản trước khi kích hoạt Admin.', true);
        return;
      }
      state.currentUser.role = 'admin';
      const userIdx = state.users.findIndex(u => u.id === state.currentUser.id);
      if (userIdx !== -1) {
        state.users[userIdx].role = 'admin';
        saveUsers();
      }
      if (el.inputAdminSecretKey) el.inputAdminSecretKey.value = '';
      updateAuthUI();
      renderThreadsFeed();
      renderLeaderboard();
      showToast('Bạn đã kích hoạt quyền Quản trị viên (Admin) thành công!');
    } else {
      showToast('Mã bảo mật không đúng. Vui lòng kiểm tra lại.', true);
    }
  }

  function updateAuthUI() {
    const user = state.currentUser;
    const isLogged = !!user;
    const isAdmin = isLogged && user.role === 'admin';

    // 1. Header Auth Button
    if (el.headerAuthLabel) {
      el.headerAuthLabel.textContent = isLogged ? user.name.split(' ').slice(-1)[0] : 'Đăng nhập';
    }
    if (el.headerCrownBadge) {
      el.headerCrownBadge.classList.toggle('hidden', !isAdmin);
    }

    // 2. Tab Account: Guest vs Logged
    if (el.accountGuestView) el.accountGuestView.classList.toggle('hidden', isLogged);
    if (el.accountLoggedView) el.accountLoggedView.classList.toggle('hidden', !isLogged);

    if (isLogged) {
      if (el.profileDisplayName) el.profileDisplayName.textContent = user.name;
      if (el.profileCrownBadge) el.profileCrownBadge.classList.toggle('hidden', !isAdmin);
      if (el.profileContactInfo) el.profileContactInfo.textContent = user.account || user.phone || 'Chưa cập nhật';
      if (el.profileJoinDate) {
        const d = new Date(user.joinedAt || Date.now());
        el.profileJoinDate.textContent = `Gia nhập: ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
      }

      if (el.statPointsMonth) el.statPointsMonth.textContent = user.pointsMonth || 0;
      if (el.statPointsAll) el.statPointsAll.textContent = user.pointsAll || 0;
      if (el.statWordsAdded) el.statWordsAdded.textContent = user.wordsAdded || 0;

      // Admin Tools Card visibility
      if (el.adminToolsCard) el.adminToolsCard.classList.toggle('hidden', !isAdmin);
      if (el.userAdminClaimBox) el.userAdminClaimBox.classList.toggle('hidden', isAdmin);
    }
  }

  // ==========================================================================
  // THREADS COMMUNITY (Discussions, Likes, Comments, Admin Moderation)
  // ==========================================================================
  function initThreadsCommunity() {
    try {
      const storedThreads = localStorage.getItem('jraifast_threads');
      if (storedThreads) {
        state.threads = JSON.parse(storedThreads);
      } else {
        state.threads = [
          {
            id: 'thread_pinned_welcome',
            authorId: 'usr_admin',
            authorName: 'Quản Trị Viên (TungLam)',
            authorRole: 'admin',
            createdAt: Date.now() - 3600000 * 5,
            tag: 'hỏi-đáp',
            content: 'Chào mừng tất cả mọi người đến với không gian thảo luận JraiFast! Đây là nơi giao lưu, hỏi đáp từ vựng, ngữ pháp và chia sẻ văn hóa ngôn ngữ Jrai Tây Nguyên. Mọi người có câu hỏi hay góp ý gì hãy đăng bài tại đây nhé!',
            likes: ['usr_nay_y_ksor', 'usr_romah_hlan'],
            isPinned: true,
            replies: [
              {
                id: 'rep_1',
                authorId: 'usr_nay_y_ksor',
                authorName: 'Nay Y Ksor',
                authorRole: 'user',
                createdAt: Date.now() - 3600000 * 3,
                text: 'Dự án rất thiết thực và ý nghĩa! Cảm ơn bạn TungLam đã xây dựng nền tảng này.'
              }
            ]
          },
          {
            id: 'thread_2',
            authorId: 'usr_romah_hlan',
            authorName: "Rơ Mah H'Lan",
            authorRole: 'user',
            createdAt: Date.now() - 3600000 * 12,
            tag: 'dịch-thuật',
            content: 'Mọi người cho mình hỏi từ "chúc ngủ ngon" trong tiếng Jrai sinh hoạt hàng ngày bà con hay nói như thế nào cho ấm cúng và tự nhiên nhất ạ?',
            likes: ['usr_admin', 'usr_siu_blang'],
            isPinned: false,
            replies: [
              {
                id: 'rep_2',
                authorId: 'usr_admin',
                authorName: 'Quản Trị Viên (TungLam)',
                authorRole: 'admin',
                createdAt: Date.now() - 3600000 * 8,
                text: 'Bà con Jrai hay chúc "Đĭ klăi" (Ngủ ngon) hoặc thân mật hơn là "Đĭ klăi hơ-iă" nhé bạn!'
              }
            ]
          },
          {
            id: 'thread_3',
            authorId: 'usr_siu_blang',
            authorName: 'Siu Blang',
            authorRole: 'user',
            createdAt: Date.now() - 86400000 * 1,
            tag: 'ngữ-pháp',
            content: 'Ai có kinh nghiệm phát âm phụ âm ngạc bật hơi tiếng Jrai vùng Pleiku không, chia sẻ cho mình với ạ!',
            likes: ['usr_nay_y_ksor'],
            isPinned: false,
            replies: []
          }
        ];
        saveThreads();
      }
    } catch (e) {
      console.error('Lỗi nạp threads:', e);
      state.threads = [];
    }

    renderThreadsFeed();
  }

  function saveThreads() {
    try {
      localStorage.setItem('jraifast_threads', JSON.stringify(state.threads));
    } catch (e) {
      console.error('Lỗi lưu threads:', e);
    }
  }

  function handleCreateThread() {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập để đăng bài thảo luận!');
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

    const newThread = {
      id: `thread_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      authorId: state.currentUser.id,
      authorName: state.currentUser.name,
      authorRole: state.currentUser.role || 'user',
      createdAt: Date.now(),
      tag,
      content: text,
      likes: [],
      isPinned: false,
      replies: []
    };

    state.threads.unshift(newThread);
    saveThreads();

    if (el.threadsInputText) el.threadsInputText.value = '';
    if (el.threadsCharCount) el.threadsCharCount.textContent = '0/500';

    renderThreadsFeed();
    showToast('Đã đăng bài viết mới lên bảng tin!');
  }

  function toggleLikeThread(threadId) {
    if (!state.currentUser) {
      showToast('Đăng nhập để thả tim bài viết!');
      switchTab('tab-account');
      return;
    }

    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    if (!Array.isArray(thread.likes)) thread.likes = [];

    const userId = state.currentUser.id;
    const idx = thread.likes.indexOf(userId);

    if (idx === -1) {
      thread.likes.push(userId);
    } else {
      thread.likes.splice(idx, 1);
    }

    saveThreads();
    renderThreadsFeed();
  }

  // Admin Pin / Unpin Post
  function togglePinThread(threadId) {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới có quyền ghim bài!', true);
      return;
    }

    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    thread.isPinned = !thread.isPinned;
    saveThreads();
    renderThreadsFeed();
    showToast(thread.isPinned ? 'Đã ghim bài viết lên đầu trang!' : 'Đã bỏ ghim bài viết.');
  }

  // Delete Post (Admin deletes any, user deletes own)
  function deleteThread(threadId) {
    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    const isAuthor = state.currentUser && state.currentUser.id === thread.authorId;
    const isAdmin = state.currentUser && state.currentUser.role === 'admin';

    if (!isAuthor && !isAdmin) {
      showToast('Bạn không có quyền xóa bài viết này!', true);
      return;
    }

    if (confirm('Xác nhận xóa bài thảo luận này?')) {
      state.threads = state.threads.filter(t => t.id !== threadId);
      saveThreads();
      renderThreadsFeed();
      showToast('Đã xóa bài viết.');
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
      const parentBadges = getUserBadges(parentAuthor, false).map(b => `<span class="badge-pill-item ${b.type}">${escapeHTML(b.text)}</span>`).join('');

      el.replyModalParentPost.innerHTML = `
        <div class="thread-item-card mini">
          <div class="thread-header-row">
            <div class="thread-author-wrap">
              <div class="user-avatar-sm" data-user-id="${parentAuthorId}" title="Bấm xem hồ sơ" style="cursor: pointer;">${getFacebookAvatarSvg(32)}</div>
              <div class="thread-author-meta">
                <div class="author-name-badge">
                  <span class="author-name" data-user-id="${parentAuthorId}" title="Bấm xem hồ sơ" style="cursor: pointer;">${escapeHTML(thread.authorName)}</span>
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

    renderReplyList(thread);

    if (el.threadsReplyModal) el.threadsReplyModal.classList.remove('hidden');
    if (el.replyInputText) {
      el.replyInputText.value = '';
      el.replyInputText.focus();
    }
  }

  function closeReplyModal() {
    state.activeReplyingThreadId = null;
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
      const crownBadge = rep.authorRole === 'admin' ? `
        <span class="crown-badge-gold-sm" title="Quản trị viên">
          ${getCrownSvg(11)}
          <span>Admin</span>
        </span>` : '';
      const isCanDelete = state.currentUser && (state.currentUser.role === 'admin' || state.currentUser.id === rep.authorId);

      item.innerHTML = `
        <div class="user-avatar-xs" data-user-id="${repAuthorId}" title="Bấm xem hồ sơ" style="cursor: pointer;">${getFacebookAvatarSvg(24)}</div>
        <div class="reply-bubble">
          <div class="reply-header-line">
            <span class="reply-author-name" data-user-id="${repAuthorId}" title="Bấm xem hồ sơ" style="cursor: pointer;">${escapeHTML(rep.authorName)}</span>
            ${crownBadge}
            <span class="reply-time">${formatRelativeTime(rep.createdAt)}</span>
            ${isCanDelete ? `<button class="btn-del-reply" title="Xóa trả lời">×</button>` : ''}
          </div>
          <p class="reply-text">${escapeHTML(rep.text)}</p>
        </div>
      `;

      if (isCanDelete) {
        item.querySelector('.btn-del-reply')?.addEventListener('click', () => {
          thread.replies = thread.replies.filter(r => r.id !== rep.id);
          saveThreads();
          renderReplyList(thread);
          renderThreadsFeed();
          showToast('Đã xóa phản hồi.');
        });
      }

      el.replyModalRepliesList.appendChild(item);
    });
  }

  function handleAddReply(e) {
    e.preventDefault();

    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập để bình luận!');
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

    if (!Array.isArray(thread.replies)) thread.replies = [];

    const newReply = {
      id: `rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      authorId: state.currentUser.id,
      authorName: state.currentUser.name,
      authorRole: state.currentUser.role || 'user',
      createdAt: Date.now(),
      text
    };

    thread.replies.push(newReply);
    saveThreads();

    if (el.replyInputText) el.replyInputText.value = '';

    renderReplyList(thread);
    renderThreadsFeed();
    showToast('Đã gửi phản hồi thành công!');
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
      const authorBadges = getUserBadges(authorUser, false);
      const badgesHtml = authorBadges.map(b => `<span class="badge-pill-item ${b.type}">${escapeHTML(b.text)}</span>`).join('');
      const pinLabel = thread.isPinned ? `
        <span class="pinned-tag">
          ${getPinSvg(11)}
          <span>Đã ghim</span>
        </span>` : '';

      card.id = `thread-card-${thread.id}`;
      card.innerHTML = `
        <div class="thread-card-top">
          <div class="thread-avatar-circle" data-user-id="${authorId}" title="Bấm xem hồ sơ ${escapeHTML(thread.authorName)}" style="cursor: pointer;">${getFacebookAvatarSvg(38)}</div>
          <div class="thread-header-meta">
            <div class="thread-author-line">
              <span class="thread-user-name" data-user-id="${authorId}" title="Bấm xem hồ sơ ${escapeHTML(thread.authorName)}" style="cursor: pointer;">${escapeHTML(thread.authorName)}</span>
              ${badgesHtml}
              <span class="thread-tag-badge">#${thread.tag || 'thảo-luận'}</span>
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
                <button class="btn-delete-post" title="Xóa bài viết" aria-label="Xóa bài">
                  ${getTrashSvg(14)}
                </button>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="thread-content-body">
          <p class="thread-post-text">${escapeHTML(thread.content)}</p>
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

      const btnDelete = card.querySelector('.btn-delete-post');
      btnDelete?.addEventListener('click', () => deleteThread(thread.id));

      el.threadsFeedList.appendChild(card);
    });
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ==========================================================================
  // BADGES & REPUTATION ENGINE
  // ==========================================================================
  function getUserBadges(user, isTop1 = false) {
    if (!user) return [];
    const badges = [];

    if (user.role === 'admin') {
      badges.push({ text: '👑 Admin', type: 'gold' });
    }
    if (isTop1) {
      badges.push({ text: '🏆 Top 1 BXH', type: 'gold' });
    }
    if (Number(user.wordsAdded) >= 5) {
      badges.push({ text: '⭐ Người đóng góp', type: 'blue' });
    }

    // Huy hiệu thâm niên tham gia
    if (user.joinedAt) {
      const years = (Date.now() - Number(user.joinedAt)) / (365 * 86400000);
      if (years >= 2) {
        badges.push({ text: '🎖️ 2 năm', type: 'purple' });
      } else if (years >= 1) {
        badges.push({ text: '🎖️ 1 năm', type: 'green' });
      }
    }

    // Các huy hiệu tùy chỉnh do Admin cấp
    if (Array.isArray(user.badges)) {
      user.badges.forEach(b => {
        if (!badges.some(existing => existing.text === b)) {
          let type = 'blue';
          if (b.includes('Top') || b.includes('Admin') || b.includes('Vàng')) type = 'gold';
          else if (b.includes('2 năm') || b.includes('Chuyên gia')) type = 'purple';
          else if (b.includes('1 năm') || b.includes('Kiểm duyệt')) type = 'green';
          badges.push({ text: b, type });
        }
      });
    }

    return badges;
  }

  function getTrophySvg(rank) {
    if (rank === 1) {
      return `
        <svg viewBox="0 0 24 24" width="28" height="28" fill="#eab308">
          <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
        </svg>
      `;
    } else if (rank === 2) {
      return `
        <svg viewBox="0 0 24 24" width="24" height="24" fill="#94a3b8">
          <circle cx="12" cy="12" r="10" stroke="#cbd5e1" stroke-width="1.5"/>
          <path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z" fill="#94a3b8" opacity="0.6"/>
        </svg>
      `;
    } else {
      return `
        <svg viewBox="0 0 24 24" width="24" height="24" fill="#d97706">
          <circle cx="12" cy="12" r="10" stroke="#f59e0b" stroke-width="1.5"/>
          <path d="M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z" fill="#d97706" opacity="0.6"/>
        </svg>
      `;
    }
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
              <span class="trophy-svg-badge">${getTrophySvg(rankNum)}</span>
              <span class="trophy-rank-digit">${rankNum}</span>
            </div>
            <span class="lb-podium-user-name">Trống</span>
            <span class="lb-podium-points-pill">0 pts</span>
          </div>
        `;

        const score = Number(user[scoreKey]) || 0;
        const words = Number(user.wordsAdded) || 0;
        const crown = user.role === 'admin' ? `
          <span class="crown-badge-gold-sm" title="Quản trị viên">
            ${getCrownSvg(11)}
          </span>` : '';

        return `
          <div class="lb-glass-trophy-block ${rankClass}" data-user-id="${user.id}" title="Bấm để xem hồ sơ ${escapeHTML(user.name)}">
            <div class="lb-trophy-icon-wrap">
              <span class="trophy-svg-badge">${getTrophySvg(rankNum)}</span>
              <span class="trophy-rank-digit">${rankNum}</span>
            </div>
            <div style="margin-bottom: 6px;">
              ${getFacebookAvatarSvg(rankNum === 1 ? 40 : 34)}
            </div>
            <div style="display: flex; align-items: center; justify-content: center; gap: 4px; max-width: 100%;">
              <span class="lb-podium-user-name">${escapeHTML(user.name)}</span>
              ${crown}
            </div>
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

    // 2. RENDER BEST PLAYER SHOWCASE CARD (NHƯ HÌNH GIAO DIỆN MẪU)
    if (el.lbBestPlayerCard) {
      if (top1) {
        const top1Score = Number(top1[scoreKey]) || 0;
        const crown = top1.role === 'admin' ? `
          <span class="crown-badge-gold-sm" title="Quản trị viên">
            ${getCrownSvg(11)}
            <span>Admin</span>
          </span>` : '';

        el.lbBestPlayerCard.innerHTML = `
          <div class="bp-left-col" data-user-id="${top1.id}" title="Xem hồ sơ người dẫn đầu" style="cursor: pointer;">
            <div class="bp-trophy-emblem">
              <svg viewBox="0 0 24 24" width="36" height="36" fill="#eab308">
                <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
              </svg>
              <span class="bp-trophy-rank-digit">1</span>
            </div>
            <div class="bp-text-meta">
              <span class="bp-headline">NGƯỜI XUẤT SẮC NHẤT</span>
              <span class="bp-points-label">ĐIỂM CỐNG HIẾN: <strong class="bp-points-numeral">${top1Score} PTS</strong></span>
            </div>
          </div>
          <div class="bp-name-pill" data-user-id="${top1.id}" title="Bấm xem hồ sơ" style="cursor: pointer;">
            <div style="width: 24px; height: 24px; border-radius: 50%; overflow: hidden; display: flex;">
              ${getFacebookAvatarSvg(24)}
            </div>
            <span>${escapeHTML(top1.name)}</span>
            ${crown}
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
        if (el.myRankName) el.myRankName.textContent = state.currentUser.name;
        if (el.myRankDetail) {
          el.myRankDetail.textContent = `${myScore} điểm cống hiến · Đã đóng góp ${state.currentUser.wordsAdded || 0} từ`;
        }
      } else {
        if (el.myRankNumber) el.myRankNumber.textContent = '#--';
        if (el.myRankName) el.myRankName.textContent = 'Chưa đăng nhập';
        if (el.myRankDetail) el.myRankDetail.textContent = 'Đăng nhập để nhận điểm và ghi danh bảng vàng';
      }
    }

    // 4. RENDER GLASS RANK LIST TABLE (01, 02, 03... TƯƠNG TỰ HÌNH ẢNH)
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
        const badges = getUserBadges(u, rankPos === 1);
        const badgesHtml = badges.map(b => `<span class="badge-pill-item ${b.type}">${escapeHTML(b.text)}</span>`).join('');

        const row = document.createElement('div');
        row.className = `lb-glass-row ${isMe ? 'is-me' : ''}`;
        row.setAttribute('data-user-id', u.id);
        row.setAttribute('title', `Bấm để xem hồ sơ ${escapeHTML(u.name)}`);

        row.innerHTML = `
          <span class="lb-row-rank">${rankStr}</span>
          <div class="lb-row-user-col">
            <div class="lb-row-avatar">${getFacebookAvatarSvg(28)}</div>
            <div class="lb-row-name-wrap">
              <span class="lb-row-name">${escapeHTML(u.name)}</span>
              ${badgesHtml}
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
      el.modalProfileAvatar.innerHTML = getFacebookAvatarSvg(58);
    }
    if (el.modalProfileName) {
      el.modalProfileName.textContent = user.name;
    }

    // Top 1 user ID hiện tại
    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';
    const sorted = [...state.users].sort((a, b) => (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0));
    const isTop1 = sorted[0] && sorted[0].id === user.id;

    if (el.modalProfileBadges) {
      const badges = getUserBadges(user, isTop1);
      el.modalProfileBadges.innerHTML = badges.map(b => `<span class="badge-pill-item ${b.type}">${escapeHTML(b.text)}</span>`).join('');
    }

    if (el.modalProfileJoined) {
      const joinStr = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '01/01/2025';
      el.modalProfileJoined.textContent = `Gia nhập: ${joinStr}`;
    }

    // Số liệu người theo dõi / đang theo dõi / điểm / từ
    const followers = Array.isArray(user.followers) ? user.followers : [];
    const following = Array.isArray(user.following) ? user.following : [];
    if (el.modalProfileFollowers) el.modalProfileFollowers.textContent = followers.length;
    if (el.modalProfileFollowing) el.modalProfileFollowing.textContent = following.length;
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
        const isFollowing = state.currentUser && followers.includes(state.currentUser.id);
        el.btnToggleFollowUser.classList.toggle('following', isFollowing);
        el.btnToggleFollowUser.innerHTML = isFollowing ? '<span>✓ Đang theo dõi</span>' : '<span>+ Theo dõi</span>';
      }
    }

    // Nút quản lý của Admin
    if (el.btnAdminEditThisUser) {
      const isAdmin = state.currentUser && state.currentUser.role === 'admin';
      el.btnAdminEditThisUser.classList.toggle('hidden', !isAdmin);
    }

    // Danh sách bài viết của thành viên này
    if (el.modalProfilePostsList) {
      const userPosts = state.threads.filter(t => t.authorId === user.id || t.authorName === user.name);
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
              <span>❤️ ${(post.likes || []).length} lượt thích</span>
              <span>💬 ${(post.replies || []).length} bình luận</span>
            </div>
          `;
          item.addEventListener('click', () => {
            closeUserProfileModal();
            switchTab('tab-threads');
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

  function toggleFollowUser() {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập để theo dõi thành viên!', true);
      closeUserProfileModal();
      switchTab('tab-account');
      return;
    }

    const targetUserId = state.activeViewingUserId;
    if (!targetUserId || targetUserId === state.currentUser.id) return;

    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return;

    if (!Array.isArray(target.followers)) target.followers = [];
    if (!Array.isArray(state.currentUser.following)) state.currentUser.following = [];

    const isFollowing = target.followers.includes(state.currentUser.id);
    if (isFollowing) {
      target.followers = target.followers.filter(id => id !== state.currentUser.id);
      state.currentUser.following = state.currentUser.following.filter(id => id !== target.id);
      showToast(`Đã hủy theo dõi ${target.name}.`);
    } else {
      target.followers.push(state.currentUser.id);
      state.currentUser.following.push(target.id);
      showToast(`Đã theo dõi ${target.name}!`);
    }

    // Cập nhật current user trong danh sách users
    const curIdx = state.users.findIndex(u => u.id === state.currentUser.id);
    if (curIdx !== -1) state.users[curIdx] = state.currentUser;

    saveUsers();
    openUserProfileModal(targetUserId);
  }

  // ==========================================================================
  // ADMIN USER SCORE, BADGES & CONTRIBUTIONS EDIT MODAL
  // ==========================================================================
  function openAdminEditUserModal(userId) {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới được chỉnh sửa điểm & danh sách!', true);
      return;
    }

    const target = state.users.find(u => u.id === userId);
    if (!target) return;

    state.activeEditingUserId = userId;
    state.tempEditBadges = Array.isArray(target.badges) ? [...target.badges] : [];

    if (el.adminEditUserId) el.adminEditUserId.value = target.id;
    if (el.adminEditTargetName) el.adminEditTargetName.textContent = target.name;
    if (el.adminEditMonthLabel) el.adminEditMonthLabel.textContent = getCurrentMonthDisplay();
    if (el.inputEditPointsMonth) el.inputEditPointsMonth.value = target.pointsMonth ?? 0;
    if (el.inputEditPointsAll) el.inputEditPointsAll.value = target.pointsAll ?? 0;
    if (el.selectEditRole) el.selectEditRole.value = target.role || 'user';

    renderAdminEditBadges();
    renderAdminUserContributedWords(target);

    if (el.adminUserEditModal) el.adminUserEditModal.classList.remove('hidden');
  }

  function closeAdminEditUserModal() {
    if (el.adminUserEditModal) el.adminUserEditModal.classList.add('hidden');
    state.activeEditingUserId = null;
    state.tempEditBadges = [];
  }

  function renderAdminEditBadges() {
    if (!el.adminEditBadgesContainer) return;
    el.adminEditBadgesContainer.innerHTML = '';

    if (state.tempEditBadges.length === 0) {
      el.adminEditBadgesContainer.innerHTML = '<span style="font-size: 0.74rem; color: var(--text-muted);">(Chưa có huy hiệu tùy chỉnh)</span>';
      return;
    }

    state.tempEditBadges.forEach((badge, idx) => {
      const chip = document.createElement('span');
      chip.className = 'admin-badge-chip';
      chip.innerHTML = `
        <span>${escapeHTML(badge)}</span>
        <button type="button" class="btn-remove-badge-chip" data-idx="${idx}" title="Xóa huy hiệu">×</button>
      `;
      chip.querySelector('.btn-remove-badge-chip')?.addEventListener('click', () => {
        state.tempEditBadges.splice(idx, 1);
        renderAdminEditBadges();
      });
      el.adminEditBadgesContainer.appendChild(chip);
    });
  }

  function handleAddBadgeToUser() {
    const preset = el.selectPresetBadge?.value?.trim();
    const custom = el.inputCustomBadge?.value?.trim();
    const badgeText = custom || preset;

    if (!badgeText) {
      showToast('Vui lòng chọn hoặc nhập tên huy hiệu.');
      return;
    }

    if (!state.tempEditBadges.includes(badgeText)) {
      state.tempEditBadges.push(badgeText);
      renderAdminEditBadges();
    }

    if (el.selectPresetBadge) el.selectPresetBadge.value = '';
    if (el.inputCustomBadge) el.inputCustomBadge.value = '';
  }

  function renderAdminUserContributedWords(targetUser) {
    if (!el.adminUserContributedWords) return;
    el.adminUserContributedWords.innerHTML = '';

    const words = state.customWords.filter(w => 
      w.contributedByUserId === targetUser.id || 
      w.contributedBy === targetUser.name
    );

    if (el.adminUserWordsCount) el.adminUserWordsCount.textContent = words.length;

    if (words.length === 0) {
      el.adminUserContributedWords.innerHTML = '<p class="empty-list-notice">Thành viên này chưa đóng góp từ nào.</p>';
      return;
    }

    words.forEach(w => {
      const row = document.createElement('div');
      row.className = 'admin-word-row';
      row.innerHTML = `
        <span class="admin-word-text"><strong>${escapeHTML(w.tiengViet)}</strong> → ${escapeHTML(w.tiengJrai)}</span>
        <button type="button" class="btn-del-contrib-word" data-word-id="${w.id}" title="Admin xóa từ này của thành viên">
          Xóa từ
        </button>
      `;

      row.querySelector('.btn-del-contrib-word')?.addEventListener('click', () => {
        if (confirm(`Admin xác nhận xóa từ "${w.tiengViet}" của thành viên ${targetUser.name}?`)) {
          // Xóa từ khỏi kho từ điển
          state.customWords = state.customWords.filter(item => item.id !== w.id);
          saveCustomWords();
          mergeDictionaries();

          // Giảm số từ và điểm của user
          targetUser.wordsAdded = Math.max(0, (Number(targetUser.wordsAdded) || 1) - 1);
          targetUser.pointsMonth = Math.max(0, (Number(targetUser.pointsMonth) || 1) - 1);
          targetUser.pointsAll = Math.max(0, (Number(targetUser.pointsAll) || 1) - 1);

          if (el.inputEditPointsMonth) el.inputEditPointsMonth.value = targetUser.pointsMonth;
          if (el.inputEditPointsAll) el.inputEditPointsAll.value = targetUser.pointsAll;

          const uIdx = state.users.findIndex(u => u.id === targetUser.id);
          if (uIdx !== -1) {
            state.users[uIdx] = targetUser;
            saveUsers();
          }

          renderAdminUserContributedWords(targetUser);
          renderLeaderboard();
          showToast(`Đã xóa từ "${w.tiengViet}" và giảm 1 điểm cống hiến cho ${targetUser.name}.`);
        }
      });

      el.adminUserContributedWords.appendChild(row);
    });
  }

  function handleAdminSaveUser(e) {
    e.preventDefault();

    const userId = state.activeEditingUserId;
    if (!userId) return;

    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    const newPointsMonth = Math.max(0, parseInt(el.inputEditPointsMonth?.value) || 0);
    const newPointsAll = Math.max(0, parseInt(el.inputEditPointsAll?.value) || 0);
    const newRole = el.selectEditRole?.value || 'user';

    user.pointsMonth = newPointsMonth;
    user.pointsAll = newPointsAll;
    user.role = newRole;
    user.badges = [...state.tempEditBadges];

    if (state.currentUser && state.currentUser.id === user.id) {
      state.currentUser = user;
    }

    saveUsers();
    closeAdminEditUserModal();
    updateAuthUI();
    renderThreadsFeed();
    renderLeaderboard();

    if (state.activeViewingUserId === user.id) {
      openUserProfileModal(user.id);
    }

    showToast(`Đã cập nhật điểm & huy hiệu cho ${user.name}!`);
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

    // Admin user edit modal listeners
    el.btnCloseEditModal?.addEventListener('click', closeAdminEditUserModal);
    el.btnCancelUserEdit?.addEventListener('click', closeAdminEditUserModal);
    el.adminUserEditModal?.addEventListener('click', (e) => {
      if (e.target === el.adminUserEditModal) closeAdminEditUserModal();
    });
    el.btnAddBadgeToUser?.addEventListener('click', handleAddBadgeToUser);
    el.formAdminEditUser?.addEventListener('submit', handleAdminSaveUser);

    // Global click delegation for [data-user-id]
    document.addEventListener('click', (e) => {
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

    // Export JSON Backup
    el.btnExportBackupJson?.addEventListener('click', exportBackupJSON);

    // Import JSON Backup
    el.inputImportBackupFile?.addEventListener('change', handleImportBackupJSON);

    // Secret claim admin
    el.btnSubmitAdminClaim?.addEventListener('click', handleClaimAdmin);
  }

  function openUserManagerModal() {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới được mở tính năng này!', true);
      return;
    }

    if (!el.adminUserListContainer) return;
    el.adminUserListContainer.innerHTML = '';

    state.users.forEach(user => {
      const row = document.createElement('div');
      row.className = 'user-item-row';
      const isSelf = user.id === state.currentUser.id;
      const crown = user.role === 'admin' ? `
        <span class="crown-badge-gold-sm">
          ${getCrownSvg(11)}
          <span>Admin</span>
        </span>` : '<span class="role-tag">Thành viên</span>';

      row.innerHTML = `
        <div class="user-meta-left" data-user-id="${user.id}" title="Xem hồ sơ" style="cursor: pointer;">
          <div class="user-row-name">${escapeHTML(user.name)} ${crown}</div>
          <span class="user-row-contact">${escapeHTML(user.account || user.phone || '')}</span>
          <span class="user-row-stats">Điểm tháng: ${user.pointsMonth || 0} · Vĩnh viễn: ${user.pointsAll || 0} · ${user.wordsAdded || 0} từ</span>
        </div>
        <div class="user-row-actions">
          <button class="btn-user-action-sm edit" data-action="edit-user" title="Sửa điểm, huy hiệu & từ">
            ✏️ Sửa điểm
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

      row.querySelector('[data-action="edit-user"]')?.addEventListener('click', () => {
        if (el.adminUserModal) el.adminUserModal.classList.add('hidden');
        openAdminEditUserModal(user.id);
      });

      if (!isSelf) {
        row.querySelector('[data-action="toggle-admin"]')?.addEventListener('click', () => {
          user.role = user.role === 'admin' ? 'user' : 'admin';
          saveUsers();
          openUserManagerModal();
          updateAuthUI();
          renderThreadsFeed();
          renderLeaderboard();
          showToast(`Đã cập nhật quyền của ${user.name}`);
        });

        row.querySelector('[data-action="delete-user"]')?.addEventListener('click', () => {
          if (confirm(`Xác nhận xóa tài khoản "${user.name}"?`)) {
            state.users = state.users.filter(u => u.id !== user.id);
            saveUsers();
            openUserManagerModal();
            renderLeaderboard();
            showToast(`Đã xóa tài khoản "${user.name}".`);
          }
        });
      }

      el.adminUserListContainer.appendChild(row);
    });

    if (el.adminUserModal) el.adminUserModal.classList.remove('hidden');
  }

  // Sao lưu toàn bộ dữ liệu ra file JSON
  function exportBackupJSON() {
    const backupData = {
      appName: 'JraiFast',
      version: '2.1.0',
      exportDate: new Date().toISOString(),
      users: state.users,
      threads: state.threads,
      customWords: state.customWords
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `jraifast_backup_${Date.now()}.json`);
    dlAnchorElem.click();
    showToast('Đã tải xuống file sao lưu JSON an toàn!');
  }

  // Khôi phục dữ liệu từ file JSON
  function handleImportBackupJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        const imported = JSON.parse(event.target.result);
        if (Array.isArray(imported.users)) {
          state.users = imported.users;
          saveUsers();
        }
        if (Array.isArray(imported.threads)) {
          state.threads = imported.threads;
          saveThreads();
        }
        if (Array.isArray(imported.customWords)) {
          state.customWords = imported.customWords;
          saveCustomWords();
          mergeDictionaries();
        }

        updateAuthUI();
        renderThreadsFeed();
        renderLeaderboard();
        showToast('Khôi phục toàn bộ dữ liệu thành công!');
      } catch (err) {
        console.error('Lỗi nhập backup:', err);
        showToast('File JSON không hợp lệ hoặc bị lỗi định dạng!', true);
      }
    };
    reader.readAsText(file);
  }

  // ==========================================================================
  // DATA LOADING & PERSISTENCE
  // ==========================================================================
  function loadCustomWords() {
    try {
      const stored = localStorage.getItem('user_custom_words');
      if (stored) {
        state.customWords = JSON.parse(stored);
        // Backfill contributedByUserId if missing
        state.customWords.forEach(w => {
          if (!w.contributedByUserId) {
            const author = state.users.find(u => u.name === w.contributedBy);
            if (author) w.contributedByUserId = author.id;
          }
        });
      } else {
        state.customWords = [
          {
            id: 1710000001,
            tiengViet: 'Hoa dã quỳ',
            tiengJrai: 'Bha bơlan',
            loaiTu: 'Thực vật',
            viDuViet: 'Mùa hoa dã quỳ nở vàng rực Tây Nguyên.',
            viDuJrai: 'Kơyan bha bơlan pơtơm blei kơpal Jrai.',
            amThanhViet: '',
            amThanhJrai: 'bha bolan',
            isUserAdded: true,
            contributedBy: 'Nay Y Ksor',
            contributedByUserId: 'usr_nay_y_ksor'
          },
          {
            id: 1710000002,
            tiengViet: 'Cơm lam',
            tiengJrai: 'Tơbei dâng',
            loaiTu: 'Ẩm thực',
            viDuViet: 'Món cơm lam nướng ống tre thơm lừng.',
            viDuJrai: 'Pơnang tơbei dâng chơ-uh sang mơmơih.',
            amThanhViet: '',
            amThanhJrai: 'tobei dang',
            isUserAdded: true,
            contributedBy: "Rơ Mah H'Lan",
            contributedByUserId: 'usr_romah_hlan'
          },
          {
            id: 1710000003,
            tiengViet: "Đàn T'rưng",
            tiengJrai: "T'rưng",
            loaiTu: 'Nhạc cụ',
            viDuViet: "Âm thanh đàn T'rưng rộn ràng buôn làng.",
            viDuJrai: "Rơgơi tơ-ring t'rưng buôn plơi.",
            amThanhViet: '',
            amThanhJrai: 'trung',
            isUserAdded: true,
            contributedBy: 'Siu Blang',
            contributedByUserId: 'usr_siu_blang'
          }
        ];
        saveCustomWords();
      }
    } catch (e) {
      console.error('Lỗi khi đọc LocalStorage:', e);
      state.customWords = [];
    }
  }

  function saveCustomWords() {
    try {
      localStorage.setItem('user_custom_words', JSON.stringify(state.customWords));
    } catch (e) {
      console.error('Lỗi khi lưu LocalStorage:', e);
    }
  }

  function mergeDictionaries() {
    state.dictionary = [...state.baseDictionary, ...state.customWords];
    if (el.statBadge) {
      el.statBadge.textContent = `${state.dictionary.length} từ vựng`;
    }
    renderUserWordsList();
    renderBrowseList();
  }

  async function loadDictionaryData() {
    try {
      if (el.statBadge) el.statBadge.textContent = 'Đang đồng bộ...';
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
      try {
        const audio = new Audio(audioUrl.trim());
        audio.play().catch(() => {
          speakWithWebSpeech(text, lang);
        });
        return;
      } catch (e) {
        // fallback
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
  }

  function displayNotFound(query) {
    state.currentMatchedWord = null;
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
            <span class="sugg-term">${term}</span>
            <span class="sugg-meaning">${meaning}</span>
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
          <span class="word-vi">${item.tiengViet}</span>
          <span class="word-jrai">${item.tiengJrai}</span>
        </div>
        <div class="word-meta">
          <span class="word-type-text">${item.loaiTu || 'Từ'}</span>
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

  // Quiz assessment logic
  function shuffleArray(arr) {
    const array = [...arr];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function startQuiz() {
    if (state.dictionary.length < 4) {
      showToast('Cần ít nhất 4 từ vựng trong từ điển để thực hiện bài test.');
      return;
    }

    const modeInput = document.querySelector('input[name="quiz-mode"]:checked');
    state.quiz.mode = modeInput ? modeInput.value : 'vi-to-jrai';
    state.quiz.currentIndex = 0;
    state.quiz.score = 0;
    state.quiz.isAnswered = false;

    const shuffled = shuffleArray(state.dictionary);
    const selected10 = shuffled.slice(0, Math.min(10, shuffled.length));

    state.quiz.questions = selected10.map(correctWord => {
      const isViToJrai = state.quiz.mode === 'vi-to-jrai';
      const questionWord = isViToJrai ? correctWord.tiengViet : correctWord.tiengJrai;
      const correctAnswer = isViToJrai ? correctWord.tiengJrai : correctWord.tiengViet;

      const otherWords = state.dictionary.filter(w => w.id !== correctWord.id);
      const wrongShuffled = shuffleArray(otherWords).slice(0, 3);
      const wrongAnswers = wrongShuffled.map(w => isViToJrai ? w.tiengJrai : w.tiengViet);

      const allAnswers = shuffleArray([correctAnswer, ...wrongAnswers]);

      return {
        wordObj: correctWord,
        questionWord,
        correctAnswer,
        options: allAnswers
      };
    });

    el.quizIntroScreen?.classList.remove('active');
    el.quizResultScreen?.classList.remove('active');
    el.quizPlayScreen?.classList.add('active');

    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const q = state.quiz.questions[state.quiz.currentIndex];
    if (!q) return;

    state.quiz.isAnswered = false;

    if (el.quizQuestionCounter) {
      el.quizQuestionCounter.textContent = `Câu ${state.quiz.currentIndex + 1} / ${state.quiz.questions.length}`;
    }
    if (el.quizCurrentScore) {
      el.quizCurrentScore.textContent = `Điểm: ${state.quiz.score}`;
    }
    if (el.quizProgressBar) {
      const progressPercent = ((state.quiz.currentIndex) / state.quiz.questions.length) * 100;
      el.quizProgressBar.style.width = `${progressPercent}%`;
    }
    if (el.quizTargetWord) {
      el.quizTargetWord.textContent = q.questionWord;
    }
    if (el.quizWordType) {
      el.quizWordType.textContent = q.wordObj.loaiTu || 'Từ vựng';
    }

    el.quizFeedbackBox?.classList.add('hidden');

    if (el.quizOptionsContainer) {
      el.quizOptionsContainer.innerHTML = '';
      q.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-item-btn';
        btn.textContent = `${String.fromCharCode(65 + idx)}. ${optText}`;
        btn.addEventListener('click', () => handleQuizAnswer(optText, btn, q.correctAnswer));
        el.quizOptionsContainer.appendChild(btn);
      });
    }
  }

  function handleQuizAnswer(selectedOption, clickedBtn, correctAnswer) {
    if (state.quiz.isAnswered) return;
    state.quiz.isAnswered = true;

    const allOptionBtns = el.quizOptionsContainer?.querySelectorAll('.option-item-btn');
    const isCorrect = selectedOption === correctAnswer;

    if (isCorrect) {
      state.quiz.score += 1;
      clickedBtn.classList.add('correct');
      if (el.quizFeedbackText) {
        el.quizFeedbackText.className = 'feedback-message correct';
        el.quizFeedbackText.textContent = 'Chính xác';
      }
    } else {
      clickedBtn.classList.add('wrong');
      allOptionBtns?.forEach(btn => {
        if (btn.textContent.includes(correctAnswer)) {
          btn.classList.add('correct');
        }
      });
      if (el.quizFeedbackText) {
        el.quizFeedbackText.className = 'feedback-message wrong';
        el.quizFeedbackText.textContent = `Đáp án đúng: "${correctAnswer}"`;
      }
    }

    if (el.quizCurrentScore) {
      el.quizCurrentScore.textContent = `Điểm: ${state.quiz.score}`;
    }

    allOptionBtns?.forEach(btn => {
      btn.disabled = true;
    });

    el.quizFeedbackBox?.classList.remove('hidden');

    if (el.btnQuizNext) {
      if (state.quiz.currentIndex === state.quiz.questions.length - 1) {
        el.btnQuizNext.textContent = 'Xem Kết Quả';
      } else {
        el.btnQuizNext.textContent = 'Tiếp Tục';
      }
    }
  }

  function nextQuizQuestion() {
    state.quiz.currentIndex += 1;
    if (state.quiz.currentIndex >= state.quiz.questions.length) {
      finishQuiz();
    } else {
      renderQuizQuestion();
    }
  }

  function finishQuiz() {
    el.quizPlayScreen?.classList.remove('active');
    el.quizResultScreen?.classList.add('active');

    const total = state.quiz.questions.length;
    const score = state.quiz.score;

    if (el.quizFinalScore) el.quizFinalScore.textContent = `${score} / ${total}`;

    let rating = 'Hoàn thành';
    let message = 'Bạn đã hoàn tất bài kiểm tra ghi nhớ.';
    if (score === 10) {
      rating = 'Xuất Sắc (10/10)';
      message = 'Bạn đạt điểm tối đa.';
    } else if (score >= 8) {
      rating = 'Rất Tốt';
      message = 'Khả năng ghi nhớ từ vựng Jrai của bạn rất chuẩn xác.';
    } else if (score >= 5) {
      rating = 'Đạt Yêu Cầu';
      message = 'Bạn đã nắm được phần lớn từ vựng cơ bản.';
    } else {
      rating = 'Cần Cố Gắng';
      message = 'Hãy tiếp tục tra cứu và làm lại để củng cố phản xạ.';
    }

    if (el.quizFinalRating) el.quizFinalRating.textContent = rating;
    if (el.quizFinalMessage) el.quizFinalMessage.textContent = message;
  }

  // ==========================================================================
  // ADD WORD (EARN +1 POINT FOR LEADERBOARD)
  // ==========================================================================
  function handleAddWord(e) {
    e.preventDefault();

    const vi = cleanString(el.inputNewVi?.value);
    const jrai = cleanString(el.inputNewJrai?.value);
    const type = el.selectNewType?.value || 'Từ vựng';
    const exVi = cleanString(el.inputNewExVi?.value);
    const exJrai = cleanString(el.inputNewExJrai?.value);
    const audioJrai = cleanString(el.inputNewAudioJrai?.value);

    if (!vi || !jrai) {
      showToast('Vui lòng điền đủ Tiếng Việt và Tiếng Jrai.');
      return;
    }

    const newWord = {
      id: Date.now(),
      tiengViet: vi,
      tiengJrai: jrai,
      loaiTu: type,
      viDuViet: exVi,
      viDuJrai: exJrai,
      amThanhViet: '',
      amThanhJrai: audioJrai,
      isUserAdded: true,
      contributedBy: state.currentUser ? state.currentUser.name : 'Vô danh',
      contributedByUserId: state.currentUser ? state.currentUser.id : null
    };

    state.customWords.unshift(newWord);
    saveCustomWords();
    mergeDictionaries();

    // +1 ĐIỂM CHO TÀI KHOẢN (NẾU ĐÃ ĐĂNG NHẬP)
    if (state.currentUser) {
      state.currentUser.pointsMonth = (Number(state.currentUser.pointsMonth) || 0) + 1;
      state.currentUser.pointsAll = (Number(state.currentUser.pointsAll) || 0) + 1;
      state.currentUser.wordsAdded = (Number(state.currentUser.wordsAdded) || 0) + 1;

      const userIdx = state.users.findIndex(u => u.id === state.currentUser.id);
      if (userIdx !== -1) {
        state.users[userIdx] = state.currentUser;
        saveUsers();
      }

      updateAuthUI();
      renderLeaderboard();
      showToast(`+1 Điểm Bảng Vàng! Đã lưu từ "${vi}".`);
    } else {
      showToast(`Đã lưu từ "${vi}". Đăng nhập để nhận +1 điểm cống hiến!`);
    }

    el.formAddWord?.reset();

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
  }

  function renderUserWordsList() {
    if (!el.userWordsList) return;
    if (el.userWordsCount) el.userWordsCount.textContent = state.customWords.length;

    el.userWordsList.innerHTML = '';

    if (state.customWords.length === 0) {
      el.userWordsList.innerHTML = `
        <p class="empty-list-notice">Chưa có từ nào được thêm thủ công.</p>
      `;
      return;
    }

    state.customWords.forEach(word => {
      const item = document.createElement('div');
      item.className = 'custom-word-row';
      item.innerHTML = `
        <div>
          <span style="font-weight: 600;">${escapeHTML(word.tiengViet)}</span> ➔ <span style="color: var(--accent); font-weight: 600;">${escapeHTML(word.tiengJrai)}</span>
          <span style="font-size: 0.75rem; color: var(--text-muted); margin-left: 6px;">(${escapeHTML(word.loaiTu)})</span>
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

  function deleteUserWord(wordId) {
    state.customWords = state.customWords.filter(w => w.id !== wordId);
    saveCustomWords();
    mergeDictionaries();
    showToast('Đã xóa từ.');
  }

  function clearAllUserWords() {
    if (state.customWords.length === 0) return;
    if (confirm('Xác nhận xóa toàn bộ từ bạn đã tự thêm?')) {
      state.customWords = [];
      saveCustomWords();
      mergeDictionaries();
      showToast('Đã xóa toàn bộ từ tự thêm.');
    }
  }

  // ==========================================================================
  // NAVIGATION (5 TABS: Translate, Community, Leaderboard, Learn, Account)
  // ==========================================================================
  function switchTab(targetTabId) {
    el.tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === targetTabId);
    });

    el.navItems.forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === targetTabId);
    });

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

    el.btnFavTarget?.addEventListener('click', () => {
      if (!state.currentMatchedWord) return;
      showToast('Đã lưu vào mục yêu thích.');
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

    el.btnStartQuiz?.addEventListener('click', startQuiz);
    el.btnQuizNext?.addEventListener('click', nextQuizQuestion);
    el.btnQuizRestart?.addEventListener('click', () => {
      el.quizResultScreen?.classList.remove('active');
      el.quizIntroScreen?.classList.add('active');
    });

    el.btnQuizSpeak?.addEventListener('click', () => {
      const q = state.quiz.questions[state.quiz.currentIndex];
      if (q) {
        pronounce(q.questionWord, q.wordObj.amThanhJrai, 'vi-VN', el.btnQuizSpeak);
      }
    });

    // 5. Account & Auth
    el.authTabBtnLogin?.addEventListener('click', () => {
      el.authTabBtnLogin?.classList.add('active');
      el.authTabBtnRegister?.classList.remove('active');
      el.formAuthLogin?.classList.remove('hidden');
      el.formAuthRegister?.classList.add('hidden');
    });

    el.authTabBtnRegister?.addEventListener('click', () => {
      el.authTabBtnRegister?.classList.add('active');
      el.authTabBtnLogin?.classList.remove('active');
      el.formAuthRegister?.classList.remove('hidden');
      el.formAuthLogin?.classList.add('hidden');
    });

    el.formAuthLogin?.addEventListener('submit', handleLogin);
    el.formAuthRegister?.addEventListener('submit', handleRegister);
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
