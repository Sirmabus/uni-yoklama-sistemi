/**
 * Üniversite Öğrenci Yoklama ve Devamsızlık Takip Sistemi (v2)
 * Ana Uygulama Modülü (Auth, Admin Paneli, Dinamik Bölüm/Sınıf/Şube,
 * Doğrudan Kullanıcı Yönetimi, Öğretim Görevlisi Paneli, Excel, PWA)
 */
(function () {
  'use strict';

  const STUDENTS_PAGE_SIZE = 50;

  // --------------------------------------------------------------------------
  // UYGULAMA DURUMU (STATE)
  // --------------------------------------------------------------------------
  const state = {
    sb: null,
    user: null,
    profile: null,
    activeAdminTab: 'dashboard',
    activeLecturerTab: 'take',

    // Ortak ve Admin verileri
    departments: [],
    grades: [],
    sections: [],
    profiles: [],
    students: [],
    assignments: [],
    sessions: [],
    announcements: [],
    announcementReads: [],

    // Öğrenci tablosu sayfalama
    studentsPage: 1,

    // Excel toplu yükleme önizleme durumu
    importParsedRows: [],
    importInvalidErrors: [],
    importMissingDepts: [],
    importMissingGrades: [],
    importMissingSections: [],

    // Öğretim görevlisi yoklama alma durumu
    lecturerAssignments: [],
    lecturerClassCounts: new Map(),
    lecturerSessions: [],
    lecturerAnnouncements: [],
    lecturerReadSet: new Set(),
    activeAssignment: null,
    takingStudents: [],
    attendanceMap: new Map(),
    takingStatusFilter: null,
    takingSearchQuery: '',

    // Açık detay modalı
    detailSession: null,
    detailActiveTab: 'all',
    detailEditableList: null,
    detailDirty: false,

    // Rapor görünüm modu ('sessions' | 'absences')
    activeReportsView: 'sessions',
    lastAbsenceRows: [],

    // Devamsızlık Uyarı Tutanağı durumu
    tutanakStudent: null,
    tutanakRefNo: '',

    // Yeni oluşturulan kullanıcının kopyalanabilir bilgileri
    lastCreatedCreds: null,

    // Onay modalı geri çağrısı
    pendingConfirmCallback: null,

    // PWA kurulum & güncelleme istemi
    deferredInstallPrompt: null,
    swRegistration: null,
    waitingWorker: null
  };

  const modals = {};

  // --------------------------------------------------------------------------
  // YARDIMCI FONKSİYONLAR
  // --------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const t = (key, params) => window.I18N.t(key, params);

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showLoader(visible) {
    const loader = $('global-loader');
    if (!loader) return;
    loader.classList.toggle('d-none', !visible);
  }

  function showToast(message, type = 'success') {
    const container = $('toast-container');
    if (!container) return;

    const bgMap = {
      success: 'text-bg-success',
      danger: 'text-bg-danger',
      warning: 'text-bg-warning',
      info: 'text-bg-primary'
    };
    const iconMap = {
      success: 'bi-check-circle-fill',
      danger: 'bi-exclamation-octagon-fill',
      warning: 'bi-exclamation-triangle-fill',
      info: 'bi-info-circle-fill'
    };

    const toastEl = document.createElement('div');
    toastEl.className = `toast align-items-center border-0 shadow ${bgMap[type] || bgMap.info}`;
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML = `
      <div class="d-flex">
        <div class="toast-body d-flex align-items-center gap-2 fw-medium">
          <i class="bi ${iconMap[type] || iconMap.info}"></i>
          <span>${escapeHtml(message)}</span>
        </div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    `;
    container.appendChild(toastEl);

    const toast = new bootstrap.Toast(toastEl, { delay: 3800 });
    toast.show();
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
  }

  function openConfirmModal(message, onConfirm) {
    $('confirm-modal-message').textContent = message;
    state.pendingConfirmCallback = onConfirm;
    modals.confirm.show();
  }

  function getDepartmentName(deptId) {
    const dept = state.departments.find((d) => d.id === deptId);
    return dept ? dept.name : '-';
  }

  function getGradeLabel(gradeCode) {
    const strCode = String(gradeCode ?? '');
    const g = state.grades.find((item) => String(item.code) === strCode);
    return window.I18N.formatGrade(strCode, g ? g.name : null);
  }

  function getSectionLabel(sectionName) {
    return window.I18N.formatSection(sectionName);
  }

  function getProfileName(userId) {
    const prof = state.profiles.find((p) => p.id === userId);
    if (prof) return prof.full_name || prof.email || '-';
    if (state.profile && state.profile.id === userId) return state.profile.full_name || '-';
    return '-';
  }

  function isSameLocalDay(isoString, refDate = new Date()) {
    if (!isoString) return false;
    const d = new Date(isoString);
    return (
      d.getFullYear() === refDate.getFullYear() &&
      d.getMonth() === refDate.getMonth() &&
      d.getDate() === refDate.getDate()
    );
  }

  function toLocalYmd(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function generateReadablePassword(length = 10) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    const arr = new Uint32Array(length);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < length; i++) arr[i] = Math.floor(Math.random() * chars.length);
    }
    let out = '';
    for (let i = 0; i < length; i++) out += chars[arr[i] % chars.length];
    return out;
  }

  function setButtonLoading(btn, isLoading, loadingText) {
    if (!btn) return;
    if (isLoading) {
      btn.dataset.originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1" role="status"></span>${escapeHtml(loadingText || t('loading'))}`;
    } else {
      btn.disabled = false;
      if (btn.dataset.originalHtml) {
        btn.innerHTML = btn.dataset.originalHtml;
        delete btn.dataset.originalHtml;
      }
    }
  }

  function formatSupabaseError(error) {
    if (!error) return t('err_network');
    const msg = error.message || '';
    if (msg.includes('Invalid login credentials')) return t('auth_err_invalid');
    if (msg.includes('Email not confirmed')) return t('auth_err_unconfirmed');
    if (msg.includes('USERNAME_EXISTS')) return t('user_err_username_exists');
    if (msg.includes('INVALID_USERNAME')) return t('user_err_invalid_username');
    if (msg.includes('PASSWORD_TOO_SHORT')) return t('auth_err_password_len');
    if (msg.includes('CANNOT_SELF_DEMOTE')) return t('user_self_demote_err');
    if (msg.includes('CANNOT_DELETE_SELF')) return t('user_err_self_delete');
    if (msg.includes('LAST_ADMIN_REQUIRED')) return t('user_last_admin_err');
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) return t('err_network');
    return t('err_generic', { msg });
  }

  async function fetchAllRows(buildQuery, pageSize = 1000) {
    const all = [];
    let from = 0;
    while (true) {
      const to = from + pageSize - 1;
      const { data, error } = await buildQuery().range(from, to);
      if (error) throw error;
      if (!data || data.length === 0) break;
      all.push(...data);
      if (data.length < pageSize) break;
      from += pageSize;
    }
    return all;
  }

  function populateSelect(selectEl, options, placeholderText = null) {
    if (!selectEl) return;
    const prevValue = selectEl.value;
    selectEl.innerHTML = '';

    if (placeholderText !== null) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = placeholderText;
      selectEl.appendChild(opt);
    }

    options.forEach(({ value, label }) => {
      const opt = document.createElement('option');
      opt.value = String(value);
      opt.textContent = label;
      selectEl.appendChild(opt);
    });

    if (prevValue && Array.from(selectEl.options).some((o) => o.value === prevValue)) {
      selectEl.value = prevValue;
    }
  }

  function populateAllAcademicDropdowns() {
    const deptOpts = state.departments.map((d) => ({ value: d.id, label: d.name }));
    const gradeOpts = state.grades.map((g) => ({ value: g.code, label: getGradeLabel(g.code) }));
    const sectionOpts = state.sections.map((s) => ({ value: s.name, label: getSectionLabel(s.name) }));
    const lecturerOpts = state.profiles.map((p) => ({
      value: p.id,
      label: `${p.full_name}${p.role === 'admin' ? ` (${t('role_admin')})` : ''}${p.username ? ` (@${p.username})` : ''}`
    }));

    // Öğrenci Filtreleri
    populateSelect($('filter-student-dept'), deptOpts, t('all_departments'));
    populateSelect($('filter-student-grade'), gradeOpts, t('all_grades'));
    populateSelect($('filter-student-section'), sectionOpts, t('all_sections'));

    // Öğrenci Ekle/Düzenle Modalı
    populateSelect($('student-dept'), deptOpts, t('select_department'));
    populateSelect($('student-grade'), gradeOpts, t('select_grade'));
    populateSelect($('student-section'), sectionOpts, t('select_section'));

    // Kullanıcı Ekle/Düzenle Modalı
    populateSelect($('user-dept'), deptOpts, t('none'));

    // Duyuru / Mesaj Hedefleri
    populateSelect($('ann-target-dept'), deptOpts, t('select_department'));
    populateSelect($('ann-target-user'), lecturerOpts, t('select_lecturer'));

    // Atama Formu ve Filtresi
    populateSelect($('assign-lecturer'), lecturerOpts, t('select_lecturer'));
    populateSelect($('assign-department'), deptOpts, t('select_department'));
    populateSelect($('assign-grade'), gradeOpts, t('select_grade'));
    populateSelect($('assign-section'), sectionOpts, t('select_section'));
    populateSelect($('filter-assignments-lecturer'), lecturerOpts, t('all_lecturers'));

    // Rapor Filtreleri
    populateSelect($('report-dept'), deptOpts, t('all_departments'));
    populateSelect($('report-grade'), gradeOpts, t('all_grades'));
    populateSelect($('report-section'), sectionOpts, t('all_sections'));
    populateSelect($('report-lecturer'), lecturerOpts, t('all_lecturers'));
  }

  // --------------------------------------------------------------------------
  // PWA, SERVICE WORKER VE CANLI SİSTEM GÜNCELLEME
  // --------------------------------------------------------------------------
  function showUpdateBanner(worker) {
    state.waitingWorker = worker || state.waitingWorker;
    const banner = $('update-available-banner');
    if (banner) banner.classList.remove('d-none');
  }

  function initPWA() {
    const verText = window.APP_CONFIG && window.APP_CONFIG.APP_VERSION ? `v${window.APP_CONFIG.APP_VERSION}` : 'v3.0.0';
    const verLabel = $('app-version-label');
    if (verLabel) verLabel.textContent = verText;
    const footerVerLabel = $('footer-version-label');
    if (footerVerLabel) footerVerLabel.textContent = verText;

    if ('serviceWorker' in navigator) {
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing) return;
        refreshing = true;
        window.location.reload();
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js')
          .then((reg) => {
            state.swRegistration = reg;
            if (reg.waiting && navigator.serviceWorker.controller) {
              showUpdateBanner(reg.waiting);
            }
            reg.addEventListener('updatefound', () => {
              const newWorker = reg.installing;
              if (!newWorker) return;
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  showUpdateBanner(newWorker);
                }
              });
            });
          })
          .catch(() => {});
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      document.querySelectorAll('.pwa-install-btn').forEach((btn) => btn.classList.remove('d-none'));
    });

    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      document.querySelectorAll('.pwa-install-btn').forEach((btn) => btn.classList.add('d-none'));
    });

    document.querySelectorAll('.pwa-install-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!state.deferredInstallPrompt) return;
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice;
        state.deferredInstallPrompt = null;
        document.querySelectorAll('.pwa-install-btn').forEach((b) => b.classList.add('d-none'));
      });
    });
  }

  async function applySystemUpdate(forceCleanReload = false) {
    if (state.waitingWorker) {
      state.waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      return;
    }

    if (forceCleanReload) {
      showToast(t('system_reloading'), 'info');
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        if (state.swRegistration) {
          await state.swRegistration.update();
          if (state.swRegistration.waiting) {
            state.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
            return;
          }
        }
      } catch {
        // ignore cache clear errors
      }
      setTimeout(() => window.location.reload(), 450);
    }
  }

  async function handleManualUpdateCheck() {
    const btn = $('check-update-btn');
    setButtonLoading(btn, true, '');
    try {
      if (state.swRegistration) {
        await state.swRegistration.update();
        if (state.swRegistration.waiting) {
          showUpdateBanner(state.swRegistration.waiting);
          state.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
          return;
        }
      }
      await applySystemUpdate(true);
    } catch {
      await applySystemUpdate(true);
    } finally {
      setButtonLoading(btn, false);
    }
  }

  // --------------------------------------------------------------------------
  // KİMLİK DOĞRULAMA (Yalnızca Giriş - Kullanıcı Oluşturma Admin Panelindedir)
  // --------------------------------------------------------------------------
  function showAuthAlert(message, type = 'danger') {
    const box = $('auth-alert');
    box.className = `alert alert-${type} rounded-3 small py-2 px-3 mb-3`;
    box.textContent = message;
  }

  function clearAuthAlert() {
    const box = $('auth-alert');
    box.className = 'alert d-none rounded-3 small py-2 px-3 mb-3';
    box.textContent = '';
  }

  async function handleSignIn(e) {
    e.preventDefault();
    clearAuthAlert();

    if (!state.sb) {
      showAuthAlert(t('config_warning_body'), 'warning');
      return;
    }

    const identifier = $('signin-username').value.trim().toLowerCase();
    const password = $('signin-password').value;
    if (!identifier || !password) {
      showAuthAlert(t('err_required'));
      return;
    }

    const btn = $('signin-submit-btn');
    setButtonLoading(btn, true, t('loading'));
    try {
      let loginEmail = identifier.includes('@') ? identifier : `${identifier}@uni.local`;
      try {
        const { data: resolved } = await state.sb.rpc('resolve_login_email', { p_identifier: identifier });
        if (resolved) loginEmail = resolved;
      } catch {
        // v2'den henüz güncellenmemişse doğrudan fallback ile dene
      }

      const { data, error } = await state.sb.auth.signInWithPassword({ email: loginEmail, password });
      if (error) {
        showAuthAlert(formatSupabaseError(error));
        return;
      }
      if (data && data.user) {
        await loadAuthenticatedUser(data.user, true);
      }
    } catch (err) {
      showAuthAlert(formatSupabaseError(err));
    } finally {
      setButtonLoading(btn, false);
    }
  }

  async function handleLogout() {
    if (!state.sb) return;
    showLoader(true);
    try {
      await state.sb.auth.signOut();
    } catch {
      // ignore signout network errors
    } finally {
      resetToAuthView();
      showLoader(false);
      showToast(t('auth_logged_out'), 'info');
    }
  }

  function resetToAuthView() {
    state.user = null;
    state.profile = null;
    state.activeAssignment = null;
    state.takingStudents = [];
    state.attendanceMap.clear();
    $('app-shell').classList.add('d-none');
    $('admin-view').classList.add('d-none');
    $('lecturer-view').classList.add('d-none');
    $('auth-view').classList.remove('d-none');
    $('signin-form').reset();
    clearAuthAlert();
  }

  function updateNavbarIdentity() {
    if (!state.profile) return;
    const uname = state.profile.username ? ` (@${state.profile.username})` : '';
    $('nav-user-name').textContent = `${state.profile.full_name || ''}${uname}`;
    const badge = $('nav-role-badge');
    const isAdmin = state.profile.role === 'admin';
    badge.textContent = isAdmin ? t('role_admin') : t('role_lecturer');
    badge.className = isAdmin
      ? 'badge rounded-pill bg-primary-subtle text-primary'
      : 'badge rounded-pill bg-success-subtle text-success';
  }

  async function loadAuthenticatedUser(user, showWelcome = false) {
    showLoader(true);
    try {
      const { data: profile, error } = await state.sb
        .from('profiles')
        .select('id, username, email, full_name, role, department_id')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;
      if (!profile) {
        await state.sb.auth.signOut();
        resetToAuthView();
        showAuthAlert(t('auth_err_profile_missing'));
        return;
      }

      state.user = user;
      state.profile = profile;
      updateNavbarIdentity();

      $('auth-view').classList.add('d-none');
      $('app-shell').classList.remove('d-none');

      if (profile.role === 'admin') {
        $('lecturer-view').classList.add('d-none');
        $('admin-view').classList.remove('d-none');
        await loadAdminData();
        switchAdminTab(state.activeAdminTab || 'dashboard');
      } else {
        $('admin-view').classList.add('d-none');
        $('lecturer-view').classList.remove('d-none');
        await loadLecturerData();
        switchLecturerTab('take');
      }

      if (showWelcome) {
        showToast(t('auth_welcome', { name: profile.full_name }), 'success');
      }
    } catch (err) {
      resetToAuthView();
      showAuthAlert(formatSupabaseError(err));
    } finally {
      showLoader(false);
    }
  }

  // --------------------------------------------------------------------------
  // ADMİN PANELİ: VERİ YÜKLEME VE SEKMELER
  // --------------------------------------------------------------------------
  async function loadAdminData() {
    const [deptRes, gradeRes, secRes, profRes, students, assignRes, sessions, annRes, readsRes] = await Promise.all([
      state.sb.from('departments').select('id, name, created_at').order('name', { ascending: true }),
      state.sb.from('grades').select('id, code, name, sort_order, created_at').order('sort_order', { ascending: true }).order('code', { ascending: true }),
      state.sb.from('sections').select('id, name, sort_order, created_at').order('sort_order', { ascending: true }).order('name', { ascending: true }),
      state.sb.from('profiles').select('id, username, email, full_name, role, department_id, created_at').order('full_name', { ascending: true }),
      fetchAllRows(() =>
        state.sb
          .from('students')
          .select('id, student_no, full_name, department_id, grade, section, created_at')
          .order('student_no', { ascending: true })
      ),
      state.sb
        .from('lecturer_assignments')
        .select('id, lecturer_id, department_id, grade, section, course_name, created_at')
        .order('created_at', { ascending: false }),
      fetchAllRows(() =>
        state.sb
          .from('attendance_sessions')
          .select('id, created_at, lecturer_id, department_id, grade, section, course_name, present_count, absent_count, excused_count, notes, details')
          .order('created_at', { ascending: false })
      ),
      state.sb
        .from('announcements')
        .select('id, title, message, priority, target_type, target_department_id, target_user_id, is_pinned, created_by, created_at')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false }),
      state.sb
        .from('announcement_reads')
        .select('announcement_id, user_id, read_at')
    ]);

    if (deptRes.error) throw deptRes.error;
    if (gradeRes.error) throw gradeRes.error;
    if (secRes.error) throw secRes.error;
    if (profRes.error) throw profRes.error;
    if (assignRes.error) throw assignRes.error;
    if (annRes.error) throw annRes.error;
    if (readsRes.error) throw readsRes.error;

    state.departments = deptRes.data || [];
    state.grades = gradeRes.data || [];
    state.sections = secRes.data || [];
    state.profiles = profRes.data || [];
    state.students = students || [];
    state.assignments = assignRes.data || [];
    state.sessions = sessions || [];
    state.announcements = annRes.data || [];
    state.announcementReads = readsRes.data || [];

    populateAllAcademicDropdowns();
    renderAdminAll();
  }

  function renderAdminAll() {
    renderAdminDashboard();
    renderStudentsTable();
    renderDepartmentsList();
    renderGradesList();
    renderSectionsList();
    renderUsersTable();
    renderAssignmentsTable();
    renderAdminAnnouncements();
    renderReportsTable();
    renderAbsencesTable();
  }

  function switchAdminTab(tabName) {
    state.activeAdminTab = tabName;
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-admin-tab') === tabName);
    });
    document.querySelectorAll('.admin-tab-pane').forEach((pane) => {
      pane.classList.toggle('d-none', pane.id !== `admin-tab-${tabName}`);
    });
  }

  // --------------------------------------------------------------------------
  // ADMİN TAB 1: DASHBOARD (ÖZET)
  // --------------------------------------------------------------------------
  function renderAdminDashboard() {
    const lecturersCount = state.profiles.filter((p) => p.role === 'lecturer').length;
    const todaySessionsCount = state.sessions.filter((s) => isSameLocalDay(s.created_at)).length;

    $('kpi-students').textContent = state.students.length;
    $('kpi-lecturers').textContent = lecturersCount;
    $('kpi-departments').textContent = state.departments.length;
    $('kpi-today-sessions').textContent = todaySessionsCount;

    const recentContainer = $('dashboard-recent-list');
    const recent = state.sessions.slice(0, 6);
    if (recent.length === 0) {
      recentContainer.innerHTML = `
        <div class="empty-state py-4">
          <i class="bi bi-clipboard-x"></i>
          <div class="small">${escapeHtml(t('dashboard_no_recent'))}</div>
        </div>
      `;
    } else {
      recentContainer.innerHTML = recent
        .map((s) => {
          const total = (s.present_count || 0) + (s.absent_count || 0) + (s.excused_count || 0);
          const rate = total > 0 ? Math.round(((s.present_count || 0) / total) * 100) : 0;
          return `
            <button type="button" class="list-group-item list-group-item-action py-3 px-3 border-0 border-bottom text-start" data-open-session="${s.id}">
              <div class="d-flex justify-content-between align-items-start gap-2">
                <div class="min-w-0">
                  <div class="fw-bold text-dark text-truncate">${escapeHtml(s.course_name)}</div>
                  <div class="small text-secondary text-truncate">
                    ${escapeHtml(getDepartmentName(s.department_id))} • ${escapeHtml(getGradeLabel(s.grade))} - ${escapeHtml(s.section)} • ${escapeHtml(getProfileName(s.lecturer_id))}
                  </div>
                  <div class="small text-muted mt-1"><i class="bi bi-clock me-1"></i>${escapeHtml(window.I18N.formatDateTime(s.created_at))}</div>
                </div>
                <div class="text-end flex-shrink-0">
                  <span class="badge bg-primary-subtle text-primary rounded-pill mb-1">%${rate}</span>
                  <div class="d-flex gap-1 justify-content-end small">
                    <span class="badge bg-success-subtle text-success">${s.present_count || 0}</span>
                    <span class="badge bg-danger-subtle text-danger">${s.absent_count || 0}</span>
                    ${s.excused_count ? `<span class="badge bg-warning-subtle text-warning-emphasis">${s.excused_count}</span>` : ''}
                  </div>
                </div>
              </div>
            </button>
          `;
        })
        .join('');
    }

    const distContainer = $('dashboard-dept-dist');
    if (state.departments.length === 0) {
      distContainer.innerHTML = `
        <div class="empty-state py-4">
          <i class="bi bi-building"></i>
          <div class="small">${escapeHtml(t('dashboard_no_depts'))}</div>
        </div>
      `;
    } else {
      const countsByDept = new Map();
      state.students.forEach((st) => {
        countsByDept.set(st.department_id, (countsByDept.get(st.department_id) || 0) + 1);
      });
      const totalStudents = Math.max(state.students.length, 1);

      distContainer.innerHTML = state.departments
        .map((dept) => {
          const count = countsByDept.get(dept.id) || 0;
          const pct = Math.round((count / totalStudents) * 100);
          return `
            <div class="mb-3">
              <div class="d-flex justify-content-between align-items-center small mb-1">
                <span class="fw-semibold text-dark">${escapeHtml(dept.name)}</span>
                <span class="text-secondary fw-semibold">${count} <span class="text-muted">(${pct}%)</span></span>
              </div>
              <div class="dept-progress">
                <div class="dept-progress-bar" style="width: ${pct}%;"></div>
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  // --------------------------------------------------------------------------
  // ADMİN TAB 2: ÖĞRENCİ YÖNETİMİ & EXCEL IMPORT / EXPORT
  // --------------------------------------------------------------------------
  function getFilteredStudents() {
    const query = ($('filter-student-search')?.value || '').trim().toLocaleLowerCase(window.I18N.getLocale());
    const deptId = $('filter-student-dept')?.value || '';
    const grade = $('filter-student-grade')?.value || '';
    const section = $('filter-student-section')?.value || '';

    return state.students.filter((st) => {
      if (deptId && st.department_id !== deptId) return false;
      if (grade && String(st.grade) !== String(grade)) return false;
      if (section && st.section !== section) return false;
      if (query) {
        const hay = `${st.student_no} ${st.full_name}`.toLocaleLowerCase(window.I18N.getLocale());
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function renderStudentsTable() {
    const filtered = getFilteredStudents();
    const total = filtered.length;
    $('students-count-badge').textContent = t('students_count_badge', { count: total });

    const totalPages = Math.max(1, Math.ceil(total / STUDENTS_PAGE_SIZE));
    if (state.studentsPage > totalPages) state.studentsPage = totalPages;

    const startIdx = (state.studentsPage - 1) * STUDENTS_PAGE_SIZE;
    const endIdx = Math.min(startIdx + STUDENTS_PAGE_SIZE, total);
    const pageRows = filtered.slice(startIdx, endIdx);

    const tbody = $('students-table-body');
    if (pageRows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-secondary py-5">
            <i class="bi bi-people fs-3 d-block opacity-50 mb-2"></i>
            ${escapeHtml(t('no_data'))}
          </td>
        </tr>
      `;
    } else {
      tbody.innerHTML = pageRows
        .map(
          (st) => `
          <tr>
            <td class="font-mono fw-semibold text-primary">${escapeHtml(st.student_no)}</td>
            <td class="fw-semibold text-dark">${escapeHtml(st.full_name)}</td>
            <td><span class="badge bg-light text-dark border">${escapeHtml(getDepartmentName(st.department_id))}</span></td>
            <td>${escapeHtml(getGradeLabel(st.grade))}</td>
            <td><span class="badge bg-primary-subtle text-primary">${escapeHtml(st.section)}</span></td>
            <td class="text-end text-nowrap">
              <button type="button" class="btn btn-sm btn-outline-warning me-1" data-tutanak-student="${st.id}" title="${escapeHtml(t('tutanak_btn'))}">
                <i class="bi bi-file-earmark-medical"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-primary me-1" data-edit-student="${st.id}" title="${escapeHtml(t('edit'))}">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger" data-delete-student="${st.id}" title="${escapeHtml(t('delete'))}">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        `
        )
        .join('');
    }

    const paginationBar = $('students-pagination');
    if (total === 0) {
      paginationBar.classList.add('d-none');
    } else {
      paginationBar.classList.remove('d-none');
      $('students-page-info').textContent = t('pagination_info', {
        start: startIdx + 1,
        end: endIdx,
        total
      });
      $('students-prev-btn').disabled = state.studentsPage <= 1;
      $('students-next-btn').disabled = state.studentsPage >= totalPages;
    }
  }

  function openStudentModal(student = null) {
    $('student-form').reset();
    if (student) {
      $('student-modal-title').textContent = t('student_modal_edit');
      $('student-id').value = student.id;
      $('student-no').value = student.student_no;
      $('student-fullname').value = student.full_name;
      $('student-dept').value = student.department_id;
      $('student-grade').value = String(student.grade);
      $('student-section').value = student.section;
    } else {
      $('student-modal-title').textContent = t('student_modal_add');
      $('student-id').value = '';
    }
    modals.student.show();
  }

  async function handleSaveStudent(e) {
    e.preventDefault();
    const id = $('student-id').value;
    const payload = {
      student_no: $('student-no').value.trim(),
      full_name: $('student-fullname').value.trim(),
      department_id: $('student-dept').value,
      grade: $('student-grade').value.trim(),
      section: $('student-section').value.trim()
    };

    if (!payload.student_no || !payload.full_name || !payload.department_id || !payload.grade || !payload.section) {
      showToast(t('err_required'), 'warning');
      return;
    }

    const btn = $('student-save-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      let res;
      if (id) {
        res = await state.sb.from('students').update(payload).eq('id', id);
      } else {
        res = await state.sb.from('students').insert(payload);
      }

      if (res.error) {
        if (res.error.code === '23505') {
          showToast(t('student_err_duplicate'), 'danger');
        } else {
          showToast(formatSupabaseError(res.error), 'danger');
        }
        return;
      }

      modals.student.hide();
      showToast(t('student_saved'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function requestDeleteStudent(studentId) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return;
    openConfirmModal(t('student_delete_confirm', { name: st.full_name, no: st.student_no }), async () => {
      const { error } = await state.sb.from('students').delete().eq('id', st.id);
      if (error) {
        showToast(formatSupabaseError(error), 'danger');
        return;
      }
      showToast(t('student_deleted'), 'success');
      await loadAdminData();
    });
  }

  function downloadStudentTemplate() {
    if (typeof XLSX === 'undefined') {
      showToast(t('err_network'), 'danger');
      return;
    }
    const d1 = state.departments[0]?.name || 'Kimya';
    const d2 = state.departments[1]?.name || d1;
    const g1 = state.grades[0]?.code || '1';
    const g2 = state.grades[1]?.code || g1;
    const s1 = state.sections[0]?.name || 'A';
    const s2 = state.sections[1]?.name || s1;

    const sampleRows = [
      { StudentNo: '20240001', FullName: 'Ahmet Yılmaz', Department: d1, Grade: g1, Section: s1 },
      { StudentNo: '20240002', FullName: 'Zeynep Kaya', Department: d1, Grade: g1, Section: s1 },
      { StudentNo: '20240003', FullName: 'Mehmet Demir', Department: d2, Grade: g2, Section: s2 }
    ];

    const ws = XLSX.utils.json_to_sheet(sampleRows, {
      header: ['StudentNo', 'FullName', 'Department', 'Grade', 'Section']
    });
    ws['!cols'] = [{ wch: 15 }, { wch: 26 }, { wch: 22 }, { wch: 12 }, { wch: 12 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, 'ogrenci_yukleme_sablonu.xlsx');
    showToast(t('template_downloaded'), 'info');
  }

  function exportStudentsToExcel() {
    if (typeof XLSX === 'undefined') return;
    const filtered = getFilteredStudents();
    if (filtered.length === 0) {
      showToast(t('no_data'), 'warning');
      return;
    }
    const rows = filtered.map((st) => ({
      StudentNo: st.student_no,
      FullName: st.full_name,
      Department: getDepartmentName(st.department_id),
      Grade: st.grade,
      Section: st.section
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [{ wch: 16 }, { wch: 28 }, { wch: 22 }, { wch: 12 }, { wch: 12 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `ogrenciler_${toLocalYmd(new Date())}.xlsx`);
    showToast(t('excel_exported'), 'success');
  }

  function resetImportModal() {
    $('excel-file-input').value = '';
    $('import-preview-area').classList.add('d-none');
    $('import-errors-box').classList.add('d-none');
    $('import-preview-tbody').innerHTML = '';
    $('confirm-import-btn').disabled = true;
    $('confirm-import-label').textContent = t('students_import_btn');
    state.importParsedRows = [];
    state.importInvalidErrors = [];
    state.importMissingDepts = [];
    state.importMissingGrades = [];
    state.importMissingSections = [];
  }

  function normalizeRowKeys(rawRow) {
    const mapped = {};
    Object.keys(rawRow).forEach((k) => {
      const norm = k.toString().trim().toLowerCase().replace(/[\s_-]+/g, '');
      mapped[norm] = rawRow[k];
    });
    return {
      studentNo: mapped.studentno ?? mapped.ogrencino ?? mapped.no ?? mapped.id ?? '',
      fullName: mapped.fullname ?? mapped.adsoyad ?? mapped.name ?? mapped.isim ?? '',
      department: mapped.department ?? mapped.bolum ?? mapped.dept ?? '',
      grade: mapped.grade ?? mapped.sinif ?? mapped.class ?? mapped.year ?? '',
      section: mapped.section ?? mapped.sube ?? mapped.group ?? ''
    };
  }

  async function parseExcelImportFile() {
    const fileInput = $('excel-file-input');
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;

    if (typeof XLSX === 'undefined') {
      showToast(t('err_network'), 'danger');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

      const autoCreateMissing = $('import-auto-create-missing').checked;

      const existingDeptMap = new Map();
      state.departments.forEach((d) => existingDeptMap.set(d.name.trim().toLocaleLowerCase('tr-TR'), d));

      const existingGradeMap = new Map();
      state.grades.forEach((g) => {
        existingGradeMap.set(g.code.trim().toLocaleLowerCase('tr-TR'), g);
        existingGradeMap.set(g.name.trim().toLocaleLowerCase('tr-TR'), g);
      });

      const existingSectionMap = new Map();
      state.sections.forEach((s) => existingSectionMap.set(s.name.trim().toLocaleLowerCase('tr-TR'), s));

      const validByStudentNo = new Map();
      const errors = [];
      const missingDeptMap = new Map();
      const missingGradeMap = new Map();
      const missingSectionMap = new Map();

      rawRows.forEach((raw, idx) => {
        const rowNum = idx + 2;
        const n = normalizeRowKeys(raw);
        const studentNo = String(n.studentNo).trim();
        const fullName = String(n.fullName).trim();
        const deptName = String(n.department).trim();
        const rawGrade = String(n.grade).trim();
        const rawSection = String(n.section).trim();

        if (!studentNo && !fullName && !deptName && !rawGrade && !rawSection) return;

        if (!studentNo || !fullName || !deptName || !rawGrade || !rawSection) {
          errors.push(t('import_err_row_missing', { row: rowNum }));
          return;
        }

        // Bölüm eşleştirme
        const deptKey = deptName.toLocaleLowerCase('tr-TR');
        const matchedDept = existingDeptMap.get(deptKey);
        if (!matchedDept && !autoCreateMissing) {
          errors.push(t('import_err_dept_unknown', { row: rowNum, val: deptName }));
          return;
        }
        if (!matchedDept && autoCreateMissing && !missingDeptMap.has(deptKey)) {
          missingDeptMap.set(deptKey, deptName);
        }

        // Sınıf eşleştirme (kod veya görünen ad ile)
        const gradeKey = rawGrade.toLocaleLowerCase('tr-TR');
        const matchedGrade = existingGradeMap.get(gradeKey);
        if (!matchedGrade && !autoCreateMissing) {
          errors.push(t('import_err_grade_unknown', { row: rowNum, val: rawGrade }));
          return;
        }
        if (!matchedGrade && autoCreateMissing && !missingGradeMap.has(gradeKey)) {
          missingGradeMap.set(gradeKey, rawGrade);
        }

        // Şube eşleştirme
        const secKey = rawSection.toLocaleLowerCase('tr-TR');
        const matchedSection = existingSectionMap.get(secKey);
        if (!matchedSection && !autoCreateMissing) {
          errors.push(t('import_err_section_unknown', { row: rowNum, val: rawSection }));
          return;
        }
        const canonicalSection = matchedSection
          ? matchedSection.name
          : (missingSectionMap.get(secKey) || (rawSection.length === 1 ? rawSection.toUpperCase() : rawSection));
        if (!matchedSection && autoCreateMissing && !missingSectionMap.has(secKey)) {
          missingSectionMap.set(secKey, canonicalSection);
        }

        validByStudentNo.set(studentNo, {
          student_no: studentNo,
          full_name: fullName,
          department_name: matchedDept ? matchedDept.name : missingDeptMap.get(deptKey),
          department_id: matchedDept ? matchedDept.id : null,
          grade: matchedGrade ? matchedGrade.code : missingGradeMap.get(gradeKey),
          section: canonicalSection
        });
      });

      state.importParsedRows = Array.from(validByStudentNo.values());
      state.importInvalidErrors = errors;
      state.importMissingDepts = Array.from(missingDeptMap.values());
      state.importMissingGrades = Array.from(missingGradeMap.values());
      state.importMissingSections = Array.from(missingSectionMap.values());

      renderImportPreview();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    }
  }

  function renderImportPreview() {
    $('import-preview-area').classList.remove('d-none');
    $('import-valid-badge').textContent = t('import_preview_valid', { count: state.importParsedRows.length });
    $('import-invalid-badge').textContent = t('import_preview_invalid', { count: state.importInvalidErrors.length });
    $('import-invalid-badge').classList.toggle('d-none', state.importInvalidErrors.length === 0);

    const errBox = $('import-errors-box');
    if (state.importInvalidErrors.length > 0) {
      errBox.classList.remove('d-none');
      errBox.innerHTML = state.importInvalidErrors
        .slice(0, 30)
        .map((e) => `<div>• ${escapeHtml(e)}</div>`)
        .join('');
    } else {
      errBox.classList.add('d-none');
      errBox.innerHTML = '';
    }

    const tbody = $('import-preview-tbody');
    tbody.innerHTML = state.importParsedRows
      .slice(0, 50)
      .map(
        (r) => `
        <tr>
          <td class="font-mono">${escapeHtml(r.student_no)}</td>
          <td>${escapeHtml(r.full_name)}</td>
          <td>${escapeHtml(r.department_name)}</td>
          <td>${escapeHtml(r.grade)}</td>
          <td>${escapeHtml(r.section)}</td>
        </tr>
      `
      )
      .join('');

    const confirmBtn = $('confirm-import-btn');
    if (state.importParsedRows.length > 0) {
      confirmBtn.disabled = false;
      $('confirm-import-label').textContent = t('import_confirm_btn', { count: state.importParsedRows.length });
    } else {
      confirmBtn.disabled = true;
      $('confirm-import-label').textContent = t('import_no_rows');
    }
  }

  async function handleConfirmBulkImport() {
    if (state.importParsedRows.length === 0) return;

    const btn = $('confirm-import-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      // 1. Eksik bölümleri oluştur
      if (state.importMissingDepts.length > 0) {
        const toInsert = state.importMissingDepts.map((name) => ({ name }));
        const { error: deptErr } = await state.sb
          .from('departments')
          .upsert(toInsert, { onConflict: 'name', ignoreDuplicates: true });
        if (deptErr) throw deptErr;

        const { data: refreshedDepts, error: fetchDeptErr } = await state.sb
          .from('departments')
          .select('id, name, created_at');
        if (fetchDeptErr) throw fetchDeptErr;
        state.departments = refreshedDepts || [];
      }

      // 2. Eksik sınıfları oluştur
      if (state.importMissingGrades.length > 0) {
        let nextOrder = state.grades.reduce((m, g) => Math.max(m, g.sort_order || 0), 0) + 1;
        const toInsert = state.importMissingGrades.map((code) => ({
          code,
          name: /^\d+$/.test(code) ? `${code}. Sınıf` : code,
          sort_order: nextOrder++
        }));
        const { error: gradeErr } = await state.sb
          .from('grades')
          .upsert(toInsert, { onConflict: 'code', ignoreDuplicates: true });
        if (gradeErr) throw gradeErr;
      }

      // 3. Eksik şubeleri oluştur
      if (state.importMissingSections.length > 0) {
        let nextOrder = state.sections.reduce((m, s) => Math.max(m, s.sort_order || 0), 0) + 1;
        const toInsert = state.importMissingSections.map((name) => ({
          name,
          sort_order: nextOrder++
        }));
        const { error: secErr } = await state.sb
          .from('sections')
          .upsert(toInsert, { onConflict: 'name', ignoreDuplicates: true });
        if (secErr) throw secErr;
      }

      const deptMap = new Map();
      state.departments.forEach((d) => deptMap.set(d.name.trim().toLocaleLowerCase('tr-TR'), d.id));

      const upsertPayload = state.importParsedRows.map((row) => ({
        student_no: row.student_no,
        full_name: row.full_name,
        department_id: row.department_id || deptMap.get(row.department_name.trim().toLocaleLowerCase('tr-TR')),
        grade: row.grade,
        section: row.section
      }));

      // 4. 200'lük paketler halinde upsert
      const BATCH = 200;
      for (let i = 0; i < upsertPayload.length; i += BATCH) {
        const chunk = upsertPayload.slice(i, i + BATCH);
        const { error } = await state.sb
          .from('students')
          .upsert(chunk, { onConflict: 'student_no' });
        if (error) throw error;
      }

      modals.import.hide();
      showToast(t('import_success', { count: upsertPayload.length }), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  // --------------------------------------------------------------------------
  // ADMİN TAB 3: AKADEMİK YAPI (BÖLÜMLER, SINIFLAR, ŞUBELER — EKLE/DÜZENLE/SİL)
  // --------------------------------------------------------------------------
  function renderDepartmentsList() {
    $('dept-count-badge').textContent = state.departments.length;
    const list = $('departments-list');
    if (state.departments.length === 0) {
      list.innerHTML = `<div class="text-secondary small text-center py-3">${escapeHtml(t('dashboard_no_depts'))}</div>`;
      return;
    }

    const stuCounts = new Map();
    state.students.forEach((s) => stuCounts.set(s.department_id, (stuCounts.get(s.department_id) || 0) + 1));

    list.innerHTML = state.departments
      .map(
        (dept) => `
        <div class="list-group-item px-0 py-2.5 d-flex justify-content-between align-items-center gap-2">
          <div class="min-w-0">
            <div class="fw-semibold text-dark text-truncate">${escapeHtml(dept.name)}</div>
            <small class="text-secondary">${escapeHtml(t('students_count_badge', { count: stuCounts.get(dept.id) || 0 }))}</small>
          </div>
          <div class="d-flex gap-1 flex-shrink-0">
            <button type="button" class="btn btn-sm btn-outline-primary" data-edit-dept="${dept.id}" title="${escapeHtml(t('edit'))}">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-delete-dept="${dept.id}" title="${escapeHtml(t('delete'))}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      `
      )
      .join('');
  }

  async function handleAddDepartment(e) {
    e.preventDefault();
    const input = $('new-department-name');
    const name = input.value.trim();
    if (!name) return;

    const btn = e.target.querySelector('button[type="submit"]');
    setButtonLoading(btn, true, t('saving'));
    try {
      const { error } = await state.sb.from('departments').insert({ name });
      if (error) {
        if (error.code === '23505') {
          showToast(t('dept_err_duplicate'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }

      input.value = '';
      showToast(t('dept_added'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function openDeptEditModal(deptId) {
    const dept = state.departments.find((d) => d.id === deptId);
    if (!dept) return;
    $('edit-dept-id').value = dept.id;
    $('edit-dept-name').value = dept.name;
    modals.dept.show();
  }

  async function handleSaveDeptEdit(e) {
    e.preventDefault();
    const id = $('edit-dept-id').value;
    const name = $('edit-dept-name').value.trim();
    if (!id || !name) {
      showToast(t('err_required'), 'warning');
      return;
    }

    const btn = $('dept-save-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      const { error } = await state.sb.from('departments').update({ name }).eq('id', id);
      if (error) {
        if (error.code === '23505') {
          showToast(t('dept_err_duplicate'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }
      modals.dept.hide();
      showToast(t('dept_updated'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function requestDeleteDepartment(deptId) {
    const dept = state.departments.find((d) => d.id === deptId);
    if (!dept) return;
    openConfirmModal(t('dept_delete_confirm', { name: dept.name }), async () => {
      const { error } = await state.sb.from('departments').delete().eq('id', dept.id);
      if (error) {
        if (error.code === '23503') {
          showToast(t('dept_err_in_use'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }
      showToast(t('dept_deleted'), 'success');
      await loadAdminData();
    });
  }

  // --- Sınıflar (Grades) ---
  function renderGradesList() {
    const list = $('grades-list');
    if (state.grades.length === 0) {
      list.innerHTML = `<div class="text-secondary small text-center py-3">${escapeHtml(t('grades_empty'))}</div>`;
      return;
    }

    const stuCounts = new Map();
    state.students.forEach((s) => stuCounts.set(String(s.grade), (stuCounts.get(String(s.grade)) || 0) + 1));

    list.innerHTML = state.grades
      .map(
        (g) => `
        <div class="list-group-item px-0 py-2.5 d-flex justify-content-between align-items-center gap-2">
          <div class="min-w-0">
            <div class="d-flex align-items-center gap-2">
              <span class="badge bg-primary-subtle text-primary font-mono">${escapeHtml(g.code)}</span>
              <span class="fw-semibold text-dark text-truncate">${escapeHtml(getGradeLabel(g.code))}</span>
            </div>
            <small class="text-secondary">
              ${escapeHtml(t('students_count_badge', { count: stuCounts.get(String(g.code)) || 0 }))} • ${escapeHtml(t('sort_order'))}: ${g.sort_order}
            </small>
          </div>
          <div class="d-flex gap-1 flex-shrink-0">
            <button type="button" class="btn btn-sm btn-outline-primary" data-edit-grade="${g.id}" title="${escapeHtml(t('edit'))}">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-delete-grade="${g.id}" title="${escapeHtml(t('delete'))}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function openGradeModal(grade = null) {
    $('grade-form').reset();
    if (grade) {
      $('grade-modal-title').textContent = t('grade_modal_edit');
      $('grade-id').value = grade.id;
      $('grade-code').value = grade.code;
      $('grade-name').value = grade.name;
      $('grade-sort-order').value = grade.sort_order ?? 0;
    } else {
      $('grade-modal-title').textContent = t('grade_modal_add');
      $('grade-id').value = '';
      const nextOrder = state.grades.reduce((m, g) => Math.max(m, g.sort_order || 0), 0) + 1;
      $('grade-sort-order').value = nextOrder;
    }
    modals.grade.show();
  }

  async function handleSaveGrade(e) {
    e.preventDefault();
    const id = $('grade-id').value;
    const code = $('grade-code').value.trim();
    const name = $('grade-name').value.trim();
    const sortOrder = parseInt($('grade-sort-order').value, 10) || 0;

    if (!code || !name) {
      showToast(t('err_required'), 'warning');
      return;
    }

    const btn = $('grade-save-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      let res;
      if (id) {
        res = await state.sb.from('grades').update({ code, name, sort_order: sortOrder }).eq('id', id);
      } else {
        res = await state.sb.from('grades').insert({ code, name, sort_order: sortOrder });
      }

      if (res.error) {
        if (res.error.code === '23505') {
          showToast(t('grade_err_duplicate'), 'warning');
        } else {
          showToast(formatSupabaseError(res.error), 'danger');
        }
        return;
      }

      modals.grade.hide();
      showToast(id ? t('grade_updated') : t('grade_added'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function requestDeleteGrade(gradeId) {
    const g = state.grades.find((x) => x.id === gradeId);
    if (!g) return;
    openConfirmModal(t('grade_delete_confirm', { name: getGradeLabel(g.code) }), async () => {
      const { error } = await state.sb.from('grades').delete().eq('id', g.id);
      if (error) {
        if (error.code === '23503') {
          showToast(t('grade_err_in_use'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }
      showToast(t('grade_deleted'), 'success');
      await loadAdminData();
    });
  }

  // --- Şubeler (Sections) ---
  function renderSectionsList() {
    $('section-count-badge').textContent = state.sections.length;
    const list = $('sections-list');
    if (state.sections.length === 0) {
      list.innerHTML = `<div class="text-secondary small text-center py-3">${escapeHtml(t('sections_empty'))}</div>`;
      return;
    }

    const stuCounts = new Map();
    state.students.forEach((s) => stuCounts.set(s.section, (stuCounts.get(s.section) || 0) + 1));

    list.innerHTML = state.sections
      .map(
        (sec) => `
        <div class="list-group-item px-0 py-2.5 d-flex justify-content-between align-items-center gap-2">
          <div class="min-w-0">
            <div class="d-flex align-items-center gap-2">
              <span class="badge bg-primary-subtle text-primary fw-bold">${escapeHtml(sec.name)}</span>
              <span class="fw-semibold text-dark text-truncate">${escapeHtml(getSectionLabel(sec.name))}</span>
            </div>
            <small class="text-secondary">
              ${escapeHtml(t('students_count_badge', { count: stuCounts.get(sec.name) || 0 }))} • ${escapeHtml(t('sort_order'))}: ${sec.sort_order}
            </small>
          </div>
          <div class="d-flex gap-1 flex-shrink-0">
            <button type="button" class="btn btn-sm btn-outline-primary" data-edit-section="${sec.id}" title="${escapeHtml(t('edit'))}">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-outline-danger" data-delete-section="${sec.id}" title="${escapeHtml(t('delete'))}">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      `
      )
      .join('');
  }

  async function handleAddSection(e) {
    e.preventDefault();
    const input = $('new-section-name');
    const raw = input.value.trim();
    if (!raw) return;
    const name = raw.length === 1 ? raw.toUpperCase() : raw;
    const nextOrder = state.sections.reduce((m, s) => Math.max(m, s.sort_order || 0), 0) + 1;

    const btn = e.target.querySelector('button[type="submit"]');
    setButtonLoading(btn, true, t('saving'));
    try {
      const { error } = await state.sb.from('sections').insert({ name, sort_order: nextOrder });
      if (error) {
        if (error.code === '23505') {
          showToast(t('section_err_duplicate'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }

      input.value = '';
      showToast(t('section_added'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function openSectionEditModal(sectionId) {
    const sec = state.sections.find((s) => s.id === sectionId);
    if (!sec) return;
    $('section-modal-title').textContent = t('section_modal_edit');
    $('section-id').value = sec.id;
    $('section-name').value = sec.name;
    $('section-sort-order').value = sec.sort_order ?? 0;
    modals.section.show();
  }

  async function handleSaveSection(e) {
    e.preventDefault();
    const id = $('section-id').value;
    const name = $('section-name').value.trim();
    const sortOrder = parseInt($('section-sort-order').value, 10) || 0;

    if (!id || !name) {
      showToast(t('err_required'), 'warning');
      return;
    }

    const btn = $('section-save-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      const { error } = await state.sb.from('sections').update({ name, sort_order: sortOrder }).eq('id', id);
      if (error) {
        if (error.code === '23505') {
          showToast(t('section_err_duplicate'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }

      modals.section.hide();
      showToast(t('section_updated'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function requestDeleteSection(sectionId) {
    const sec = state.sections.find((s) => s.id === sectionId);
    if (!sec) return;
    openConfirmModal(t('section_delete_confirm', { name: sec.name }), async () => {
      const { error } = await state.sb.from('sections').delete().eq('id', sec.id);
      if (error) {
        if (error.code === '23503') {
          showToast(t('section_err_in_use'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }
      showToast(t('section_deleted'), 'success');
      await loadAdminData();
    });
  }

  // --------------------------------------------------------------------------
  // ADMİN TAB 4: DOĞRUDAN KULLANICI YÖNETİMİ VE DERS GÖREVLENDİRMELERİ
  // --------------------------------------------------------------------------
  function setUserRoleSelection(role) {
    const normalized = role === 'admin' ? 'admin' : 'lecturer';
    $('user-role').value = normalized;
    document.querySelectorAll('[data-role-choice]').forEach((card) => {
      card.classList.toggle('active', card.getAttribute('data-role-choice') === normalized);
    });
    $('user-admin-role-alert').classList.toggle('d-none', normalized !== 'admin');
  }

  function renderCreatedCredsBanner() {
    const banner = $('created-user-creds-banner');
    if (!state.lastCreatedCreds) {
      banner.classList.add('d-none');
      return;
    }
    const c = state.lastCreatedCreds;
    const roleText = c.role === 'admin' ? t('role_admin') : t('role_lecturer');
    $('created-user-creds-text').textContent = `${c.fullName} (${roleText}) | @${c.username} | ${c.password}`;
    banner.classList.remove('d-none');
  }

  async function copyCreatedUserCreds() {
    if (!state.lastCreatedCreds) return;
    const c = state.lastCreatedCreds;
    const roleText = c.role === 'admin' ? t('role_admin') : t('role_lecturer');
    const url = window.location.origin + window.location.pathname;
    const text = `${t('app_title')}\n${t('full_name')}: ${c.fullName}\n${t('user_role')}: ${roleText}\n${t('auth_username')}: ${c.username}\n${t('auth_password')}: ${c.password}\nURL: ${url}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(t('user_creds_copied'), 'success');
    } catch {
      showToast(t('err_network'), 'warning');
    }
  }

  function renderUsersTable() {
    const adminsCount = state.profiles.filter((p) => p.role === 'admin').length;
    const lecturersCount = state.profiles.filter((p) => p.role === 'lecturer').length;
    $('users-role-summary-badge').textContent = t('users_role_summary', {
      admins: adminsCount,
      lecturers: lecturersCount
    });
    renderCreatedCredsBanner();

    const query = ($('filter-user-search')?.value || '').trim().toLocaleLowerCase(window.I18N.getLocale());
    const roleFilter = $('filter-user-role')?.value || '';

    const assignCountByUser = new Map();
    state.assignments.forEach((a) => {
      assignCountByUser.set(a.lecturer_id, (assignCountByUser.get(a.lecturer_id) || 0) + 1);
    });

    const filtered = state.profiles.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (query) {
        const hay = `${u.full_name || ''} ${u.username || ''}`.toLocaleLowerCase(window.I18N.getLocale());
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const tbody = $('users-table-body');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-secondary py-4">${escapeHtml(t('no_data'))}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((u) => {
        const isAdmin = u.role === 'admin';
        const isSelf = state.user && u.id === state.user.id;
        const courseCount = assignCountByUser.get(u.id) || 0;
        return `
          <tr>
            <td>
              <div class="fw-semibold text-dark">${escapeHtml(u.full_name)}</div>
              <small class="text-secondary">${escapeHtml(t('user_assigned_count', { count: courseCount }))}</small>
            </td>
            <td class="font-mono small fw-semibold text-primary">@${escapeHtml(u.username || '-')}</td>
            <td>${u.department_id ? escapeHtml(getDepartmentName(u.department_id)) : '<span class="text-muted">-</span>'}</td>
            <td>
              <span class="badge rounded-pill ${isAdmin ? 'bg-primary-subtle text-primary' : 'bg-success-subtle text-success'}">
                ${escapeHtml(isAdmin ? t('role_admin') : t('role_lecturer'))}
              </span>
            </td>
            <td class="text-end text-nowrap">
              <button type="button" class="btn btn-sm btn-outline-info me-1" data-message-user="${u.id}" title="${escapeHtml(t('user_send_message'))}">
                <i class="bi bi-chat-dots"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-success me-1" data-quick-assign-user="${u.id}" title="${escapeHtml(t('user_quick_assign'))}">
                <i class="bi bi-journal-plus"></i>
                <span class="d-none d-xl-inline ms-1">${escapeHtml(t('user_quick_assign'))}</span>
              </button>
              <button type="button" class="btn btn-sm btn-outline-primary me-1" data-edit-user="${u.id}" title="${escapeHtml(t('edit'))}">
                <i class="bi bi-pencil"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger" data-delete-user="${u.id}" ${isSelf ? 'disabled' : ''} title="${escapeHtml(t('delete'))}">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function openUserModal(user = null) {
    $('user-form').reset();
    const pwdInput = $('user-password');
    const pwdToggle = document.querySelector('.toggle-pwd-btn[data-target="user-password"]');

    if (user) {
      $('user-modal-title').textContent = t('user_modal_edit');
      $('user-id').value = user.id;
      $('user-fullname').value = user.full_name || '';
      $('user-username').value = user.username || '';
      $('user-dept').value = user.department_id || '';
      setUserRoleSelection(user.role || 'lecturer');
      pwdInput.value = '';
      pwdInput.required = false;
      pwdInput.type = 'password';
      if (pwdToggle) pwdToggle.innerHTML = '<i class="bi bi-eye"></i>';
      $('user-instant-banner').classList.add('d-none');
      $('user-password-hint').classList.remove('d-none');
    } else {
      $('user-modal-title').textContent = t('user_modal_add');
      $('user-id').value = '';
      setUserRoleSelection('lecturer');
      pwdInput.value = '';
      pwdInput.required = true;
      pwdInput.type = 'text';
      if (pwdToggle) pwdToggle.innerHTML = '<i class="bi bi-eye-slash"></i>';
      $('user-instant-banner').classList.remove('d-none');
      $('user-password-hint').classList.add('d-none');
    }

    modals.user.show();
  }

  async function handleSaveUser(e) {
    e.preventDefault();
    const id = $('user-id').value;
    const fullName = $('user-fullname').value.trim();
    const username = $('user-username').value.trim().toLowerCase();
    const password = $('user-password').value;
    const deptId = $('user-dept').value || null;
    const role = $('user-role').value;

    if (!fullName || !username) {
      showToast(t('err_required'), 'warning');
      return;
    }
    if (!/^[a-z0-9._-]{3,}$/.test(username)) {
      showToast(t('user_err_invalid_username'), 'warning');
      return;
    }
    if (!id && password.length < 6) {
      showToast(t('auth_err_password_len'), 'warning');
      return;
    }
    if (id && password.length > 0 && password.length < 6) {
      showToast(t('auth_err_password_len'), 'warning');
      return;
    }
    if (id && id === state.user.id && role !== 'admin') {
      showToast(t('user_self_demote_err'), 'warning');
      return;
    }

    const btn = $('user-save-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      if (id) {
        const { error } = await state.sb.rpc('admin_update_user', {
          p_user_id: id,
          p_full_name: fullName,
          p_username: username,
          p_password: password.trim() ? password : null,
          p_role: role,
          p_department_id: deptId
        });
        if (error) {
          showToast(formatSupabaseError(error), 'danger');
          return;
        }
        if (id === state.user.id) {
          state.profile.full_name = fullName;
          state.profile.username = username;
          updateNavbarIdentity();
        }
        modals.user.hide();
        showToast(t('user_updated'), 'success');
      } else {
        const { error } = await state.sb.rpc('admin_create_user', {
          p_username: username,
          p_password: password,
          p_full_name: fullName,
          p_role: role,
          p_department_id: deptId
        });
        if (error) {
          showToast(formatSupabaseError(error), 'danger');
          return;
        }
        state.lastCreatedCreds = { fullName, username, password, role };
        modals.user.hide();
        showToast(t('user_created'), 'success');
      }

      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function requestDeleteUser(userId) {
    const u = state.profiles.find((p) => p.id === userId);
    if (!u) return;
    if (u.id === state.user.id) {
      showToast(t('user_err_self_delete'), 'warning');
      return;
    }
    openConfirmModal(t('user_delete_confirm', { name: u.full_name, username: u.username || '-' }), async () => {
      const { error } = await state.sb.rpc('admin_delete_user', { p_user_id: u.id });
      if (error) {
        showToast(formatSupabaseError(error), 'danger');
        return;
      }
      showToast(t('user_deleted'), 'success');
      await loadAdminData();
    });
  }

  function quickAssignLecturer(userId) {
    const u = state.profiles.find((p) => p.id === userId);
    if (!u) return;
    $('assign-lecturer').value = u.id;
    if (u.department_id) {
      $('assign-department').value = u.department_id;
    }
    $('filter-assignments-lecturer').value = u.id;
    renderAssignmentsTable();
    $('assignments-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('assign-course').focus();
  }

  function renderAssignmentsTable() {
    const filterLecturerId = $('filter-assignments-lecturer')?.value || '';
    const list = filterLecturerId
      ? state.assignments.filter((a) => a.lecturer_id === filterLecturerId)
      : state.assignments;

    const tbody = $('assignments-table-body');
    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center text-secondary py-4 small">${escapeHtml(t('assign_empty'))}</td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list
      .map(
        (a) => `
        <tr>
          <td class="fw-semibold text-dark">${escapeHtml(getProfileName(a.lecturer_id))}</td>
          <td>${escapeHtml(a.course_name)}</td>
          <td><span class="badge bg-light text-dark border">${escapeHtml(getDepartmentName(a.department_id))}</span></td>
          <td class="text-nowrap">${escapeHtml(getGradeLabel(a.grade))} - <span class="fw-bold text-primary">${escapeHtml(a.section)}</span></td>
          <td class="text-end">
            <button type="button" class="btn btn-sm btn-outline-danger" data-delete-assign="${a.id}" title="${escapeHtml(t('delete'))}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `
      )
      .join('');
  }

  async function handleAddAssignment(e) {
    e.preventDefault();
    const payload = {
      lecturer_id: $('assign-lecturer').value,
      department_id: $('assign-department').value,
      grade: $('assign-grade').value.trim(),
      section: $('assign-section').value.trim(),
      course_name: $('assign-course').value.trim()
    };

    if (!payload.lecturer_id || !payload.department_id || !payload.grade || !payload.section || !payload.course_name) {
      showToast(t('err_required'), 'warning');
      return;
    }

    const btn = e.target.querySelector('button[type="submit"]');
    setButtonLoading(btn, true, t('saving'));
    try {
      const { error } = await state.sb.from('lecturer_assignments').insert(payload);
      if (error) {
        if (error.code === '23505') {
          showToast(t('assign_err_duplicate'), 'warning');
        } else {
          showToast(formatSupabaseError(error), 'danger');
        }
        return;
      }

      $('assign-course').value = '';
      showToast(t('assign_added'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function requestDeleteAssignment(assignId) {
    const a = state.assignments.find((x) => x.id === assignId);
    if (!a) return;
    const msg = t('assign_delete_confirm', {
      lecturer: getProfileName(a.lecturer_id),
      course: a.course_name,
      dept: getDepartmentName(a.department_id),
      grade: getGradeLabel(a.grade),
      section: a.section
    });
    openConfirmModal(msg, async () => {
      const { error } = await state.sb.from('lecturer_assignments').delete().eq('id', a.id);
      if (error) {
        showToast(formatSupabaseError(error), 'danger');
        return;
      }
      showToast(t('assign_deleted'), 'success');
      await loadAdminData();
    });
  }

  // --------------------------------------------------------------------------
  // ADMİN TAB 5: DUYURU VE MESAJ SİSTEMİ
  // --------------------------------------------------------------------------
  function getPriorityBadge(priority) {
    if (priority === 'urgent') {
      return `<span class="badge bg-danger rounded-pill"><i class="bi bi-exclamation-octagon-fill me-1"></i>${escapeHtml(t('ann_priority_urgent'))}</span>`;
    }
    if (priority === 'important') {
      return `<span class="badge bg-warning text-dark rounded-pill"><i class="bi bi-exclamation-triangle-fill me-1"></i>${escapeHtml(t('ann_priority_important'))}</span>`;
    }
    return `<span class="badge bg-primary-subtle text-primary rounded-pill"><i class="bi bi-info-circle-fill me-1"></i>${escapeHtml(t('ann_priority_info'))}</span>`;
  }

  function getTargetBadge(ann) {
    if (ann.target_type === 'department') {
      return `<span class="badge bg-light text-dark border"><i class="bi bi-building me-1"></i>${escapeHtml(getDepartmentName(ann.target_department_id))}</span>`;
    }
    if (ann.target_type === 'user') {
      return `<span class="badge bg-info-subtle text-info-emphasis"><i class="bi bi-envelope-paper me-1"></i>${escapeHtml(t('ann_direct_badge'))}: ${escapeHtml(getProfileName(ann.target_user_id))}</span>`;
    }
    return `<span class="badge bg-light text-dark border"><i class="bi bi-people me-1"></i>${escapeHtml(t('ann_target_all'))}</span>`;
  }

  function syncAnnouncementTargetFields() {
    const type = $('ann-target-type').value;
    $('ann-target-dept-wrap').classList.toggle('d-none', type !== 'department');
    $('ann-target-user-wrap').classList.toggle('d-none', type !== 'user');
    $('ann-target-dept').required = type === 'department';
    $('ann-target-user').required = type === 'user';
  }

  function openAnnouncementModal(ann = null, presetUserId = null) {
    $('announcement-form').reset();
    if (ann) {
      $('ann-modal-title').textContent = t('ann_modal_edit');
      $('ann-id').value = ann.id;
      $('ann-title').value = ann.title || '';
      $('ann-message').value = ann.message || '';
      $('ann-target-type').value = ann.target_type || 'all';
      $('ann-target-dept').value = ann.target_department_id || '';
      $('ann-target-user').value = ann.target_user_id || '';
      $('ann-priority').value = ann.priority || 'info';
      $('ann-pinned').checked = Boolean(ann.is_pinned);
    } else {
      $('ann-modal-title').textContent = t('ann_modal_add');
      $('ann-id').value = '';
      $('ann-priority').value = 'info';
      $('ann-pinned').checked = false;
      if (presetUserId) {
        $('ann-target-type').value = 'user';
        $('ann-target-user').value = presetUserId;
      } else {
        $('ann-target-type').value = 'all';
      }
    }
    syncAnnouncementTargetFields();
    modals.announcement.show();
  }

  async function handleSaveAnnouncement(e) {
    e.preventDefault();
    const id = $('ann-id').value;
    const title = $('ann-title').value.trim();
    const message = $('ann-message').value.trim();
    const targetType = $('ann-target-type').value;
    const targetDeptId = targetType === 'department' ? $('ann-target-dept').value || null : null;
    const targetUserId = targetType === 'user' ? $('ann-target-user').value || null : null;
    const priority = $('ann-priority').value;
    const isPinned = $('ann-pinned').checked;

    if (!title || !message) {
      showToast(t('err_required'), 'warning');
      return;
    }
    if (targetType === 'department' && !targetDeptId) {
      showToast(t('err_required'), 'warning');
      return;
    }
    if (targetType === 'user' && !targetUserId) {
      showToast(t('err_required'), 'warning');
      return;
    }

    const payload = {
      title,
      message,
      priority,
      target_type: targetType,
      target_department_id: targetDeptId,
      target_user_id: targetUserId,
      is_pinned: isPinned
    };

    const btn = $('ann-save-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      let res;
      if (id) {
        res = await state.sb.from('announcements').update(payload).eq('id', id);
      } else {
        res = await state.sb.from('announcements').insert({ ...payload, created_by: state.user.id });
      }
      if (res.error) {
        showToast(formatSupabaseError(res.error), 'danger');
        return;
      }

      modals.announcement.hide();
      showToast(id ? t('ann_updated') : t('ann_saved'), 'success');
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function requestDeleteAnnouncement(annId) {
    const ann = state.announcements.find((a) => a.id === annId);
    if (!ann) return;
    openConfirmModal(t('ann_delete_confirm', { title: ann.title }), async () => {
      const { error } = await state.sb.from('announcements').delete().eq('id', ann.id);
      if (error) {
        showToast(formatSupabaseError(error), 'danger');
        return;
      }
      showToast(t('ann_deleted'), 'success');
      await loadAdminData();
    });
  }

  function renderAdminAnnouncements() {
    $('admin-ann-count-badge').textContent = state.announcements.length;
    const container = $('admin-announcements-list');
    if (state.announcements.length === 0) {
      container.innerHTML = `
        <div class="card surface-card border-0">
          <div class="empty-state">
            <i class="bi bi-megaphone"></i>
            <div class="small">${escapeHtml(t('ann_empty'))}</div>
          </div>
        </div>
      `;
      return;
    }

    const readsByAnn = new Map();
    state.announcementReads.forEach((r) => {
      const arr = readsByAnn.get(r.announcement_id) || [];
      arr.push(r.user_id);
      readsByAnn.set(r.announcement_id, arr);
    });

    container.innerHTML = state.announcements
      .map((a) => {
        const readers = readsByAnn.get(a.id) || [];
        const readerNames = readers.map((uid) => getProfileName(uid)).join(', ');
        return `
          <div class="announcement-card priority-${escapeHtml(a.priority || 'info')}">
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
              <div class="d-flex flex-wrap align-items-center gap-1.5">
                ${a.is_pinned ? `<span class="badge bg-dark rounded-pill me-1"><i class="bi bi-pin-angle-fill me-1"></i>${escapeHtml(t('ann_pinned_badge'))}</span>` : ''}
                ${getPriorityBadge(a.priority)}
                ${getTargetBadge(a)}
              </div>
              <div class="d-flex align-items-center gap-1">
                <button type="button" class="btn btn-sm btn-outline-primary" data-edit-ann="${a.id}" title="${escapeHtml(t('edit'))}">
                  <i class="bi bi-pencil"></i>
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-delete-ann="${a.id}" title="${escapeHtml(t('delete'))}">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </div>
            <h3 class="h6 fw-bold text-dark mb-1">${escapeHtml(a.title)}</h3>
            <div class="small text-secondary announcement-body mb-2">${escapeHtml(a.message)}</div>
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-2 border-top small text-muted">
              <div>
                <i class="bi bi-person me-1"></i>${escapeHtml(getProfileName(a.created_by))} •
                <i class="bi bi-clock ms-1 me-1"></i>${escapeHtml(window.I18N.formatDateTime(a.created_at))}
              </div>
              <span class="badge bg-success-subtle text-success rounded-pill" title="${escapeHtml(readerNames)}">
                <i class="bi bi-check2-all me-1"></i>${escapeHtml(t('ann_read_count', { count: readers.length }))}
              </span>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // --------------------------------------------------------------------------
  // ADMİN TAB 6: YOKLAMA RAPORLARI & EXCEL ÇIKTISI
  // --------------------------------------------------------------------------
  function getFilteredReports() {
    const fromVal = $('report-date-from')?.value || '';
    const toVal = $('report-date-to')?.value || '';
    const deptId = $('report-dept')?.value || '';
    const grade = $('report-grade')?.value || '';
    const section = $('report-section')?.value || '';
    const lecturerId = $('report-lecturer')?.value || '';

    const fromDate = fromVal ? new Date(`${fromVal}T00:00:00`) : null;
    const toDate = toVal ? new Date(`${toVal}T23:59:59.999`) : null;

    return state.sessions.filter((s) => {
      const created = new Date(s.created_at);
      if (fromDate && created < fromDate) return false;
      if (toDate && created > toDate) return false;
      if (deptId && s.department_id !== deptId) return false;
      if (grade && String(s.grade) !== String(grade)) return false;
      if (section && s.section !== section) return false;
      if (lecturerId && s.lecturer_id !== lecturerId) return false;
      return true;
    });
  }

  function switchReportsView(view) {
    state.activeReportsView = view === 'absences' ? 'absences' : 'sessions';
    const isAbsences = state.activeReportsView === 'absences';

    document.querySelectorAll('[data-reports-view]').forEach((btn) => {
      const active = btn.getAttribute('data-reports-view') === state.activeReportsView;
      btn.classList.toggle('btn-primary', active);
      btn.classList.toggle('btn-outline-primary', !active);
    });

    $('reports-sessions-pane').classList.toggle('d-none', isAbsences);
    $('reports-absences-pane').classList.toggle('d-none', !isAbsences);
    $('export-filtered-reports-btn').classList.toggle('d-none', isAbsences);
    $('export-absences-btn').classList.toggle('d-none', !isAbsences);

    if (isAbsences) {
      renderAbsencesTable();
    } else {
      renderReportsTable();
    }
  }

  function computeStudentAbsenceSummary(sessionsSource = null) {
    const filteredSessions = sessionsSource || getFilteredReports();
    const byStudent = new Map();

    const studentById = new Map();
    const studentByNo = new Map();
    state.students.forEach((st) => {
      studentById.set(st.id, st);
      studentByNo.set(st.student_no, st);
    });

    filteredSessions.forEach((s) => {
      const details = Array.isArray(s.details) ? s.details : [];
      details.forEach((d) => {
        const key = d.student_id || d.student_no;
        if (!key) return;
        let rec = byStudent.get(key);
        if (!rec) {
          const stRef = (d.student_id && studentById.get(d.student_id)) || (d.student_no && studentByNo.get(d.student_no)) || null;
          rec = {
            key: String(key),
            student_id: d.student_id || (stRef ? stRef.id : null),
            student_no: d.student_no || (stRef ? stRef.student_no : '-'),
            full_name: d.full_name || (stRef ? stRef.full_name : '-'),
            department_id: stRef ? stRef.department_id : s.department_id,
            grade: stRef ? stRef.grade : s.grade,
            section: stRef ? stRef.section : s.section,
            total: 0,
            present: 0,
            absent: 0,
            excused: 0,
            missedSessions: []
          };
          byStudent.set(key, rec);
        }
        rec.total += 1;
        if (d.status === 'absent') {
          rec.absent += 1;
          rec.missedSessions.push({
            created_at: s.created_at,
            course_name: s.course_name,
            lecturer_id: s.lecturer_id,
            department_id: s.department_id,
            grade: s.grade,
            section: s.section,
            status: 'absent',
            notes: s.notes || ''
          });
        } else if (d.status === 'excused') {
          rec.excused += 1;
          rec.missedSessions.push({
            created_at: s.created_at,
            course_name: s.course_name,
            lecturer_id: s.lecturer_id,
            department_id: s.department_id,
            grade: s.grade,
            section: s.section,
            status: 'excused',
            notes: s.notes || ''
          });
        } else {
          rec.present += 1;
        }
      });
    });

    const rows = Array.from(byStudent.values()).map((r) => {
      r.missedSessions.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      return {
        ...r,
        rate: r.total > 0 ? Math.round((r.present / r.total) * 100) : 0
      };
    });

    rows.sort((a, b) => {
      if (b.absent !== a.absent) return b.absent - a.absent;
      if (a.rate !== b.rate) return a.rate - b.rate;
      return a.full_name.localeCompare(b.full_name, window.I18N.getLocale());
    });
    return rows;
  }

  function renderAbsencesTable() {
    const rows = computeStudentAbsenceSummary();
    state.lastAbsenceRows = rows;
    const threshold = Math.max(1, parseInt($('absence-threshold-input')?.value || '3', 10) || 3);
    const riskCount = rows.filter((r) => r.absent >= threshold).length;

    $('absence-summary-badge').textContent = t('absence_summary_badge', {
      total: rows.length,
      risk: riskCount
    });
    $('bulk-print-tutanak-btn').disabled = riskCount === 0;

    const tbody = $('absences-table-body');
    if (rows.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="9" class="text-center text-secondary py-5">
            <i class="bi bi-person-check fs-3 d-block opacity-50 mb-2"></i>
            ${escapeHtml(t('absence_empty'))}
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows
      .map((r) => {
        const isRisk = r.absent >= threshold;
        return `
          <tr class="${isRisk ? 'table-row-risk' : ''}">
            <td class="font-mono small fw-semibold text-primary">${escapeHtml(r.student_no)}</td>
            <td>
              <div class="fw-semibold text-dark">${escapeHtml(r.full_name)}</div>
              <small class="text-secondary">${escapeHtml(getDepartmentName(r.department_id))} • ${escapeHtml(getGradeLabel(r.grade))}-${escapeHtml(r.section)}</small>
            </td>
            <td class="small text-secondary">${r.total}</td>
            <td><span class="badge bg-success-subtle text-success">${r.present}</span></td>
            <td><span class="badge ${isRisk ? 'bg-danger text-white' : 'bg-danger-subtle text-danger'}">${r.absent}</span></td>
            <td><span class="badge bg-warning-subtle text-warning-emphasis">${r.excused}</span></td>
            <td class="fw-bold small ${r.rate < 70 ? 'text-danger' : 'text-dark'}">%${r.rate}</td>
            <td>
              ${
                isRisk
                  ? `<span class="badge bg-danger rounded-pill"><i class="bi bi-exclamation-triangle-fill me-1"></i>${escapeHtml(t('absence_risk_badge'))}</span>`
                  : `<span class="badge bg-success-subtle text-success rounded-pill">${escapeHtml(t('absence_ok_badge'))}</span>`
              }
            </td>
            <td class="text-end text-nowrap">
              <button type="button" class="btn btn-xs ${isRisk ? 'btn-danger' : 'btn-outline-primary'} rounded-pill fw-semibold" data-open-tutanak="${escapeHtml(r.key)}">
                <i class="bi bi-file-earmark-medical me-1"></i>${escapeHtml(t('tutanak_btn'))}
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  // --------------------------------------------------------------------------
  // DEVAMSIZLIK UYARI TUTANAĞI VE RAPOR MODÜLÜ (TR / EN / AR + RTL PDF)
  // --------------------------------------------------------------------------
  const TUTANAK_INST_KEY = 'uni_tutanak_institution';
  const TUTANAK_OFFICER_KEY = 'uni_tutanak_officer';

  function getGradeLabelForLang(gradeCode, lang) {
    const strCode = String(gradeCode ?? '');
    const g = state.grades.find((item) => String(item.code) === strCode);
    return window.I18N.formatGrade(strCode, g ? g.name : null, lang);
  }

  function generateTutanakRefNo(studentNo) {
    const now = new Date();
    const ymd = toLocalYmd(now).replace(/-/g, '');
    const cleanNo = String(studentNo || '0000').replace(/[^a-zA-Z0-9]/g, '').slice(-8);
    return `TTN-${ymd}-${cleanNo}`;
  }

  function determineDefaultWarningLevel(absentCount) {
    const threshold = Math.max(1, parseInt($('absence-threshold-input')?.value || '3', 10) || 3);
    if (absentCount > threshold) return 'exceeded';
    if (absentCount === threshold) return 'final';
    return 'first';
  }

  function buildTutanakData(studentRec, opts = {}) {
    const lang = opts.lang || window.I18N.getLang();
    const tl = (k, p) => window.I18N.tLang(lang, k, p);
    const level = opts.level || determineDefaultWarningLevel(studentRec.absent);
    const savedInst = (localStorage.getItem(TUTANAK_INST_KEY) || '').trim();
    const institution = (opts.institution !== undefined ? opts.institution : savedInst).trim() || tl('tutanak_default_institution');
    const savedOfficer = (localStorage.getItem(TUTANAK_OFFICER_KEY) || '').trim();
    const officer = (opts.officer !== undefined ? opts.officer : savedOfficer).trim() || (state.profile ? state.profile.full_name : '-');
    const customNote = (opts.customNote || '').trim();
    const refNo = opts.refNo || generateTutanakRefNo(studentRec.student_no);
    const issueDateIso = opts.issueDateIso || new Date().toISOString();

    const deptName = getDepartmentName(studentRec.department_id);
    const classLabel = `${getGradeLabelForLang(studentRec.grade, lang)} - ${window.I18N.formatSection(studentRec.section, lang)}`;

    const bodyKey =
      level === 'exceeded'
        ? 'tutanak_warning_body_exceeded'
        : level === 'final'
          ? 'tutanak_warning_body_final'
          : 'tutanak_warning_body_first';

    const levelLabel =
      level === 'exceeded'
        ? tl('tutanak_level_exceeded')
        : level === 'final'
          ? tl('tutanak_level_final')
          : tl('tutanak_level_first');

    const warningText = tl(bodyKey, {
      name: studentRec.full_name,
      no: studentRec.student_no,
      dept: deptName,
      class: classLabel,
      total: studentRec.total,
      absent: studentRec.absent,
      excused: studentRec.excused,
      rate: studentRec.rate
    });

    return {
      lang,
      isRtl: lang === 'ar',
      tl,
      level,
      levelLabel,
      institution,
      officer,
      customNote,
      refNo,
      issueDateIso,
      issueDateFormatted: window.I18N.formatDate(issueDateIso, lang),
      deptName,
      classLabel,
      warningText,
      student: studentRec
    };
  }

  function renderTutanakDocumentHtml(data) {
    const { tl, student } = data;
    const levelBadgeStyle =
      data.level === 'first'
        ? 'background:#fef3c7;color:#92400e;border:1px solid #fcd34d;'
        : 'background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;';

    const missedRowsHtml =
      student.missedSessions && student.missedSessions.length > 0
        ? student.missedSessions
            .map((m, idx) => {
              const isAbsent = m.status === 'absent';
              const pillStyle = isAbsent
                ? 'background:#fee2e2;color:#b91c1c;padding:2px 8px;border-radius:999px;font-weight:700;font-size:11px;'
                : 'background:#fef3c7;color:#b45309;padding:2px 8px;border-radius:999px;font-weight:700;font-size:11px;';
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td style="white-space:nowrap;">${escapeHtml(window.I18N.formatDateTime(m.created_at, data.lang))}</td>
                  <td><strong>${escapeHtml(m.course_name)}</strong></td>
                  <td>${escapeHtml(getProfileName(m.lecturer_id))}</td>
                  <td><span style="${pillStyle}">${escapeHtml(window.I18N.statusLabel(m.status, data.lang))}</span></td>
                  <td>${escapeHtml(m.notes || '-')}</td>
                </tr>
              `;
            })
            .join('')
        : `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:14px;">${escapeHtml(tl('tutanak_no_missed_rows'))}</td></tr>`;

    return `
      <div class="tutanak-doc" dir="${data.isRtl ? 'rtl' : 'ltr'}" lang="${data.lang}">
        <div class="tutanak-header">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
            <div>
              <div class="tutanak-institution">${escapeHtml(data.institution)}</div>
              <div class="tutanak-doc-title">${escapeHtml(tl('tutanak_doc_title'))}</div>
              <div style="font-size:0.82rem;color:#475569;margin-top:2px;">${escapeHtml(tl('tutanak_doc_subtitle'))}</div>
            </div>
            <div style="text-align:${data.isRtl ? 'left' : 'right'};font-size:0.8rem;color:#475569;">
              <div><strong>${escapeHtml(tl('tutanak_ref_no'))}:</strong> <span class="font-mono">${escapeHtml(data.refNo)}</span></div>
              <div><strong>${escapeHtml(tl('tutanak_issue_date'))}:</strong> ${escapeHtml(data.issueDateFormatted)}</div>
              <div style="margin-top:6px;">
                <span style="display:inline-block;padding:3px 10px;border-radius:999px;font-weight:700;font-size:0.75rem;${levelBadgeStyle}">
                  ${escapeHtml(data.levelLabel)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style="font-weight:700;font-size:0.85rem;color:#1e3a8a;margin-bottom:6px;">${escapeHtml(tl('tutanak_student_info'))}</div>
        <div class="tutanak-info-grid" style="margin-bottom:14px;">
          <div><span style="color:#64748b;">${escapeHtml(tl('full_name'))}:</span> <strong>${escapeHtml(student.full_name)}</strong></div>
          <div><span style="color:#64748b;">${escapeHtml(tl('student_no'))}:</span> <strong class="font-mono">${escapeHtml(student.student_no)}</strong></div>
          <div><span style="color:#64748b;">${escapeHtml(tl('department'))}:</span> <strong>${escapeHtml(data.deptName)}</strong></div>
          <div><span style="color:#64748b;">${escapeHtml(tl('grade'))} / ${escapeHtml(tl('section'))}:</span> <strong>${escapeHtml(data.classLabel)}</strong></div>
        </div>

        <div style="font-weight:700;font-size:0.85rem;color:#1e3a8a;margin-bottom:6px;">${escapeHtml(tl('tutanak_attendance_summary'))}</div>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:16px;text-align:center;">
          <div style="border:1px solid #e2e8f0;border-radius:8px;padding:8px 4px;background:#f8fafc;">
            <div style="font-size:1.1rem;font-weight:800;">${student.total}</div>
            <div style="font-size:0.72rem;color:#64748b;">${escapeHtml(tl('absence_sessions_col'))}</div>
          </div>
          <div style="border:1px solid #a7f3d0;border-radius:8px;padding:8px 4px;background:#ecfdf5;color:#047857;">
            <div style="font-size:1.1rem;font-weight:800;">${student.present}</div>
            <div style="font-size:0.72rem;">${escapeHtml(tl('status_present'))}</div>
          </div>
          <div style="border:1px solid #fecaca;border-radius:8px;padding:8px 4px;background:#fef2f2;color:#b91c1c;">
            <div style="font-size:1.1rem;font-weight:800;">${student.absent}</div>
            <div style="font-size:0.72rem;">${escapeHtml(tl('status_absent'))}</div>
          </div>
          <div style="border:1px solid #fde68a;border-radius:8px;padding:8px 4px;background:#fffbeb;color:#b45309;">
            <div style="font-size:1.1rem;font-weight:800;">${student.excused}</div>
            <div style="font-size:0.72rem;">${escapeHtml(tl('status_excused'))}</div>
          </div>
          <div style="border:1px solid #dbeafe;border-radius:8px;padding:8px 4px;background:#eff6ff;color:#1d4ed8;">
            <div style="font-size:1.1rem;font-weight:800;">%${student.rate}</div>
            <div style="font-size:0.72rem;">${escapeHtml(tl('attendance_rate'))}</div>
          </div>
        </div>

        <div style="font-weight:700;font-size:0.85rem;color:#991b1b;margin-bottom:6px;">${escapeHtml(tl('tutanak_warning_heading'))}</div>
        <div class="tutanak-warning-box ${data.level === 'first' ? 'level-first' : ''}" style="margin-bottom:16px;">
          <div>${escapeHtml(data.warningText)}</div>
          ${
            data.customNote
              ? `<div style="margin-top:10px;padding-top:8px;border-top:1px dashed rgba(15,23,42,0.18);"><strong>${escapeHtml(tl('session_note_prefix'))}:</strong> ${escapeHtml(data.customNote)}</div>`
              : ''
          }
        </div>

        <div style="font-weight:700;font-size:0.85rem;color:#1e3a8a;margin-bottom:6px;">${escapeHtml(tl('tutanak_missed_table_title'))}</div>
        <div class="table-responsive" style="margin-bottom:14px;">
          <table class="table table-sm table-bordered align-middle mb-0" style="font-size:0.82rem;">
            <thead class="table-light">
              <tr>
                <th>#</th>
                <th>${escapeHtml(tl('date_time'))}</th>
                <th>${escapeHtml(tl('course_name'))}</th>
                <th>${escapeHtml(tl('lecturer'))}</th>
                <th>${escapeHtml(tl('status'))}</th>
                <th>${escapeHtml(tl('session_note_prefix'))}</th>
              </tr>
            </thead>
            <tbody>${missedRowsHtml}</tbody>
          </table>
        </div>

        <div class="tutanak-signatures">
          <div class="tutanak-sig-box">
            <div style="font-weight:700;font-size:0.85rem;">${escapeHtml(tl('tutanak_sig_officer'))}</div>
            <div style="font-size:0.8rem;color:#475569;">${escapeHtml(data.officer)}</div>
            <div class="tutanak-sig-space"></div>
            <div style="font-size:0.75rem;color:#64748b;">${escapeHtml(tl('tutanak_sig_line'))}</div>
          </div>
          <div class="tutanak-sig-box">
            <div style="font-weight:700;font-size:0.85rem;">${escapeHtml(tl('tutanak_sig_student'))}</div>
            <div style="font-size:0.8rem;color:#475569;">${escapeHtml(student.full_name)} (${escapeHtml(student.student_no)})</div>
            <div class="tutanak-sig-space"></div>
            <div style="font-size:0.75rem;color:#64748b;">${escapeHtml(tl('tutanak_sig_line'))}</div>
          </div>
        </div>

        <div style="margin-top:16px;text-align:center;font-size:0.72rem;color:#94a3b8;">
          ${escapeHtml(tl('app_title'))} • Created by Muhammed YILMAZ
        </div>
      </div>
    `;
  }

  function getCurrentTutanakData() {
    if (!state.tutanakStudent) return null;
    const lang = $('tutanak-lang-select').value || window.I18N.getLang();
    const level = $('tutanak-level-select').value || 'final';
    const institution = $('tutanak-institution-input').value;
    const officer = $('tutanak-officer-input').value;
    const customNote = $('tutanak-custom-note').value;
    return buildTutanakData(state.tutanakStudent, {
      lang,
      level,
      institution,
      officer,
      customNote,
      refNo: state.tutanakRefNo
    });
  }

  function renderTutanakPreview() {
    const data = getCurrentTutanakData();
    if (!data) return;
    const paper = $('tutanak-preview-paper');
    paper.setAttribute('dir', data.isRtl ? 'rtl' : 'ltr');
    paper.setAttribute('lang', data.lang);
    paper.innerHTML = renderTutanakDocumentHtml(data);
  }

  function openTutanakModal(studentRec) {
    if (!studentRec) return;
    state.tutanakStudent = studentRec;
    state.tutanakRefNo = generateTutanakRefNo(studentRec.student_no);

    const uiLang = window.I18N.getLang();
    $('tutanak-lang-select').value = uiLang;
    $('tutanak-level-select').value = determineDefaultWarningLevel(studentRec.absent);
    const instInput = $('tutanak-institution-input');
    instInput.value = localStorage.getItem(TUTANAK_INST_KEY) || '';
    instInput.placeholder = t('tutanak_default_institution');
    $('tutanak-officer-input').value = localStorage.getItem(TUTANAK_OFFICER_KEY) || (state.profile ? state.profile.full_name : '');
    $('tutanak-custom-note').value = '';

    renderTutanakPreview();
    modals.tutanak.show();
  }

  function openTutanakForStudentId(studentId) {
    const st = state.students.find((s) => s.id === studentId);
    if (!st) return;
    const allSummaries = computeStudentAbsenceSummary(state.sessions);
    const match = allSummaries.find((r) => r.student_id === st.id || r.student_no === st.student_no);
    if (!match) {
      showToast(t('tutanak_no_records_student'), 'warning');
      return;
    }
    openTutanakModal(match);
  }

  function openPrintWindowForTutanaks(docsDataList, title) {
    const win = window.open('', '_blank', 'width=940,height=780');
    if (!win) {
      showToast(t('tutanak_popup_blocked'), 'warning');
      return;
    }

    const firstLang = docsDataList[0]?.lang || window.I18N.getLang();
    const pagesHtml = docsDataList
      .map(
        (d, idx) =>
          `<div class="print-page ${idx < docsDataList.length - 1 ? 'page-break' : ''}">${renderTutanakDocumentHtml(d)}</div>`
      )
      .join('');

    win.document.open();
    win.document.write(`<!DOCTYPE html>
<html lang="${firstLang}" dir="${firstLang === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 16px;
      background: #f1f5f9;
      color: #0f172a;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    .print-page {
      background: #ffffff;
      max-width: 820px;
      margin: 0 auto 20px;
      padding: 28px 32px;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
    }
    .tutanak-doc[dir="rtl"] { font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; }
    .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    .tutanak-header { border-bottom: 2px solid #1e3a8a; padding-bottom: 12px; margin-bottom: 16px; }
    .tutanak-institution { font-size: 0.9rem; font-weight: 700; color: #1e40af; text-transform: uppercase; }
    .tutanak-doc-title { font-size: 1.2rem; font-weight: 800; color: #0f172a; margin-top: 3px; }
    .tutanak-info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 18px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; font-size: 0.88rem; }
    .tutanak-warning-box { border: 1.5px solid #fecaca; border-inline-start: 5px solid #dc2626; background: #fef2f2; border-radius: 8px; padding: 12px 14px; line-height: 1.7; font-size: 0.92rem; }
    .tutanak-warning-box.level-first { border-color: #fde68a; border-inline-start-color: #d97706; background: #fffbeb; }
    table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
    th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: start; }
    th { background: #f1f5f9; font-weight: 700; color: #334155; }
    .tutanak-signatures { display: grid; grid-template-columns: repeat(2, 1fr); gap: 28px; margin-top: 28px; padding-top: 14px; border-top: 1px dashed #cbd5e1; }
    .tutanak-sig-box { text-align: center; }
    .tutanak-sig-space { height: 50px; border-bottom: 1px solid #64748b; margin: 8px 18px 6px; }
    .page-break { page-break-after: always; break-after: page; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .print-page { border: none; border-radius: 0; margin: 0; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  ${pagesHtml}
  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 350);
    };
  </script>
</body>
</html>`);
    win.document.close();
  }

  async function copyTutanakPlainText() {
    const d = getCurrentTutanakData();
    if (!d) return;
    const { tl, student } = d;
    const lines = [
      d.institution,
      d.tl('tutanak_doc_title'),
      `${tl('tutanak_ref_no')}: ${d.refNo} | ${tl('tutanak_issue_date')}: ${d.issueDateFormatted}`,
      `${tl('tutanak_warning_level_label')}: ${d.levelLabel}`,
      '----------------------------------------',
      `${tl('full_name')}: ${student.full_name}`,
      `${tl('student_no')}: ${student.student_no}`,
      `${tl('department')}: ${d.deptName} (${d.classLabel})`,
      `${tl('absence_sessions_col')}: ${student.total} | ${tl('status_present')}: ${student.present} | ${tl('status_absent')}: ${student.absent} | ${tl('status_excused')}: ${student.excused} | ${tl('attendance_rate')}: %${student.rate}`,
      '----------------------------------------',
      d.warningText
    ];
    if (d.customNote) {
      lines.push(`${tl('session_note_prefix')}: ${d.customNote}`);
    }
    if (student.missedSessions && student.missedSessions.length > 0) {
      lines.push('', `${tl('tutanak_missed_table_title')}:`);
      student.missedSessions.forEach((m, i) => {
        lines.push(
          `${i + 1}. ${window.I18N.formatDateTime(m.created_at, d.lang)} — ${m.course_name} (${window.I18N.statusLabel(m.status, d.lang)})${m.notes ? ` [${m.notes}]` : ''}`
        );
      });
    }

    const text = lines.join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(t('tutanak_copied'), 'success');
    } catch {
      showToast(t('err_network'), 'warning');
    }
  }

  function exportTutanakToExcel() {
    if (typeof XLSX === 'undefined') return;
    const d = getCurrentTutanakData();
    if (!d) return;
    const { tl, student } = d;

    const headerRows = [
      [d.institution],
      [tl('tutanak_doc_title')],
      [tl('tutanak_ref_no'), d.refNo, tl('tutanak_issue_date'), d.issueDateFormatted],
      [tl('tutanak_warning_level_label'), d.levelLabel, tl('tutanak_officer_label'), d.officer],
      [],
      [tl('full_name'), student.full_name, tl('student_no'), student.student_no],
      [tl('department'), d.deptName, `${tl('grade')} / ${tl('section')}`, d.classLabel],
      [tl('absence_sessions_col'), student.total, tl('status_present'), student.present],
      [tl('status_absent'), student.absent, tl('status_excused'), student.excused],
      [tl('attendance_rate'), `${student.rate}%`],
      [],
      [tl('tutanak_warning_heading'), d.warningText],
      ...(d.customNote ? [[tl('session_note_prefix'), d.customNote]] : []),
      [],
      [tl('tutanak_missed_table_title')],
      ['#', tl('date_time'), tl('course_name'), tl('lecturer'), tl('status'), tl('session_note_prefix')]
    ];

    const detailRows = (student.missedSessions || []).map((m, i) => [
      i + 1,
      window.I18N.formatDateTime(m.created_at, d.lang),
      m.course_name,
      getProfileName(m.lecturer_id),
      window.I18N.statusLabel(m.status, d.lang),
      m.notes || ''
    ]);

    const ws = XLSX.utils.aoa_to_sheet([...headerRows, ...detailRows]);
    ws['!cols'] = [{ wch: 24 }, { wch: 26 }, { wch: 26 }, { wch: 24 }, { wch: 14 }, { wch: 26 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Tutanak');
    XLSX.writeFile(wb, `tutanak_${student.student_no}_${toLocalYmd(new Date())}.xlsx`);
    showToast(t('excel_exported'), 'success');
  }

  function handleBulkPrintRiskTutanaks() {
    const rows = computeStudentAbsenceSummary();
    const threshold = Math.max(1, parseInt($('absence-threshold-input')?.value || '3', 10) || 3);
    const risky = rows.filter((r) => r.absent >= threshold);
    if (risky.length === 0) {
      showToast(t('tutanak_bulk_none'), 'warning');
      return;
    }

    const lang = window.I18N.getLang();
    const docs = risky.map((r) =>
      buildTutanakData(r, {
        lang,
        level: r.absent > threshold ? 'exceeded' : 'final'
      })
    );
    openPrintWindowForTutanaks(docs, t('tutanak_modal_title'));
  }

  function exportAbsencesToExcel() {
    if (typeof XLSX === 'undefined') return;
    const rows = computeStudentAbsenceSummary();
    if (rows.length === 0) {
      showToast(t('absence_empty'), 'warning');
      return;
    }
    const threshold = Math.max(1, parseInt($('absence-threshold-input')?.value || '3', 10) || 3);
    const data = rows.map((r) => ({
      [t('student_no')]: r.student_no,
      [t('full_name')]: r.full_name,
      [t('absence_sessions_col')]: r.total,
      [t('status_present')]: r.present,
      [t('status_absent')]: r.absent,
      [t('status_excused')]: r.excused,
      [t('attendance_rate')]: `${r.rate}%`,
      [t('status')]: r.absent >= threshold ? t('absence_risk_badge') : t('absence_ok_badge')
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = [{ wch: 16 }, { wch: 28 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 14 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Absence Summary');
    XLSX.writeFile(wb, `devamsizlik_ozeti_${toLocalYmd(new Date())}.xlsx`);
    showToast(t('excel_exported'), 'success');
  }

  function applyQuickDateRange(range) {
    const now = new Date();
    const todayStr = toLocalYmd(now);

    document.querySelectorAll('.quick-date-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-range') === range);
    });

    if (range === 'today') {
      $('report-date-from').value = todayStr;
      $('report-date-to').value = todayStr;
    } else if (range === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 6);
      $('report-date-from').value = toLocalYmd(weekAgo);
      $('report-date-to').value = todayStr;
    } else if (range === 'month') {
      const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      $('report-date-from').value = toLocalYmd(firstOfMonth);
      $('report-date-to').value = todayStr;
    } else {
      $('report-date-from').value = '';
      $('report-date-to').value = '';
    }
    renderReportsTable();
    renderAbsencesTable();
  }

  function renderReportsTable() {
    const filtered = getFilteredReports();

    let totalPresent = 0;
    let totalAll = 0;
    filtered.forEach((s) => {
      totalPresent += s.present_count || 0;
      totalAll += (s.present_count || 0) + (s.absent_count || 0) + (s.excused_count || 0);
    });
    const avgRate = totalAll > 0 ? Math.round((totalPresent / totalAll) * 100) : 0;
    $('reports-summary-badge').textContent = t('reports_summary_badge', {
      count: filtered.length,
      rate: avgRate
    });

    const tbody = $('reports-table-body');
    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center text-secondary py-5">
            <i class="bi bi-clipboard2-x fs-3 d-block opacity-50 mb-2"></i>
            ${escapeHtml(t('reports_empty'))}
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered
      .map((s) => {
        const present = s.present_count || 0;
        const absent = s.absent_count || 0;
        const excused = s.excused_count || 0;
        const total = present + absent + excused;
        const rate = total > 0 ? Math.round((present / total) * 100) : 0;

        return `
          <tr>
            <td class="text-nowrap small">${escapeHtml(window.I18N.formatDateTime(s.created_at))}</td>
            <td>
              <div class="fw-bold text-dark">${escapeHtml(s.course_name)}</div>
              ${s.notes ? `<small class="text-secondary d-block text-truncate" style="max-width:240px;"><i class="bi bi-sticky me-1"></i>${escapeHtml(s.notes)}</small>` : ''}
            </td>
            <td>
              <div class="small fw-semibold">${escapeHtml(getDepartmentName(s.department_id))}</div>
              <small class="text-secondary">${escapeHtml(getGradeLabel(s.grade))} - ${escapeHtml(s.section)}</small>
            </td>
            <td class="small">${escapeHtml(getProfileName(s.lecturer_id))}</td>
            <td>
              <div class="d-flex flex-wrap align-items-center gap-1">
                <span class="badge bg-success-subtle text-success" title="${escapeHtml(t('status_present'))}">✓ ${present}</span>
                <span class="badge bg-danger-subtle text-danger" title="${escapeHtml(t('status_absent'))}">✕ ${absent}</span>
                ${excused > 0 ? `<span class="badge bg-warning-subtle text-warning-emphasis" title="${escapeHtml(t('status_excused'))}">◷ ${excused}</span>` : ''}
                <span class="small fw-bold text-secondary ms-1">%${rate}</span>
              </div>
            </td>
            <td class="text-end text-nowrap">
              <button type="button" class="btn btn-sm btn-outline-primary me-1" data-open-session="${s.id}" title="${escapeHtml(t('details'))}">
                <i class="bi bi-eye"></i>
                <span class="d-none d-xl-inline ms-1">${escapeHtml(t('details'))}</span>
              </button>
              <button type="button" class="btn btn-sm btn-outline-success me-1" data-export-session="${s.id}" title="${escapeHtml(t('download_excel'))}">
                <i class="bi bi-file-earmark-excel"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-danger" data-delete-session="${s.id}" title="${escapeHtml(t('delete'))}">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        `;
      })
      .join('');
  }

  function requestDeleteSession(sessionId) {
    const s = state.sessions.find((x) => x.id === sessionId);
    if (!s) return;
    openConfirmModal(t('report_delete_confirm', { course: s.course_name }), async () => {
      const { error } = await state.sb.from('attendance_sessions').delete().eq('id', s.id);
      if (error) {
        showToast(formatSupabaseError(error), 'danger');
        return;
      }
      showToast(t('report_deleted'), 'success');
      await loadAdminData();
    });
  }

  function exportFilteredReportsToExcel() {
    if (typeof XLSX === 'undefined') return;
    const filtered = getFilteredReports();
    if (filtered.length === 0) {
      showToast(t('reports_empty'), 'warning');
      return;
    }

    const summaryRows = filtered.map((s) => {
      const present = s.present_count || 0;
      const absent = s.absent_count || 0;
      const excused = s.excused_count || 0;
      const total = present + absent + excused;
      const rate = total > 0 ? Math.round((present / total) * 100) : 0;

      return {
        [t('date_time')]: window.I18N.formatDateTime(s.created_at),
        [t('course_name')]: s.course_name,
        [t('department')]: getDepartmentName(s.department_id),
        [t('grade')]: getGradeLabel(s.grade),
        [t('section')]: s.section,
        [t('lecturer')]: getProfileName(s.lecturer_id),
        [t('status_present')]: present,
        [t('status_absent')]: absent,
        [t('status_excused')]: excused,
        [t('total_students_count')]: total,
        [t('attendance_rate')]: `${rate}%`,
        [t('session_note_prefix')]: s.notes || ''
      };
    });

    const ws = XLSX.utils.json_to_sheet(summaryRows);
    ws['!cols'] = [
      { wch: 20 }, { wch: 26 }, { wch: 20 }, { wch: 12 }, { wch: 10 },
      { wch: 24 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 28 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Attendance Summary');
    XLSX.writeFile(wb, `yoklama_raporu_${toLocalYmd(new Date())}.xlsx`);
    showToast(t('excel_exported'), 'success');
  }

  function exportSingleSessionToExcel(session) {
    if (!session || typeof XLSX === 'undefined') return;
    const details = Array.isArray(session.details) ? session.details : [];
    const present = session.present_count || 0;
    const absent = session.absent_count || 0;
    const excused = session.excused_count || 0;
    const total = present + absent + excused;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;

    const headerRows = [
      [t('course_name'), session.course_name],
      [t('department'), getDepartmentName(session.department_id)],
      [t('grade'), getGradeLabel(session.grade)],
      [t('section'), getSectionLabel(session.section)],
      [t('lecturer'), getProfileName(session.lecturer_id)],
      [t('date_time'), window.I18N.formatDateTime(session.created_at)],
      [t('attendance_rate'), `${present} / ${total} (${rate}%) | ${t('status_absent')}: ${absent} | ${t('status_excused')}: ${excused}`],
      ...(session.notes ? [[t('session_note_prefix'), session.notes]] : []),
      [],
      ['#', t('student_no'), t('full_name'), t('status')]
    ];

    const studentRows = details.map((d, i) => [
      i + 1,
      d.student_no || '',
      d.full_name || '',
      window.I18N.statusLabel(d.status)
    ]);

    const wsAll = XLSX.utils.aoa_to_sheet([...headerRows, ...studentRows]);
    wsAll['!cols'] = [{ wch: 18 }, { wch: 22 }, { wch: 30 }, { wch: 16 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsAll, 'Roster');

    const nonPresent = details.filter((d) => d.status !== 'present');
    const flaggedRows = [
      ['#', t('student_no'), t('full_name'), t('status')],
      ...nonPresent.map((d, i) => [i + 1, d.student_no || '', d.full_name || '', window.I18N.statusLabel(d.status)])
    ];
    const wsFlagged = XLSX.utils.aoa_to_sheet(flaggedRows);
    wsFlagged['!cols'] = [{ wch: 8 }, { wch: 18 }, { wch: 30 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, wsFlagged, 'Absent_Excused');

    const safeCourse = (session.course_name || 'yoklama')
      .replace(/[^\p{L}\p{N}_-]+/gu, '_')
      .slice(0, 32);
    const dateStr = toLocalYmd(new Date(session.created_at));
    XLSX.writeFile(wb, `yoklama_${safeCourse}_${session.grade}_${session.section}_${dateStr}.xlsx`);
    showToast(t('excel_exported'), 'success');
  }

  // --------------------------------------------------------------------------
  // YOKLAMA DETAY MODALI (ORTAK: ADMİN DÜZENLEYEBİLİR & ÖĞRETİM GÖREVLİSİ GÖRÜR)
  // --------------------------------------------------------------------------
  function openSessionDetailModal(session) {
    if (!session) return;
    state.detailSession = session;
    state.detailActiveTab = 'all';
    state.detailEditableList = (Array.isArray(session.details) ? session.details : []).map((d) => ({ ...d }));
    state.detailDirty = false;
    renderSessionDetailModal();
    modals.detail.show();
  }

  function renderSessionDetailModal() {
    const s = state.detailSession;
    if (!s) return;

    const isAdmin = state.profile && state.profile.role === 'admin';
    const details = state.detailEditableList || (Array.isArray(s.details) ? s.details : []);
    const presentList = details.filter((d) => d.status === 'present');
    const absentList = details.filter((d) => d.status === 'absent');
    const excusedList = details.filter((d) => d.status === 'excused');

    $('detail-course-title').textContent = s.course_name;
    $('detail-meta-subtitle').textContent = `${getDepartmentName(s.department_id)} • ${getGradeLabel(s.grade)} - ${s.section} • ${getProfileName(s.lecturer_id)} • ${window.I18N.formatDateTime(s.created_at)}`;

    $('detail-present-count').textContent = presentList.length;
    $('detail-absent-count').textContent = absentList.length;
    $('detail-excused-count').textContent = excusedList.length;

    $('detail-tab-btn-all').textContent = t('detail_tab_all', { count: details.length });
    $('detail-tab-btn-present').textContent = t('detail_tab_present', { count: presentList.length });
    $('detail-tab-btn-absent').textContent = t('detail_tab_absent', { count: absentList.length });
    $('detail-tab-btn-excused').textContent = t('detail_tab_excused', { count: excusedList.length });

    const notesBox = $('detail-notes-box');
    if (s.notes) {
      notesBox.classList.remove('d-none');
      notesBox.innerHTML = `<i class="bi bi-sticky-fill text-primary me-1"></i><strong>${escapeHtml(t('session_note_prefix'))}:</strong> ${escapeHtml(s.notes)}`;
    } else {
      notesBox.classList.add('d-none');
      notesBox.textContent = '';
    }

    $('detail-admin-edit-banner').classList.toggle('d-none', !isAdmin);
    $('detail-save-changes-btn').classList.toggle('d-none', !(isAdmin && state.detailDirty));

    document.querySelectorAll('[data-detail-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-detail-tab') === state.detailActiveTab);
    });

    const indexed = details.map((item, origIdx) => ({ item, origIdx }));
    const visibleList =
      state.detailActiveTab === 'present'
        ? indexed.filter((x) => x.item.status === 'present')
        : state.detailActiveTab === 'absent'
          ? indexed.filter((x) => x.item.status === 'absent')
          : state.detailActiveTab === 'excused'
            ? indexed.filter((x) => x.item.status === 'excused')
            : indexed;

    const tbody = $('detail-students-tbody');
    if (visibleList.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center text-secondary py-4 small">${escapeHtml(t('detail_empty_tab'))}</td></tr>`;
      return;
    }

    tbody.innerHTML = visibleList
      .map(({ item, origIdx }, idx) => {
        const badgeClass =
          item.status === 'absent'
            ? 'bg-danger text-white'
            : item.status === 'excused'
              ? 'bg-warning text-dark'
              : 'bg-success-subtle text-success';
        const badgeHtml = isAdmin
          ? `<button type="button" class="badge rounded-pill border-0 editable-status-badge ${badgeClass}" data-cycle-detail-idx="${origIdx}">${escapeHtml(window.I18N.statusLabel(item.status))} <i class="bi bi-arrow-repeat ms-1"></i></button>`
          : `<span class="badge rounded-pill ${badgeClass}">${escapeHtml(window.I18N.statusLabel(item.status))}</span>`;
        return `
          <tr>
            <td class="text-secondary small">${idx + 1}</td>
            <td class="font-mono small">${escapeHtml(item.student_no)}</td>
            <td class="fw-medium">${escapeHtml(item.full_name)}</td>
            <td class="text-end">${badgeHtml}</td>
          </tr>
        `;
      })
      .join('');
  }

  function cycleDetailStudentStatus(origIdx) {
    if (!state.profile || state.profile.role !== 'admin') return;
    if (!state.detailEditableList || !state.detailEditableList[origIdx]) return;
    const item = state.detailEditableList[origIdx];
    item.status = item.status === 'present' ? 'absent' : item.status === 'absent' ? 'excused' : 'present';
    state.detailDirty = true;
    renderSessionDetailModal();
  }

  async function handleSaveDetailChanges() {
    if (!state.detailSession || !state.detailEditableList || !state.detailDirty) return;
    const details = state.detailEditableList;
    const presentCount = details.filter((d) => d.status === 'present').length;
    const absentCount = details.filter((d) => d.status === 'absent').length;
    const excusedCount = details.filter((d) => d.status === 'excused').length;

    const btn = $('detail-save-changes-btn');
    setButtonLoading(btn, true, t('saving'));
    try {
      const { error } = await state.sb
        .from('attendance_sessions')
        .update({
          present_count: presentCount,
          absent_count: absentCount,
          excused_count: excusedCount,
          details
        })
        .eq('id', state.detailSession.id);

      if (error) {
        showToast(formatSupabaseError(error), 'danger');
        return;
      }

      state.detailSession.present_count = presentCount;
      state.detailSession.absent_count = absentCount;
      state.detailSession.excused_count = excusedCount;
      state.detailSession.details = details;
      state.detailDirty = false;

      showToast(t('detail_changes_saved'), 'success');
      renderSessionDetailModal();
      await loadAdminData();
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  // --------------------------------------------------------------------------
  // ÖĞRETİM GÖREVLİSİ PANELİ (MOBİL ÖNCELİKLİ)
  // --------------------------------------------------------------------------
  async function loadLecturerData() {
    const [deptRes, gradeRes, secRes, assignRes, stuRes, sessRes, annRes, readsRes] = await Promise.all([
      state.sb.from('departments').select('id, name').order('name', { ascending: true }),
      state.sb.from('grades').select('id, code, name, sort_order').order('sort_order', { ascending: true }),
      state.sb.from('sections').select('id, name, sort_order').order('sort_order', { ascending: true }),
      state.sb
        .from('lecturer_assignments')
        .select('id, lecturer_id, department_id, grade, section, course_name, created_at')
        .eq('lecturer_id', state.user.id)
        .order('course_name', { ascending: true }),
      fetchAllRows(() => state.sb.from('students').select('id, department_id, grade, section')),
      state.sb
        .from('attendance_sessions')
        .select('id, created_at, lecturer_id, department_id, grade, section, course_name, present_count, absent_count, excused_count, notes, details')
        .eq('lecturer_id', state.user.id)
        .order('created_at', { ascending: false })
        .limit(100),
      state.sb
        .from('announcements')
        .select('id, title, message, priority, target_type, target_department_id, target_user_id, is_pinned, created_by, created_at')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false }),
      state.sb
        .from('announcement_reads')
        .select('announcement_id')
        .eq('user_id', state.user.id)
    ]);

    if (deptRes.error) throw deptRes.error;
    if (gradeRes.error) throw gradeRes.error;
    if (secRes.error) throw secRes.error;
    if (assignRes.error) throw assignRes.error;
    if (sessRes.error) throw sessRes.error;
    if (annRes.error) throw annRes.error;
    if (readsRes.error) throw readsRes.error;

    state.departments = deptRes.data || [];
    state.grades = gradeRes.data || [];
    state.sections = secRes.data || [];
    state.lecturerAssignments = assignRes.data || [];
    state.lecturerSessions = sessRes.data || [];
    state.lecturerAnnouncements = annRes.data || [];
    state.lecturerReadSet = new Set((readsRes.data || []).map((r) => r.announcement_id));

    state.lecturerClassCounts = new Map();
    (stuRes || []).forEach((st) => {
      const key = `${st.department_id}|${st.grade}|${st.section}`;
      state.lecturerClassCounts.set(key, (state.lecturerClassCounts.get(key) || 0) + 1);
    });

    renderLecturerAssignments();
    renderLecturerHistory();
    renderLecturerAnnouncements();
  }

  function renderLecturerAnnouncements() {
    const unreadList = state.lecturerAnnouncements.filter((a) => !state.lecturerReadSet.has(a.id));
    const badge = $('lecturer-unread-badge');
    badge.textContent = unreadList.length;
    badge.classList.toggle('d-none', unreadList.length === 0);

    // Ana ekranda öne çıkan sabit / okunmamış duyuru çubuğu
    const banner = $('lecturer-pinned-banner');
    const highlight = unreadList[0] || state.lecturerAnnouncements.find((a) => a.is_pinned);
    if (!highlight) {
      banner.classList.add('d-none');
      banner.innerHTML = '';
    } else {
      const isUnread = !state.lecturerReadSet.has(highlight.id);
      banner.classList.remove('d-none');
      banner.innerHTML = `
        <div class="announcement-card priority-${escapeHtml(highlight.priority || 'info')} ${isUnread ? 'is-unread' : ''}">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
            <div class="d-flex flex-wrap align-items-center gap-1">
              ${isUnread ? `<span class="badge bg-danger rounded-pill">${escapeHtml(t('ann_new_badge'))}</span>` : ''}
              ${highlight.is_pinned ? `<span class="badge bg-dark rounded-pill"><i class="bi bi-pin-angle-fill me-1"></i>${escapeHtml(t('ann_pinned_badge'))}</span>` : ''}
              ${highlight.target_type === 'user' ? `<span class="badge bg-info-subtle text-info-emphasis rounded-pill">${escapeHtml(t('ann_direct_badge'))}</span>` : ''}
              ${getPriorityBadge(highlight.priority)}
            </div>
            <small class="text-muted">${escapeHtml(window.I18N.formatDateTime(highlight.created_at))}</small>
          </div>
          <div class="fw-bold text-dark mb-1">${escapeHtml(highlight.title)}</div>
          <div class="small text-secondary announcement-body mb-2">${escapeHtml(highlight.message)}</div>
          <div class="d-flex flex-wrap gap-2">
            ${isUnread ? `<button type="button" class="btn btn-xs btn-success rounded-pill fw-semibold" data-mark-read-ann="${highlight.id}"><i class="bi bi-check2 me-1"></i>${escapeHtml(t('ann_mark_read'))}</button>` : ''}
            <button type="button" class="btn btn-xs btn-outline-primary rounded-pill fw-semibold" data-goto-lecturer-ann="1">${escapeHtml(t('ann_banner_more'))} (${state.lecturerAnnouncements.length})</button>
          </div>
        </div>
      `;
    }

    // Tam duyuru listesi sekmesi
    const listEl = $('lecturer-announcements-list');
    if (state.lecturerAnnouncements.length === 0) {
      listEl.innerHTML = `
        <div class="card surface-card border-0">
          <div class="empty-state">
            <i class="bi bi-megaphone"></i>
            <div class="small">${escapeHtml(t('ann_empty'))}</div>
          </div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = state.lecturerAnnouncements
      .map((a) => {
        const isUnread = !state.lecturerReadSet.has(a.id);
        return `
          <div class="announcement-card priority-${escapeHtml(a.priority || 'info')} ${isUnread ? 'is-unread' : ''}">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1.5">
              <div class="d-flex flex-wrap align-items-center gap-1">
                ${isUnread ? `<span class="badge bg-danger rounded-pill">${escapeHtml(t('ann_new_badge'))}</span>` : `<span class="badge bg-success-subtle text-success rounded-pill"><i class="bi bi-check2 me-1"></i>${escapeHtml(t('ann_read_badge'))}</span>`}
                ${a.is_pinned ? `<span class="badge bg-dark rounded-pill"><i class="bi bi-pin-angle-fill me-1"></i>${escapeHtml(t('ann_pinned_badge'))}</span>` : ''}
                ${a.target_type === 'user' ? `<span class="badge bg-info-subtle text-info-emphasis rounded-pill">${escapeHtml(t('ann_direct_badge'))}</span>` : ''}
                ${getPriorityBadge(a.priority)}
              </div>
              <small class="text-muted">${escapeHtml(window.I18N.formatDateTime(a.created_at))}</small>
            </div>
            <div class="fw-bold text-dark mb-1">${escapeHtml(a.title)}</div>
            <div class="small text-secondary announcement-body mb-2">${escapeHtml(a.message)}</div>
            ${
              isUnread
                ? `<div class="pt-2 border-top"><button type="button" class="btn btn-xs btn-success rounded-pill fw-semibold" data-mark-read-ann="${a.id}"><i class="bi bi-check2-circle me-1"></i>${escapeHtml(t('ann_mark_read'))}</button></div>`
                : ''
            }
          </div>
        `;
      })
      .join('');
  }

  async function markAnnouncementAsRead(annId) {
    if (!annId || state.lecturerReadSet.has(annId)) return;
    const { error } = await state.sb
      .from('announcement_reads')
      .upsert({ announcement_id: annId, user_id: state.user.id }, { onConflict: 'announcement_id,user_id' });
    if (error) {
      showToast(formatSupabaseError(error), 'danger');
      return;
    }
    state.lecturerReadSet.add(annId);
    renderLecturerAnnouncements();
    showToast(t('ann_marked_read'), 'success');
  }

  function switchLecturerTab(tabName) {
    state.activeLecturerTab = tabName;
    document.querySelectorAll('[data-lecturer-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lecturer-tab') === tabName);
    });
    document.querySelectorAll('.lecturer-tab-pane').forEach((pane) => {
      pane.classList.toggle('d-none', pane.id !== `lecturer-tab-${tabName}`);
    });

    if (tabName === 'take') {
      exitTakingMode();
    }
  }

  function renderLecturerAssignments() {
    const grid = $('lecturer-assignments-grid');
    if (state.lecturerAssignments.length === 0) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="card surface-card border-0">
            <div class="empty-state">
              <i class="bi bi-journal-x"></i>
              <h3 class="h6 fw-bold text-dark">${escapeHtml(t('lecturer_no_assignments_title'))}</h3>
              <p class="small mb-0">${escapeHtml(t('lecturer_no_assignments_body'))}</p>
            </div>
          </div>
        </div>
      `;
      return;
    }

    grid.innerHTML = state.lecturerAssignments
      .map((a) => {
        const key = `${a.department_id}|${a.grade}|${a.section}`;
        const studentCount = state.lecturerClassCounts.get(key) || 0;
        return `
          <div class="col-12 col-md-6">
            <div class="course-card p-3 ps-4" role="button" tabindex="0" data-start-assignment="${a.id}">
              <div class="d-flex justify-content-between align-items-start gap-2">
                <div class="min-w-0">
                  <div class="badge bg-primary-subtle text-primary rounded-pill mb-2">
                    ${escapeHtml(getDepartmentName(a.department_id))}
                  </div>
                  <h3 class="h6 fw-bold text-dark mb-1">${escapeHtml(a.course_name)}</h3>
                  <div class="small text-secondary d-flex flex-wrap align-items-center gap-2">
                    <span><i class="bi bi-layers me-1"></i>${escapeHtml(getGradeLabel(a.grade))}</span>
                    <span>•</span>
                    <span><i class="bi bi-grid me-1"></i>${escapeHtml(getSectionLabel(a.section))}</span>
                    <span>•</span>
                    <span><i class="bi bi-people me-1"></i>${escapeHtml(t('students_count_badge', { count: studentCount }))}</span>
                  </div>
                </div>
                <div class="btn btn-sm btn-primary rounded-pill px-3 align-self-center flex-shrink-0">
                  <span class="d-none d-sm-inline me-1">${escapeHtml(t('lecturer_start_btn'))}</span>
                  <i class="bi bi-chevron-right rtl-flip"></i>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  async function startAttendanceForAssignment(assignmentId) {
    const assignment = state.lecturerAssignments.find((a) => a.id === assignmentId);
    if (!assignment) return;

    showLoader(true);
    try {
      const students = await fetchAllRows(() =>
        state.sb
          .from('students')
          .select('id, student_no, full_name, department_id, grade, section')
          .eq('department_id', assignment.department_id)
          .eq('grade', assignment.grade)
          .eq('section', assignment.section)
      );

      students.sort((a, b) => a.full_name.localeCompare(b.full_name, window.I18N.getLocale()));

      state.activeAssignment = assignment;
      state.takingStudents = students;
      state.attendanceMap = new Map();
      students.forEach((st) => state.attendanceMap.set(st.id, 'present'));

      state.takingStatusFilter = null;
      state.takingSearchQuery = '';
      $('lecturer-student-search').value = '';
      $('clear-lecturer-search-btn').classList.add('d-none');

      $('lecturer-top-tabs').classList.add('d-none');
      $('lecturer-select-view').classList.add('d-none');
      $('lecturer-taking-view').classList.remove('d-none');
      $('app-credit-footer').classList.add('d-none');

      renderTakingHeader();
      updateTakingCounters();
      renderTakingStudentsList();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      showLoader(false);
    }
  }

  function exitTakingMode() {
    state.activeAssignment = null;
    state.takingStudents = [];
    state.attendanceMap.clear();
    state.takingStatusFilter = null;
    state.takingSearchQuery = '';
    $('lecturer-taking-view').classList.add('d-none');
    $('lecturer-top-tabs').classList.remove('d-none');
    $('lecturer-select-view').classList.remove('d-none');
    $('app-credit-footer').classList.remove('d-none');
  }

  function renderTakingHeader() {
    if (!state.activeAssignment) return;
    const a = state.activeAssignment;
    $('taking-course-name').textContent = a.course_name;
    $('taking-class-meta').textContent = `${getDepartmentName(a.department_id)} • ${getGradeLabel(a.grade)} - ${getSectionLabel(a.section)}`;
  }

  function computeTakingCounts() {
    let present = 0;
    let absent = 0;
    let excused = 0;
    state.takingStudents.forEach((st) => {
      const status = state.attendanceMap.get(st.id) || 'present';
      if (status === 'absent') absent++;
      else if (status === 'excused') excused++;
      else present++;
    });
    return { present, absent, excused };
  }

  function updateTakingCounters() {
    const { present, absent, excused } = computeTakingCounts();
    $('live-count-present').textContent = present;
    $('live-count-absent').textContent = absent;
    $('live-count-excused').textContent = excused;
    $('bar-count-present').textContent = present;
    $('bar-count-absent').textContent = absent;
    $('bar-count-excused').textContent = excused;

    document.querySelectorAll('[data-status-filter]').forEach((btn) => {
      btn.classList.toggle('filter-active', btn.getAttribute('data-status-filter') === state.takingStatusFilter);
    });

    $('open-submit-confirm-btn').disabled = state.takingStudents.length === 0;
  }

  function getStatusChipMarkup(status) {
    if (status === 'absent') {
      return `<span class="attendance-status-chip chip-absent"><i class="bi bi-x-circle-fill"></i><span>${escapeHtml(t('status_absent'))}</span></span>`;
    }
    if (status === 'excused') {
      return `<span class="attendance-status-chip chip-excused"><i class="bi bi-clock-fill"></i><span>${escapeHtml(t('status_excused'))}</span></span>`;
    }
    return `<span class="attendance-status-chip chip-present"><i class="bi bi-check-circle-fill"></i><span>${escapeHtml(t('status_present'))}</span></span>`;
  }

  function renderTakingStudentsList() {
    const listEl = $('lecturer-students-list');
    if (state.takingStudents.length === 0) {
      listEl.innerHTML = `
        <div class="card surface-card border-0">
          <div class="empty-state">
            <i class="bi bi-person-x"></i>
            <div class="small">${escapeHtml(t('lecturer_no_students'))}</div>
          </div>
        </div>
      `;
      return;
    }

    const q = state.takingSearchQuery.trim().toLocaleLowerCase(window.I18N.getLocale());
    const visible = state.takingStudents.filter((st) => {
      const status = state.attendanceMap.get(st.id) || 'present';
      if (state.takingStatusFilter && status !== state.takingStatusFilter) return false;
      if (q) {
        const hay = `${st.full_name} ${st.student_no}`.toLocaleLowerCase(window.I18N.getLocale());
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (visible.length === 0) {
      listEl.innerHTML = `<div class="text-center text-secondary py-4 small">${escapeHtml(t('no_data'))}</div>`;
      return;
    }

    const indexById = new Map();
    state.takingStudents.forEach((st, idx) => indexById.set(st.id, idx + 1));

    listEl.innerHTML = visible
      .map((st) => {
        const status = state.attendanceMap.get(st.id) || 'present';
        return `
          <div class="attendance-row" role="button" tabindex="0" data-student-id="${st.id}" data-status="${status}">
            <div class="d-flex align-items-center gap-2.5 min-w-0">
              <span class="attendance-index me-1">${indexById.get(st.id)}</span>
              <div class="min-w-0">
                <div class="fw-bold text-dark text-truncate">${escapeHtml(st.full_name)}</div>
                <div class="small text-secondary font-mono">${escapeHtml(st.student_no)}</div>
              </div>
            </div>
            <div class="attendance-chip-slot">${getStatusChipMarkup(status)}</div>
          </div>
        `;
      })
      .join('');
  }

  function cycleStudentStatus(studentId, rowEl) {
    const current = state.attendanceMap.get(studentId) || 'present';
    const next = current === 'present' ? 'absent' : current === 'absent' ? 'excused' : 'present';
    state.attendanceMap.set(studentId, next);

    updateTakingCounters();

    if (state.takingStatusFilter) {
      renderTakingStudentsList();
    } else if (rowEl) {
      rowEl.setAttribute('data-status', next);
      const chipSlot = rowEl.querySelector('.attendance-chip-slot');
      if (chipSlot) chipSlot.innerHTML = getStatusChipMarkup(next);
    }
  }

  function openSubmitConfirmModal() {
    if (!state.activeAssignment || state.takingStudents.length === 0) return;

    const a = state.activeAssignment;
    const { present, absent, excused } = computeTakingCounts();

    $('confirm-course-title').textContent = a.course_name;
    $('confirm-class-meta').textContent = `${getDepartmentName(a.department_id)} • ${getGradeLabel(a.grade)} - ${getSectionLabel(a.section)}`;
    $('confirm-present-count').textContent = present;
    $('confirm-absent-count').textContent = absent;
    $('confirm-excused-count').textContent = excused;
    $('submit-session-notes').value = '';

    const flagged = state.takingStudents.filter((st) => (state.attendanceMap.get(st.id) || 'present') !== 'present');
    const flaggedList = $('confirm-flagged-list');
    if (flagged.length === 0) {
      flaggedList.innerHTML = `
        <div class="list-group-item text-success small py-2.5">
          <i class="bi bi-check-circle-fill me-1"></i>
          ${escapeHtml(t('lecturer_all_present_note'))}
        </div>
      `;
    } else {
      flaggedList.innerHTML = flagged
        .map((st) => {
          const status = state.attendanceMap.get(st.id);
          const badge =
            status === 'absent'
              ? `<span class="badge bg-danger">${escapeHtml(t('status_absent'))}</span>`
              : `<span class="badge bg-warning text-dark">${escapeHtml(t('status_excused'))}</span>`;
          return `
            <div class="list-group-item d-flex justify-content-between align-items-center py-2 px-3 small">
              <div>
                <div class="fw-semibold text-dark">${escapeHtml(st.full_name)}</div>
                <div class="text-secondary font-mono" style="font-size:0.75rem;">${escapeHtml(st.student_no)}</div>
              </div>
              ${badge}
            </div>
          `;
        })
        .join('');
    }

    modals.submitConfirm.show();
  }

  async function handleSubmitAttendance() {
    if (!state.activeAssignment || state.takingStudents.length === 0) return;

    const a = state.activeAssignment;
    const { present, absent, excused } = computeTakingCounts();
    const details = state.takingStudents.map((st) => ({
      student_id: st.id,
      student_no: st.student_no,
      full_name: st.full_name,
      status: state.attendanceMap.get(st.id) || 'present'
    }));

    const btn = $('confirm-submit-attendance-btn');
    const notes = $('submit-session-notes').value.trim() || null;
    setButtonLoading(btn, true, t('saving'));
    try {
      const { error } = await state.sb.from('attendance_sessions').insert({
        lecturer_id: state.user.id,
        department_id: a.department_id,
        grade: a.grade,
        section: a.section,
        course_name: a.course_name,
        present_count: present,
        absent_count: absent,
        excused_count: excused,
        notes,
        details
      });

      if (error) throw error;

      modals.submitConfirm.hide();
      showToast(t('lecturer_submit_success'), 'success');
      await loadLecturerData();
      exitTakingMode();
      switchLecturerTab('history');
    } catch (err) {
      showToast(formatSupabaseError(err), 'danger');
    } finally {
      setButtonLoading(btn, false);
    }
  }

  function renderLecturerHistory() {
    const container = $('lecturer-history-list');
    if (state.lecturerSessions.length === 0) {
      container.innerHTML = `
        <div class="card surface-card border-0">
          <div class="empty-state">
            <i class="bi bi-clock-history"></i>
            <div class="small">${escapeHtml(t('lecturer_history_empty'))}</div>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = state.lecturerSessions
      .map((s) => {
        const present = s.present_count || 0;
        const absent = s.absent_count || 0;
        const excused = s.excused_count || 0;
        const total = present + absent + excused;
        const rate = total > 0 ? Math.round((present / total) * 100) : 0;

        return `
          <div class="history-card" role="button" tabindex="0" data-open-lecturer-session="${s.id}">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div class="min-w-0">
                <div class="fw-bold text-dark text-truncate">${escapeHtml(s.course_name)}</div>
                <div class="small text-secondary">
                  ${escapeHtml(getDepartmentName(s.department_id))} • ${escapeHtml(getGradeLabel(s.grade))} - ${escapeHtml(s.section)}
                </div>
                ${s.notes ? `<div class="small text-primary text-truncate mt-1"><i class="bi bi-sticky me-1"></i>${escapeHtml(s.notes)}</div>` : ''}
                <div class="small text-muted mt-1">
                  <i class="bi bi-calendar3 me-1"></i>${escapeHtml(window.I18N.formatDateTime(s.created_at))}
                </div>
              </div>
              <div class="text-end flex-shrink-0">
                <span class="badge bg-primary-subtle text-primary rounded-pill mb-1">%${rate}</span>
                <div class="d-flex gap-1 justify-content-end">
                  <span class="badge bg-success-subtle text-success">✓ ${present}</span>
                  <span class="badge bg-danger-subtle text-danger">✕ ${absent}</span>
                  ${excused > 0 ? `<span class="badge bg-warning-subtle text-warning-emphasis">◷ ${excused}</span>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // --------------------------------------------------------------------------
  // OLAY DİNLEYİCİLERİ (EVENT BINDINGS)
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Dil değiştirici butonları
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.I18N.setLang(btn.getAttribute('data-lang-btn'));
      });
    });

    window.addEventListener('app:languagechange', () => {
      updateNavbarIdentity();
      if (state.profile) {
        if (state.profile.role === 'admin') {
          populateAllAcademicDropdowns();
          renderAdminAll();
        } else {
          renderLecturerAssignments();
          renderLecturerHistory();
          renderLecturerAnnouncements();
          if (state.activeAssignment) {
            state.takingStudents.sort((a, b) => a.full_name.localeCompare(b.full_name, window.I18N.getLocale()));
            renderTakingHeader();
            updateTakingCounters();
            renderTakingStudentsList();
          }
        }
      }
      if (state.detailSession) {
        renderSessionDetailModal();
      }
      if (state.tutanakStudent) {
        $('tutanak-institution-input').placeholder = t('tutanak_default_institution');
        renderTutanakPreview();
      }
    });

    // Şifre görünürlüğü toggle
    document.querySelectorAll('.toggle-pwd-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = $(btn.getAttribute('data-target'));
        if (!input) return;
        const isPwd = input.type === 'password';
        input.type = isPwd ? 'text' : 'password';
        btn.innerHTML = `<i class="bi bi-eye${isPwd ? '-slash' : ''}"></i>`;
      });
    });

    // Giriş, Çıkış ve Sistem Güncelleme
    $('signin-form').addEventListener('submit', handleSignIn);
    $('logout-btn').addEventListener('click', handleLogout);
    $('check-update-btn').addEventListener('click', handleManualUpdateCheck);
    $('apply-update-now-btn').addEventListener('click', () => applySystemUpdate(true));

    // Onay Modalı
    $('confirm-modal-ok-btn').addEventListener('click', async () => {
      const cb = state.pendingConfirmCallback;
      state.pendingConfirmCallback = null;
      modals.confirm.hide();
      if (typeof cb === 'function') {
        await cb();
      }
    });

    // Admin Sekmeleri
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchAdminTab(btn.getAttribute('data-admin-tab')));
    });
    $('goto-reports-btn').addEventListener('click', () => switchAdminTab('reports'));
    $('admin-refresh-btn').addEventListener('click', async () => {
      const btn = $('admin-refresh-btn');
      setButtonLoading(btn, true, t('loading'));
      try {
        await loadAdminData();
      } catch (err) {
        showToast(formatSupabaseError(err), 'danger');
      } finally {
        setButtonLoading(btn, false);
      }
    });

    // Dashboard son yoklamalar
    $('dashboard-recent-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-session]');
      if (!btn) return;
      const session = state.sessions.find((s) => s.id === btn.getAttribute('data-open-session'));
      if (session) openSessionDetailModal(session);
    });

    // Öğrenci Yönetimi
    $('add-student-btn').addEventListener('click', () => openStudentModal(null));
    $('student-form').addEventListener('submit', handleSaveStudent);
    $('download-template-btn').addEventListener('click', downloadStudentTemplate);
    $('export-students-btn').addEventListener('click', exportStudentsToExcel);
    $('open-import-modal-btn').addEventListener('click', () => {
      resetImportModal();
      modals.import.show();
    });
    $('excel-file-input').addEventListener('change', parseExcelImportFile);
    $('import-auto-create-missing').addEventListener('change', parseExcelImportFile);
    $('confirm-import-btn').addEventListener('click', handleConfirmBulkImport);

    ['filter-student-search', 'filter-student-dept', 'filter-student-grade', 'filter-student-section'].forEach((id) => {
      const el = $(id);
      const evt = el.tagName === 'INPUT' ? 'input' : 'change';
      el.addEventListener(evt, () => {
        state.studentsPage = 1;
        renderStudentsTable();
      });
    });

    $('reset-student-filters-btn').addEventListener('click', () => {
      $('filter-student-search').value = '';
      $('filter-student-dept').value = '';
      $('filter-student-grade').value = '';
      $('filter-student-section').value = '';
      state.studentsPage = 1;
      renderStudentsTable();
    });

    $('students-prev-btn').addEventListener('click', () => {
      if (state.studentsPage > 1) {
        state.studentsPage--;
        renderStudentsTable();
      }
    });
    $('students-next-btn').addEventListener('click', () => {
      state.studentsPage++;
      renderStudentsTable();
    });

    $('students-table-body').addEventListener('click', (e) => {
      const tutanakBtn = e.target.closest('[data-tutanak-student]');
      if (tutanakBtn) {
        openTutanakForStudentId(tutanakBtn.getAttribute('data-tutanak-student'));
        return;
      }
      const editBtn = e.target.closest('[data-edit-student]');
      if (editBtn) {
        const st = state.students.find((s) => s.id === editBtn.getAttribute('data-edit-student'));
        if (st) openStudentModal(st);
        return;
      }
      const delBtn = e.target.closest('[data-delete-student]');
      if (delBtn) requestDeleteStudent(delBtn.getAttribute('data-delete-student'));
    });

    // Akademik Yapı: Bölümler
    $('add-department-form').addEventListener('submit', handleAddDepartment);
    $('dept-edit-form').addEventListener('submit', handleSaveDeptEdit);
    $('departments-list').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-dept]');
      if (editBtn) {
        openDeptEditModal(editBtn.getAttribute('data-edit-dept'));
        return;
      }
      const delBtn = e.target.closest('[data-delete-dept]');
      if (delBtn) requestDeleteDepartment(delBtn.getAttribute('data-delete-dept'));
    });

    // Akademik Yapı: Sınıflar
    $('add-grade-btn').addEventListener('click', () => openGradeModal(null));
    $('grade-code').addEventListener('input', () => {
      if ($('grade-id').value) return;
      const code = $('grade-code').value.trim();
      const nameInput = $('grade-name');
      if (!nameInput.dataset.touched) {
        nameInput.value = /^\d+$/.test(code) ? `${code}. Sınıf` : code;
      }
    });
    $('grade-name').addEventListener('input', () => {
      $('grade-name').dataset.touched = $('grade-name').value.trim() ? '1' : '';
    });
    $('grade-modal').addEventListener('hidden.bs.modal', () => {
      delete $('grade-name').dataset.touched;
    });
    $('grade-form').addEventListener('submit', handleSaveGrade);
    $('grades-list').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-grade]');
      if (editBtn) {
        const g = state.grades.find((x) => x.id === editBtn.getAttribute('data-edit-grade'));
        if (g) openGradeModal(g);
        return;
      }
      const delBtn = e.target.closest('[data-delete-grade]');
      if (delBtn) requestDeleteGrade(delBtn.getAttribute('data-delete-grade'));
    });

    // Akademik Yapı: Şubeler
    $('add-section-form').addEventListener('submit', handleAddSection);
    $('section-form').addEventListener('submit', handleSaveSection);
    $('sections-list').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-section]');
      if (editBtn) {
        openSectionEditModal(editBtn.getAttribute('data-edit-section'));
        return;
      }
      const delBtn = e.target.closest('[data-delete-section]');
      if (delBtn) requestDeleteSection(delBtn.getAttribute('data-delete-section'));
    });

    // Kullanıcılar & Görevlendirmeler
    $('add-user-btn').addEventListener('click', () => openUserModal(null));
    $('copy-created-creds-btn').addEventListener('click', copyCreatedUserCreds);
    $('dismiss-created-creds-btn').addEventListener('click', () => {
      state.lastCreatedCreds = null;
      renderCreatedCredsBanner();
    });
    $('user-role-cards').addEventListener('click', (e) => {
      const card = e.target.closest('[data-role-choice]');
      if (card) setUserRoleSelection(card.getAttribute('data-role-choice'));
    });
    $('user-role-cards').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('[data-role-choice]');
      if (card) {
        e.preventDefault();
        setUserRoleSelection(card.getAttribute('data-role-choice'));
      }
    });
    $('generate-user-pwd-btn').addEventListener('click', () => {
      const input = $('user-password');
      input.value = generateReadablePassword(10);
      input.type = 'text';
      const toggle = document.querySelector('.toggle-pwd-btn[data-target="user-password"]');
      if (toggle) toggle.innerHTML = '<i class="bi bi-eye-slash"></i>';
    });
    $('user-form').addEventListener('submit', handleSaveUser);
    $('filter-user-search').addEventListener('input', renderUsersTable);
    $('filter-user-role').addEventListener('change', renderUsersTable);

    $('users-table-body').addEventListener('click', (e) => {
      const msgBtn = e.target.closest('[data-message-user]');
      if (msgBtn) {
        openAnnouncementModal(null, msgBtn.getAttribute('data-message-user'));
        return;
      }
      const assignBtn = e.target.closest('[data-quick-assign-user]');
      if (assignBtn) {
        quickAssignLecturer(assignBtn.getAttribute('data-quick-assign-user'));
        return;
      }
      const editBtn = e.target.closest('[data-edit-user]');
      if (editBtn) {
        const u = state.profiles.find((p) => p.id === editBtn.getAttribute('data-edit-user'));
        if (u) openUserModal(u);
        return;
      }
      const delBtn = e.target.closest('[data-delete-user]');
      if (delBtn && !delBtn.disabled) {
        requestDeleteUser(delBtn.getAttribute('data-delete-user'));
      }
    });

    // Admin Duyuru & Mesaj Yönetimi
    $('add-announcement-btn').addEventListener('click', () => openAnnouncementModal(null));
    $('ann-target-type').addEventListener('change', syncAnnouncementTargetFields);
    $('announcement-form').addEventListener('submit', handleSaveAnnouncement);
    $('admin-announcements-list').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-ann]');
      if (editBtn) {
        const a = state.announcements.find((x) => x.id === editBtn.getAttribute('data-edit-ann'));
        if (a) openAnnouncementModal(a);
        return;
      }
      const delBtn = e.target.closest('[data-delete-ann]');
      if (delBtn) requestDeleteAnnouncement(delBtn.getAttribute('data-delete-ann'));
    });

    $('add-assignment-form').addEventListener('submit', handleAddAssignment);
    $('filter-assignments-lecturer').addEventListener('change', renderAssignmentsTable);
    $('assignments-table-body').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-delete-assign]');
      if (delBtn) requestDeleteAssignment(delBtn.getAttribute('data-delete-assign'));
    });

    // Raporlar ve Devamsızlık Özeti
    document.querySelectorAll('[data-reports-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchReportsView(btn.getAttribute('data-reports-view')));
    });
    $('absence-threshold-input').addEventListener('input', renderAbsencesTable);
    $('export-absences-btn').addEventListener('click', exportAbsencesToExcel);
    $('bulk-print-tutanak-btn').addEventListener('click', handleBulkPrintRiskTutanaks);

    $('absences-table-body').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-open-tutanak]');
      if (!btn) return;
      const key = btn.getAttribute('data-open-tutanak');
      const rec = state.lastAbsenceRows.find((r) => r.key === key);
      if (rec) openTutanakModal(rec);
    });

    // Devamsızlık Uyarı Tutanağı Modalı
    ['tutanak-lang-select', 'tutanak-level-select'].forEach((id) => {
      $(id).addEventListener('change', renderTutanakPreview);
    });
    $('tutanak-institution-input').addEventListener('input', () => {
      localStorage.setItem(TUTANAK_INST_KEY, $('tutanak-institution-input').value.trim());
      renderTutanakPreview();
    });
    $('tutanak-officer-input').addEventListener('input', () => {
      localStorage.setItem(TUTANAK_OFFICER_KEY, $('tutanak-officer-input').value.trim());
      renderTutanakPreview();
    });
    $('tutanak-custom-note').addEventListener('input', renderTutanakPreview);
    $('tutanak-copy-btn').addEventListener('click', copyTutanakPlainText);
    $('tutanak-excel-btn').addEventListener('click', exportTutanakToExcel);
    $('tutanak-print-btn').addEventListener('click', () => {
      const d = getCurrentTutanakData();
      if (d) openPrintWindowForTutanaks([d], `${d.tl('tutanak_doc_title')} - ${d.student.student_no}`);
    });

    document.querySelectorAll('.quick-date-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyQuickDateRange(btn.getAttribute('data-range')));
    });

    ['report-date-from', 'report-date-to', 'report-dept', 'report-grade', 'report-section', 'report-lecturer'].forEach((id) => {
      $(id).addEventListener('change', () => {
        if (id === 'report-date-from' || id === 'report-date-to') {
          document.querySelectorAll('.quick-date-btn').forEach((b) => b.classList.remove('active'));
        }
        renderReportsTable();
        renderAbsencesTable();
      });
    });

    $('reset-report-filters-btn').addEventListener('click', () => {
      $('report-dept').value = '';
      $('report-grade').value = '';
      $('report-section').value = '';
      $('report-lecturer').value = '';
      applyQuickDateRange('all');
    });

    $('export-filtered-reports-btn').addEventListener('click', exportFilteredReportsToExcel);

    $('reports-table-body').addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-open-session]');
      if (openBtn) {
        const s = state.sessions.find((x) => x.id === openBtn.getAttribute('data-open-session'));
        if (s) openSessionDetailModal(s);
        return;
      }
      const expBtn = e.target.closest('[data-export-session]');
      if (expBtn) {
        const s = state.sessions.find((x) => x.id === expBtn.getAttribute('data-export-session'));
        if (s) exportSingleSessionToExcel(s);
        return;
      }
      const delBtn = e.target.closest('[data-delete-session]');
      if (delBtn) requestDeleteSession(delBtn.getAttribute('data-delete-session'));
    });

    // Detay Modalı
    document.querySelectorAll('[data-detail-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.detailActiveTab = btn.getAttribute('data-detail-tab');
        renderSessionDetailModal();
      });
    });
    $('detail-students-tbody').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cycle-detail-idx]');
      if (!btn) return;
      const idx = parseInt(btn.getAttribute('data-cycle-detail-idx'), 10);
      if (!Number.isNaN(idx)) cycleDetailStudentStatus(idx);
    });
    $('detail-save-changes-btn').addEventListener('click', handleSaveDetailChanges);
    $('detail-export-excel-btn').addEventListener('click', () => {
      if (state.detailSession) {
        const exportObj = {
          ...state.detailSession,
          details: state.detailEditableList || state.detailSession.details,
          present_count: (state.detailEditableList || []).filter((d) => d.status === 'present').length,
          absent_count: (state.detailEditableList || []).filter((d) => d.status === 'absent').length,
          excused_count: (state.detailEditableList || []).filter((d) => d.status === 'excused').length
        };
        exportSingleSessionToExcel(exportObj);
      }
    });

    // Öğretim Görevlisi Paneli
    document.querySelectorAll('[data-lecturer-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchLecturerTab(btn.getAttribute('data-lecturer-tab')));
    });

    const refreshLecturer = async (btn) => {
      setButtonLoading(btn, true, '');
      try {
        await loadLecturerData();
      } catch (err) {
        showToast(formatSupabaseError(err), 'danger');
      } finally {
        setButtonLoading(btn, false);
      }
    };
    $('lecturer-refresh-btn').addEventListener('click', (e) => refreshLecturer(e.currentTarget));
    $('lecturer-history-refresh-btn').addEventListener('click', (e) => refreshLecturer(e.currentTarget));
    $('lecturer-ann-refresh-btn').addEventListener('click', (e) => refreshLecturer(e.currentTarget));

    const handleLecturerAnnAction = (e) => {
      const markBtn = e.target.closest('[data-mark-read-ann]');
      if (markBtn) {
        markAnnouncementAsRead(markBtn.getAttribute('data-mark-read-ann'));
        return;
      }
      const gotoBtn = e.target.closest('[data-goto-lecturer-ann]');
      if (gotoBtn) switchLecturerTab('announcements');
    };
    $('lecturer-pinned-banner').addEventListener('click', handleLecturerAnnAction);
    $('lecturer-announcements-list').addEventListener('click', handleLecturerAnnAction);

    $('lecturer-assignments-grid').addEventListener('click', (e) => {
      const card = e.target.closest('[data-start-assignment]');
      if (card) startAttendanceForAssignment(card.getAttribute('data-start-assignment'));
    });
    $('lecturer-assignments-grid').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('[data-start-assignment]');
      if (card) {
        e.preventDefault();
        startAttendanceForAssignment(card.getAttribute('data-start-assignment'));
      }
    });

    $('back-to-courses-btn').addEventListener('click', exitTakingMode);

    $('reset-all-present-btn').addEventListener('click', () => {
      state.takingStudents.forEach((st) => state.attendanceMap.set(st.id, 'present'));
      state.takingStatusFilter = null;
      updateTakingCounters();
      renderTakingStudentsList();
    });

    document.querySelectorAll('[data-status-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-status-filter');
        state.takingStatusFilter = state.takingStatusFilter === target ? null : target;
        updateTakingCounters();
        renderTakingStudentsList();
      });
    });

    $('lecturer-student-search').addEventListener('input', (e) => {
      state.takingSearchQuery = e.target.value;
      $('clear-lecturer-search-btn').classList.toggle('d-none', !state.takingSearchQuery);
      renderTakingStudentsList();
    });

    $('clear-lecturer-search-btn').addEventListener('click', () => {
      state.takingSearchQuery = '';
      $('lecturer-student-search').value = '';
      $('clear-lecturer-search-btn').classList.add('d-none');
      renderTakingStudentsList();
    });

    $('lecturer-students-list').addEventListener('click', (e) => {
      const row = e.target.closest('.attendance-row');
      if (!row) return;
      cycleStudentStatus(row.getAttribute('data-student-id'), row);
    });
    $('lecturer-students-list').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const row = e.target.closest('.attendance-row');
      if (!row) return;
      e.preventDefault();
      cycleStudentStatus(row.getAttribute('data-student-id'), row);
    });

    $('open-submit-confirm-btn').addEventListener('click', openSubmitConfirmModal);
    $('confirm-submit-attendance-btn').addEventListener('click', handleSubmitAttendance);

    $('lecturer-history-list').addEventListener('click', (e) => {
      const card = e.target.closest('[data-open-lecturer-session]');
      if (!card) return;
      const s = state.lecturerSessions.find((x) => x.id === card.getAttribute('data-open-lecturer-session'));
      if (s) openSessionDetailModal(s);
    });
    $('lecturer-history-list').addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('[data-open-lecturer-session]');
      if (!card) return;
      e.preventDefault();
      const s = state.lecturerSessions.find((x) => x.id === card.getAttribute('data-open-lecturer-session'));
      if (s) openSessionDetailModal(s);
    });
  }

  // --------------------------------------------------------------------------
  // BAŞLATMA (BOOTSTRAP)
  // --------------------------------------------------------------------------
  async function init() {
    modals.student = new bootstrap.Modal($('student-modal'));
    modals.import = new bootstrap.Modal($('import-modal'));
    modals.user = new bootstrap.Modal($('user-modal'));
    modals.dept = new bootstrap.Modal($('dept-modal'));
    modals.grade = new bootstrap.Modal($('grade-modal'));
    modals.section = new bootstrap.Modal($('section-modal'));
    modals.announcement = new bootstrap.Modal($('announcement-modal'));
    modals.tutanak = new bootstrap.Modal($('tutanak-modal'));
    modals.detail = new bootstrap.Modal($('attendance-detail-modal'));
    modals.submitConfirm = new bootstrap.Modal($('submit-confirm-modal'));
    modals.confirm = new bootstrap.Modal($('confirm-modal'));

    window.I18N.setLang(window.I18N.getLang(), false);

    bindEvents();
    initPWA();

    if (!window.isSupabaseConfigured()) {
      $('config-warning-banner').classList.remove('d-none');
      resetToAuthView();
      showLoader(false);
      return;
    }

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      resetToAuthView();
      showAuthAlert(t('err_network'));
      showLoader(false);
      return;
    }

    state.sb = window.supabase.createClient(
      window.APP_CONFIG.SUPABASE_URL.trim(),
      window.APP_CONFIG.SUPABASE_ANON_KEY.trim(),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true
        }
      }
    );

    try {
      const { data, error } = await state.sb.auth.getSession();
      if (error) throw error;

      if (data && data.session && data.session.user) {
        await loadAuthenticatedUser(data.session.user, false);
      } else {
        resetToAuthView();
        showLoader(false);
      }
    } catch (err) {
      resetToAuthView();
      showAuthAlert(formatSupabaseError(err));
      showLoader(false);
    }

    state.sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        resetToAuthView();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
