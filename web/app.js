/**
 * SwiftKart AI — Modern Vanilla JS Application
 * Handles Left Sidebar Navigation, Analytics, Plotly Charts, Conversational AI, and Theme Toggling.
 * Zero Emojis — Clean Vector SVG & Typography.
 */

// Application State
let initialTheme = 'light';
try {
  initialTheme = localStorage.getItem('swiftkart_theme') || 'light';
} catch (e) {
  initialTheme = 'light';
}

const state = {
  currentTab: 'dashboard',
  theme: initialTheme,
  role: 'Business Head',
  filters: {
    city: 'All',
    persona: 'All',
    time_filter_type: 'Total',
    selected_month: 'All Months',
    selected_quarter: 'All Quarters'
  },
  chatHistory: [],
  isLoadingAnalytics: false,
  isSendingChat: false
};

// -----------------------------------------------------------------------------
// Markdown Configuration & Preprocessing (Paragraphs, Points, Zero Emojis)
// -----------------------------------------------------------------------------
if (typeof marked !== 'undefined') {
  marked.setOptions({
    breaks: true,
    gfm: true
  });
}

function formatAssistantMarkdown(text) {
  if (!text) return '';
  let str = String(text);

  // 1. Strip all unicode emojis, icons, and warning pictograms
  str = str.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{2B50}]/gu, '');

  // 2. Ensure section headers have double line breaks before them
  str = str.replace(/([^\n])\s*(###+\s*)/g, '$1\n\n$2');

  // 3. Ensure bullet points (•, -, *) have line breaks before them if joined to preceding sentences
  str = str.replace(/([^\n])\s*([•\-\*]\s+)/g, '$1\n\n$2');

  // 4. Ensure numbered points (e.g. "SKUs.2. Action:" or "baseline.3. Step:") have line breaks before them
  str = str.replace(/([^\n])\s*(\d+\.\s+\*\*)/g, '$1\n\n$2');
  str = str.replace(/(\.)\s*(\d+\.\s+)/g, '$1\n\n$2');

  // 5. Convert bullet character • to markdown standard - for flawless HTML list rendering
  str = str.replace(/^[ \t]*•[ \t]+/gm, '- ');

  return str;
}

// SVG Icon Helpers
const ICONS = {
  sun: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/>
    <line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/>
    <line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>`,
  moon: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>`,
  user: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>`,
  bot: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2"/>
    <circle cx="12" cy="5" r="2"/>
    <path d="M12 7v4"/>
    <line x1="8" y1="16" x2="8.01" y2="16"/>
    <line x1="16" y1="16" x2="16.01" y2="16"/>
  </svg>`,
  download: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>`,
  code: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="16 18 22 12 16 6"/>
    <polyline points="8 6 2 12 8 18"/>
  </svg>`
};

// DOM Elements
const elements = {
  // Theme
  html: document.documentElement,
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  themeSvgSlot: document.getElementById('theme-svg-slot'),
  themeTextLbl: document.getElementById('theme-text-lbl'),
  landingScreen: document.getElementById('landing-screen'),
  appShell: document.getElementById('app-shell'),
  btnEnterDashboard: document.getElementById('btn-enter-dashboard'),
  btnEnterTop: document.getElementById('btn-enter-top'),
  btnLaunchDashboard2: document.getElementById('btn-launch-dashboard-2'),
  landingThemeBtn: document.getElementById('landing-theme-btn'),
  landingThemeLbl: document.getElementById('landing-theme-lbl'),
  brandHomeBtn: document.getElementById('brand-home-btn'),
  mobileBrandHomeBtn: document.getElementById('mobile-brand-home-btn'),

  // Tabs in Left Sidebar
  tabDashboardBtn: document.getElementById('tab-dashboard-btn'),
  tabChatBtn: document.getElementById('tab-chat-btn'),
  viewDashboard: document.getElementById('view-dashboard'),
  viewChat: document.getElementById('view-chat'),

  // Role Perspective in Left Sidebar
  roleSelect: document.getElementById('role-select'),
  briefingRoleLabel: document.getElementById('briefing-role-label'),

  // Pulse Stats in Left Sidebar
  statGrossVol: document.getElementById('stat-gross-vol'),
  statOrdersCount: document.getElementById('stat-orders-count'),
  statCsat: document.getElementById('stat-csat'),

  // Executive Command Header Controls
  quickPresetPills: document.getElementById('quick-preset-pills'),
  btnExportKpis: document.getElementById('btn-export-kpis'),

  // Filter Bar
  filterCity: document.getElementById('filter-city'),
  filterPersona: document.getElementById('filter-persona'),
  filterTimeType: document.getElementById('filter-time-type'),
  monthContainer: document.getElementById('month-select-container'),
  filterMonth: document.getElementById('filter-month'),
  quarterContainer: document.getElementById('quarter-select-container'),
  filterQuarter: document.getElementById('filter-quarter'),
  btnResetFilters: document.getElementById('btn-reset-filters'),
  activeFilterChips: document.getElementById('active-filter-chips'),

  // Executive Briefing
  briefingAttention: document.getElementById('briefing-attention'),
  briefingWatch: document.getElementById('briefing-watch'),
  briefingPositive: document.getElementById('briefing-positive'),
  briefingPriority: document.getElementById('briefing-priority'),
  btnAskBriefing: document.getElementById('btn-ask-briefing'),

  // KPIs
  kpiRevenue: document.getElementById('kpi-revenue'),
  kpiRevenueSub: document.getElementById('kpi-revenue-sub'),
  kpiOrders: document.getElementById('kpi-orders'),
  kpiOrdersSub: document.getElementById('kpi-orders-sub'),
  kpiCustomers: document.getElementById('kpi-customers'),
  kpiCustomersSub: document.getElementById('kpi-customers-sub'),
  kpiAov: document.getElementById('kpi-aov'),
  kpiAovSub: document.getElementById('kpi-aov-sub'),
  kpiRepeat: document.getElementById('kpi-repeat'),
  kpiRepeatSub: document.getElementById('kpi-repeat-sub'),
  kpiChurn: document.getElementById('kpi-churn'),
  kpiChurnSub: document.getElementById('kpi-churn-sub'),

  // Chat
  chatForm: document.getElementById('chat-form'),
  chatTextarea: document.getElementById('chat-textarea'),
  chatMessagesFlow: document.getElementById('chat-messages-flow'),
  chatThinkingIndicator: document.getElementById('chat-thinking-indicator'),
  thinkingStatusText: document.getElementById('thinking-status-text'),
  chatFollowupsBar: document.getElementById('chat-followups-bar'),
  followupsChipsList: document.getElementById('followups-chips-list'),
  starterPromptChips: document.getElementById('starter-prompt-chips'),

  // Upload Modal
  modalUpload: document.getElementById('modal-upload'),
  btnCloseUpload: document.getElementById('btn-close-upload'),
  csvDropZone: document.getElementById('csv-drop-zone'),
  csvFileInput: document.getElementById('csv-file-input'),
  uploadStatusMsg: document.getElementById('upload-status-msg')
};

// -----------------------------------------------------------------------------
// Theme Management (Clean SVG Icons, Zero Emojis)
// -----------------------------------------------------------------------------
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('swiftkart_theme', theme);
  } catch (e) { }

  const slot = elements.themeSvgSlot || document.getElementById('theme-svg-slot');
  const lbl = elements.themeTextLbl || document.getElementById('theme-text-lbl');

  if (slot) {
    slot.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
  }
  if (lbl) {
    lbl.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }
  const landingLbl = elements.landingThemeLbl || document.getElementById('landing-theme-lbl');
  if (landingLbl) {
    landingLbl.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  }

  // Re-render dashboard charts with updated theme palette if data exists
  if (state.lastChartsData) {
    renderDashboardCharts(state.lastChartsData);
  }
}

function toggleTheme() {
  const newTheme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(newTheme);
}

// -----------------------------------------------------------------------------
// Mobile Drawer & Navigation Helpers
// -----------------------------------------------------------------------------
function toggleMobileDrawer(open) {
  const sidebar = document.querySelector('.app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (!sidebar) return;
  const shouldOpen = open !== undefined ? open : !sidebar.classList.contains('open');
  sidebar.classList.toggle('open', shouldOpen);
  if (backdrop) backdrop.classList.toggle('open', shouldOpen);
  document.body.classList.toggle('drawer-open', shouldOpen);
}

// -----------------------------------------------------------------------------
// Tab Switching
// -----------------------------------------------------------------------------
function switchTab(tab) {
  state.currentTab = tab;
  const tabDash = elements.tabDashboardBtn || document.getElementById('tab-dashboard-btn');
  const tabChat = elements.tabChatBtn || document.getElementById('tab-chat-btn');
  const viewDash = elements.viewDashboard || document.getElementById('view-dashboard');
  const viewChat = elements.viewChat || document.getElementById('view-chat');

  // Synchronize Mobile Segmented Tab Bar
  document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
    const isTarget = btn.getAttribute('data-tab') === tab;
    btn.classList.toggle('active', isTarget);
    btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
  });

  // Close mobile drawer if open
  toggleMobileDrawer(false);

  // Smooth scroll to top of viewport
  window.scrollTo({ top: 0, behavior: 'smooth' });
  const viewport = elements.mainViewport || document.querySelector('.app-main-viewport');
  if (viewport) viewport.scrollTo({ top: 0, behavior: 'smooth' });

  if (tab === 'dashboard') {
    if (tabDash) { tabDash.classList.add('active'); tabDash.setAttribute('aria-selected', 'true'); }
    if (tabChat) { tabChat.classList.remove('active'); tabChat.setAttribute('aria-selected', 'false'); }

    if (viewDash) viewDash.style.display = 'flex';
    if (viewChat) viewChat.style.display = 'none';

    // Trigger window resize for Plotly responsiveness
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
      const chartIds = [
        'chart-orders-trend',
        'chart-revenue-city',
        'chart-delivery-sat',
        'chart-persona-dist',
        'chart-churn-persona',
        'chart-category-rev'
      ];
      chartIds.forEach(id => {
        const container = document.getElementById(id);
        if (container && container.data && typeof Plotly !== 'undefined') {
          Plotly.Plots.resize(container);
        }
      });
    }, 100);
  } else {
    if (tabChat) { tabChat.classList.add('active'); tabChat.setAttribute('aria-selected', 'true'); }
    if (tabDash) { tabDash.classList.remove('active'); tabDash.setAttribute('aria-selected', 'false'); }

    if (viewDash) viewDash.style.display = 'none';
    if (viewChat) viewChat.style.display = 'flex';

    const textarea = elements.chatTextarea || document.getElementById('chat-textarea');
    if (textarea) textarea.focus();
    scrollChatToBottom();
  }
}

// -----------------------------------------------------------------------------
// Filter Initialization & Synchronization
// -----------------------------------------------------------------------------
async function initFilters() {
  try {
    const res = await fetch('/api/filters');
    if (!res.ok) throw new Error('Failed to load filter options');
    const data = await res.json();

    // Pulse Stats in Sidebar
    if (data.pulse) {
      elements.statGrossVol.textContent = data.pulse.gross_volume || '₹52.4Cr';
      elements.statOrdersCount.textContent = data.pulse.total_orders || '100K';
      elements.statCsat.textContent = data.pulse.csat || '4.6 / 5.0';
    }

    // Cities
    elements.filterCity.innerHTML = '';
    (data.cities || ['All']).forEach(city => {
      const opt = document.createElement('option');
      opt.value = city;
      opt.textContent = city === 'All' ? 'All Cities' : city;
      elements.filterCity.appendChild(opt);
    });

    // Personas
    elements.filterPersona.innerHTML = '';
    (data.personas || ['All']).forEach(persona => {
      const opt = document.createElement('option');
      opt.value = persona;
      opt.textContent = persona === 'All' ? 'All Personas' : persona;
      elements.filterPersona.appendChild(opt);
    });

    // Months
    elements.filterMonth.innerHTML = '';
    (data.months || ['All Months']).forEach(m => {
      const opt = document.createElement('option');
      opt.value = m;
      opt.textContent = m;
      elements.filterMonth.appendChild(opt);
    });

    // Quarters
    elements.filterQuarter.innerHTML = '';
    (data.quarters || ['All Quarters']).forEach(q => {
      const opt = document.createElement('option');
      opt.value = q;
      opt.textContent = q;
      elements.filterQuarter.appendChild(opt);
    });

    updateActiveFilterChips();
  } catch (err) {
    console.error('Filter options error:', err);
  }
}

function updateActiveFilterChips() {
  elements.activeFilterChips.innerHTML = '';

  const addChip = (text) => {
    const span = document.createElement('span');
    span.className = 'filter-chip';
    span.textContent = text;
    elements.activeFilterChips.appendChild(span);
  };

  if (state.filters.city !== 'All') addChip(`City: ${state.filters.city}`);
  if (state.filters.persona !== 'All') addChip(`Persona: ${state.filters.persona}`);
  if (state.filters.time_filter_type === 'Month' && state.filters.selected_month !== 'All Months') {
    addChip(`Month: ${state.filters.selected_month}`);
  } else if (state.filters.time_filter_type === 'Quarter' && state.filters.selected_quarter !== 'All Quarters') {
    addChip(`Quarter: ${state.filters.selected_quarter}`);
  }
}

function syncPresetPills() {
  document.querySelectorAll('.preset-pill-btn').forEach(btn => {
    const fType = btn.getAttribute('data-filter');
    const fVal = btn.getAttribute('data-val');
    const isActive =
      (state.filters.time_filter_type === 'Total' && fType === 'total') ||
      (state.filters.time_filter_type === 'Quarter' && fType === 'quarter' && state.filters.selected_quarter === fVal) ||
      (state.filters.time_filter_type === 'Month' && fType === 'month' && state.filters.selected_month === fVal);
    btn.classList.toggle('active', Boolean(isActive));
  });
}

function resetFilters() {
  state.filters.city = 'All';
  state.filters.persona = 'All';
  state.filters.time_filter_type = 'Total';
  state.filters.selected_month = 'All Months';
  state.filters.selected_quarter = 'All Quarters';

  elements.filterCity.value = 'All';
  elements.filterPersona.value = 'All';
  elements.filterTimeType.value = 'Total';
  elements.filterMonth.value = 'All Months';
  elements.filterQuarter.value = 'All Quarters';

  elements.monthContainer.style.display = 'none';
  elements.quarterContainer.style.display = 'none';

  syncPresetPills();
  updateActiveFilterChips();
  fetchAnalytics();
}

// -----------------------------------------------------------------------------
// -----------------------------------------------------------------------------
// In-Memory Client Cache (0ms Instant Filter Switching)
// -----------------------------------------------------------------------------
const analyticsCache = new Map();

function renderAnalyticsData(data) {
  if (!data) return;

  // 1. Update KPIs
  try {
    if (data.kpis) {
      state.lastKpiData = data.kpis;
      if (elements.kpiRevenue && data.kpis.total_revenue) {
        elements.kpiRevenue.textContent = data.kpis.total_revenue.formatted;
        elements.kpiRevenueSub.textContent = data.kpis.total_revenue.sub;
      }
      if (elements.kpiOrders && data.kpis.total_orders) {
        elements.kpiOrders.textContent = data.kpis.total_orders.formatted;
        elements.kpiOrdersSub.textContent = data.kpis.total_orders.sub;
      }
      if (elements.kpiCustomers && data.kpis.active_customers) {
        elements.kpiCustomers.textContent = data.kpis.active_customers.formatted;
        elements.kpiCustomersSub.textContent = data.kpis.active_customers.sub;
      }
      if (elements.kpiAov && data.kpis.avg_order_value) {
        elements.kpiAov.textContent = data.kpis.avg_order_value.formatted;
        elements.kpiAovSub.textContent = data.kpis.avg_order_value.sub;
      }
      if (elements.kpiRepeat && data.kpis.repeat_purchase_rate) {
        elements.kpiRepeat.textContent = data.kpis.repeat_purchase_rate.formatted;
        elements.kpiRepeatSub.textContent = data.kpis.repeat_purchase_rate.sub;
      }
      if (elements.kpiChurn && data.kpis.churn_risk_avg) {
        elements.kpiChurn.textContent = data.kpis.churn_risk_avg.formatted;
        elements.kpiChurnSub.textContent = data.kpis.churn_risk_avg.sub;
      }
    }
  } catch (kpiErr) {
    console.error('KPI update error:', kpiErr);
  }

  // 2. Update Briefing
  try {
    if (data.briefing) {
      const roleLabel = elements.briefingRoleLabel || document.getElementById('briefing-role-label');
      const att = elements.briefingAttention || document.getElementById('briefing-attention');
      const wtc = elements.briefingWatch || document.getElementById('briefing-watch');
      const pos = elements.briefingPositive || document.getElementById('briefing-positive');
      const pri = elements.briefingPriority || document.getElementById('briefing-priority');

      if (roleLabel) roleLabel.textContent = `Executive Briefing • ${state.role}`;
      if (att) att.textContent = data.briefing.needs_attention || 'Operating within normal thresholds.';
      if (wtc) wtc.textContent = data.briefing.watch || 'Continue tracking regional order volume.';
      if (pos) pos.textContent = data.briefing.positive || 'Gross volume and CSAT metrics remain healthy.';
      if (pri) pri.textContent = data.briefing.priority || 'Execute seasonal marketing and customer retention plans.';
    }
  } catch (briefErr) {
    console.error('Briefing update error:', briefErr);
  }

  // 3. Render Dashboard Charts
  try {
    if (data.charts) {
      state.lastChartsData = data.charts;
      renderDashboardCharts(data.charts);
    }
  } catch (chartErr) {
    console.error('Chart update error:', chartErr);
  }
}

let analyticsAbortController = null;

async function fetchAnalytics() {
  const payload = {
    role: state.role,
    city: state.filters.city,
    persona: state.filters.persona,
    time_filter_type: state.filters.time_filter_type,
    selected_month: state.filters.selected_month,
    selected_quarter: state.filters.selected_quarter
  };

  const cacheKey = JSON.stringify(payload);
  if (analyticsCache.has(cacheKey)) {
    if (analyticsAbortController) {
      analyticsAbortController.abort();
      analyticsAbortController = null;
    }
    state.isLoadingAnalytics = false;
    renderAnalyticsData(analyticsCache.get(cacheKey));
    return;
  }

  // Abort any stale in-flight request so rapid filter changes always reflect the latest selection
  if (analyticsAbortController) {
    analyticsAbortController.abort();
  }
  const controller = new AbortController();
  analyticsAbortController = controller;
  state.isLoadingAnalytics = true;

  const ledgerEl = document.querySelector('.editorial-data-ledger');
  if (ledgerEl) ledgerEl.style.opacity = '0.65';

  try {
    const res = await fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!res.ok) throw new Error('Analytics API error');
    const data = await res.json();
    if (analyticsAbortController !== controller) return;
    analyticsCache.set(cacheKey, data);
    renderAnalyticsData(data);
  } catch (err) {
    if (err.name === 'AbortError') return;
    console.error('Failed to load analytics:', err);
  } finally {
    if (analyticsAbortController === controller) {
      analyticsAbortController = null;
      state.isLoadingAnalytics = false;
      if (ledgerEl) ledgerEl.style.opacity = '1';
    }
  }
}

// -----------------------------------------------------------------------------
// Plotly Chart Renderers for Dashboard (Editorial Intelligence Design System)
// -----------------------------------------------------------------------------
function getPlotlyLayoutDefaults() {
  const isDark = state.theme === 'dark';
  return {
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    font: {
      family: 'Inter, sans-serif',
      color: isDark ? '#A4AAA4' : '#777B76',
      size: 11
    },
    margin: { t: 20, r: 18, l: 48, b: 34 },
    xaxis: {
      gridcolor: isDark ? 'rgba(52, 59, 54, 0.65)' : 'rgba(228, 226, 218, 0.85)',
      zerolinecolor: isDark ? '#343B36' : '#E4E2DA',
      tickfont: { size: 10, color: isDark ? '#A4AAA4' : '#777B76', family: 'Inter, sans-serif' }
    },
    yaxis: {
      gridcolor: isDark ? 'rgba(52, 59, 54, 0.65)' : 'rgba(228, 226, 218, 0.85)',
      zerolinecolor: isDark ? '#343B36' : '#E4E2DA',
      tickfont: { size: 10, color: isDark ? '#A4AAA4' : '#777B76', family: 'Inter, sans-serif' }
    },
    legend: {
      orientation: 'h',
      y: 1.14,
      x: 0,
      font: { size: 10, color: isDark ? '#F3F0E9' : '#202321', family: 'Inter, sans-serif' }
    }
  };
}

let plotlyLoadPromise = null;

function ensurePlotlyLoaded() {
  if (typeof Plotly !== 'undefined') return Promise.resolve();
  if (plotlyLoadPromise) return plotlyLoadPromise;

  plotlyLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.plot.ly/plotly-2.35.2.min.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = (err) => {
      plotlyLoadPromise = null;
      reject(err);
    };
    document.head.appendChild(script);
  });
  return plotlyLoadPromise;
}

function renderDashboardCharts(charts) {
  if (!charts) return;
  const appShell = elements.appShell || document.getElementById('app-shell');
  if (appShell && appShell.style.display === 'none') {
    return;
  }
  if (typeof Plotly === 'undefined') {
    ensurePlotlyLoaded().then(() => renderDashboardCharts(charts)).catch(() => {});
    return;
  }
  const defaults = getPlotlyLayoutDefaults();
  const isDark = state.theme === 'dark';
  const isMobile = window.innerWidth <= 600;
  const config = { responsive: true, displayModeBar: false };

  const primaryAccent = isDark ? '#E9955B' : '#D97736';
  const infoAccent = isDark ? '#60A5FA' : '#2563EB';
  const successAccent = isDark ? '#34D399' : '#16A34A';
  const warningAccent = isDark ? '#FBBF24' : '#D97706';
  const dangerAccent = isDark ? '#F87171' : '#DC2626';
  const tealAccent = isDark ? '#2DD4BF' : '#0D9488';

  const editorialPalette = isDark
    ? ['#E9955B', '#60A5FA', '#34D399', '#FBBF24', '#2DD4BF', '#F87171', '#FB923C', '#38BDF8', '#4ADE80', '#94A3B8']
    : ['#D97736', '#2563EB', '#16A34A', '#D97706', '#0D9488', '#DC2626', '#EA580C', '#0284C7', '#059669', '#475569'];

  const formatShortInr = (v) => {
    if (v >= 1_000_000) return `₹${(v / 1_000_000).toFixed(2)}M`;
    if (v >= 1_000) return `₹${(v / 1_000).toFixed(0)}K`;
    return `₹${Math.round(v)}`;
  };

  // Chart 1: Orders Trend (Monthly / Daily timeline)
  if (charts.orders_trend && charts.orders_trend.records && charts.orders_trend.records.length > 0) {
    const records = charts.orders_trend.records;
    const xDates = records.map(r => r.dt);
    const yRevenue = records.map(r => r.revenue);
    const yOrders = records.map(r => r.orders);

    let peakIdx = 0;
    yRevenue.forEach((v, i) => { if (v > yRevenue[peakIdx]) peakIdx = i; });

    const trace1 = {
      x: xDates,
      y: yRevenue,
      name: 'Gross Turnover (INR)',
      type: 'scatter',
      mode: 'lines+markers',
      fill: 'tozeroy',
      line: { color: primaryAccent, width: 3, shape: 'spline' },
      marker: {
        size: yRevenue.map((_, i) => i === peakIdx ? 9 : 5.5),
        color: yRevenue.map((_, i) => i === peakIdx ? dangerAccent : primaryAccent),
        line: { width: 1.5, color: isDark ? '#18191C' : '#FFFFFF' }
      },
      fillcolor: isDark ? 'rgba(233, 149, 91, 0.16)' : 'rgba(217, 119, 54, 0.12)',
      hovertemplate: '<b>%{x}</b><br>Gross Revenue: ₹%{y:,.0f}<extra></extra>'
    };

    const trace2 = {
      x: xDates,
      y: yOrders,
      name: 'Order Volume',
      type: 'bar',
      yaxis: 'y2',
      marker: {
        color: isDark ? 'rgba(96, 165, 250, 0.38)' : 'rgba(37, 99, 235, 0.24)',
        line: { color: infoAccent, width: 1.2 }
      },
      hovertemplate: '<b>%{x}</b><br>Orders Fulfilled: %{y:,}<extra></extra>'
    };

    const layout = {
      ...defaults,
      margin: { ...defaults.margin, t: 38, r: isMobile ? 46 : 68, l: isMobile ? 46 : 58, b: 38 },
      xaxis: {
        ...defaults.xaxis,
        type: 'category'
      },
      yaxis: {
        ...defaults.yaxis,
        title: { text: 'Gross Revenue (INR)', standoff: 8 },
        tickprefix: '₹',
        separatethousands: true
      },
      yaxis2: {
        title: { text: 'Order Volume', standoff: 10 },
        overlaying: 'y',
        side: 'right',
        automargin: true,
        gridcolor: 'transparent',
        tickfont: { size: 10, color: infoAccent, family: 'Inter, sans-serif' }
      },
      annotations: [
        {
          x: xDates[peakIdx],
          y: yRevenue[peakIdx],
          text: `Peak: ${formatShortInr(yRevenue[peakIdx])}`,
          showarrow: true,
          arrowhead: 2,
          arrowsize: 0.8,
          arrowcolor: primaryAccent,
          ax: 0,
          ay: -24,
          font: { size: 10.5, weight: 700, color: primaryAccent, family: 'Inter, sans-serif' },
          bgcolor: isDark ? '#212327' : '#FFFFFF',
          bordercolor: primaryAccent,
          borderwidth: 1,
          borderpad: 3
        }
      ]
    };

    Plotly.react('chart-orders-trend', [trace1, trace2], layout, config);
  }

  // Chart 2: Revenue by Metro City
  if (charts.revenue_by_city && charts.revenue_by_city.records && charts.revenue_by_city.records.length > 0) {
    const records = charts.revenue_by_city.records;
    const cities = records.map(r => r.city);
    const revenues = records.map(r => r.revenue);
    const customData = records.map(r => [
      r.orders || 0,
      Math.round(r.aov || (r.revenue / Math.max(1, r.orders || 1)))
    ]);

    const minRev = Math.min(...revenues);
    const maxRev = Math.max(...revenues);
    const useFocusedRange = revenues.length > 1 && minRev > 0 && (maxRev / minRev) < 1.35;

    const cityColors = cities.map((_, i) => {
      if (i === 0) return primaryAccent;
      if (i <= 2) return warningAccent;
      if (i <= 5) return tealAccent;
      return infoAccent;
    });

    const trace = {
      x: cities,
      y: revenues,
      customdata: customData,
      type: 'bar',
      text: isMobile ? undefined : revenues.map(formatShortInr),
      textposition: isMobile ? 'none' : 'outside',
      textfont: { size: 9.5, weight: 700, color: isDark ? '#F4F4F5' : '#18181B', family: 'Inter, sans-serif' },
      cliponaxis: false,
      marker: {
        color: cityColors,
        line: { width: 1, color: isDark ? '#343B36' : '#E4E2DA' }
      },
      hovertemplate: '<b>%{x}</b><br>Revenue: ₹%{y:,.0f}<br>Orders: %{customdata[0]:,}<br>AOV: ₹%{customdata[1]:,}<extra></extra>'
    };

    const layout = {
      ...defaults,
      margin: { ...defaults.margin, t: 28, b: 54, l: 58, r: 16 },
      xaxis: {
        ...defaults.xaxis,
        type: 'category',
        tickangle: -20
      },
      yaxis: {
        ...defaults.yaxis,
        title: { text: 'Gross Revenue (INR)', standoff: 8 },
        tickprefix: '₹',
        separatethousands: true,
        ...(useFocusedRange ? { range: [minRev * 0.88, maxRev * 1.05] } : {})
      }
    };

    Plotly.react('chart-revenue-city', [trace], layout, config);
  }

  // Chart 3: CSAT Score vs Delivery Window
  if (charts.delivery_vs_sat && charts.delivery_vs_sat.records && charts.delivery_vs_sat.records.length > 0) {
    const records = charts.delivery_vs_sat.records;
    const windows = records.map(r => r.delivery_window || (r.delivery_bucket !== undefined ? `${r.delivery_bucket}m` : 'Standard'));
    const satScores = records.map(r => typeof r.avg_sat === 'number' ? Number(r.avg_sat.toFixed(2)) : parseFloat(r.avg_sat || 4));
    const orderCounts = records.map(r => r.orders || 0);
    const pointColors = satScores.map(s => s >= 4.0 ? successAccent : s >= 3.8 ? warningAccent : dangerAccent);

    const traceCsat = {
      x: windows,
      y: satScores,
      customdata: orderCounts,
      name: 'CSAT Rating',
      type: 'scatter',
      mode: 'lines+markers+text',
      text: satScores.map(s => s.toFixed(2)),
      textposition: 'bottom center',
      textfont: {
        color: isDark ? '#F3F0E9' : '#202321',
        size: 10.5,
        weight: 700,
        family: 'Inter, sans-serif'
      },
      line: { color: warningAccent, width: 3, shape: 'spline' },
      marker: { size: 9, color: pointColors, line: { width: 1.5, color: isDark ? '#202522' : '#FFFFFF' } },
      hovertemplate: '<b>%{x}</b><br>CSAT Score: <b>%{y:.2f} / 5.0</b><br>Order Volume: %{customdata:,}<extra></extra>'
    };

    const traceBenchmark = {
      x: windows,
      y: windows.map(() => 4.0),
      name: 'SLA Target (4.0)',
      type: 'scatter',
      mode: 'lines',
      line: { dash: 'dash', color: successAccent, width: 2 },
      hoverinfo: 'name'
    };

    const avgSatAll = satScores.reduce((a, b) => a + b, 0) / Math.max(1, satScores.length);
    const layout = {
      ...defaults,
      margin: { ...defaults.margin, t: 34, b: 46, l: 54, r: 18 },
      xaxis: {
        ...defaults.xaxis,
        type: 'category',
        title: 'Delivery Window'
      },
      yaxis: {
        ...defaults.yaxis,
        title: 'CSAT (1 - 5 Scale)',
        range: [3.2, 4.4],
        dtick: 0.2
      },
      shapes: [
        {
          type: 'rect',
          xref: 'paper',
          yref: 'y',
          x0: 0,
          x1: 1,
          y0: 4.0,
          y1: 4.4,
          fillcolor: isDark ? 'rgba(52, 211, 153, 0.08)' : 'rgba(22, 163, 74, 0.07)',
          line: { width: 0 },
          layer: 'below'
        }
      ],
      annotations: [
        {
          xref: 'paper',
          yref: 'y',
          x: 0.99,
          y: 4.06,
          xanchor: 'right',
          showarrow: false,
          text: avgSatAll < 4.0 ? 'Healthy SLA Zone (≥ 4.0) • Current CSAT Below Target' : 'Healthy SLA Zone (≥ 4.0)',
          font: { size: 9.5, weight: 700, color: avgSatAll < 4.0 ? dangerAccent : successAccent }
        }
      ]
    };

    Plotly.react('chart-delivery-sat', [traceCsat, traceBenchmark], layout, config);
  }

  // Chart 4: Customer Persona Composition
  if (charts.persona_dist && charts.persona_dist.records && charts.persona_dist.records.length > 0) {
    const records = charts.persona_dist.records;
    const labels = records.map(r => r.persona);
    const values = records.map(r => r.count);
    const totalCount = values.reduce((a, b) => a + b, 0);

    const trace = {
      labels: labels,
      values: values,
      type: 'pie',
      hole: 0.62,
      marker: {
        colors: editorialPalette.slice(0, labels.length),
        line: { width: 2, color: isDark ? '#18191C' : '#FFFFFF' }
      },
      textinfo: 'percent',
      textposition: 'outside',
      textfont: { size: 10.5, weight: 700, color: isDark ? '#F4F4F5' : '#18181B' },
      automargin: true,
      hovertemplate: '<b>%{label}</b><br>Active Customers: %{value:,}<br>Cohort Share: %{percent}<extra></extra>'
    };

    const layout = {
      ...defaults,
      margin: { t: 22, b: 56, l: 20, r: 20 },
      showlegend: true,
      legend: {
        orientation: 'h',
        y: -0.14,
        x: 0.5,
        xanchor: 'center',
        font: { size: 10.5, color: isDark ? '#A4AAA4' : '#52525B' }
      },
      annotations: [
        {
          font: { size: 14, family: 'Manrope, sans-serif', color: isDark ? '#F3F0E9' : '#202321', weight: 800 },
          showarrow: false,
          text: `<b>${totalCount.toLocaleString()}</b><br><span style="font-size:9px; color:${isDark ? '#A4AAA4' : '#777B76'}; font-weight:600; letter-spacing:0.05em;">CUSTOMERS</span>`,
          x: 0.5,
          y: 0.5
        }
      ]
    };

    Plotly.react('chart-persona-dist', [trace], layout, config);
  }

  // Chart 5: Predicted Attrition Risk by Segment
  if (charts.churn_by_persona && charts.churn_by_persona.records && charts.churn_by_persona.records.length > 0) {
    const records = charts.churn_by_persona.records;
    const personas = records.map(r => r.persona);
    const churnScores = records.map(r => typeof r.avg_churn === 'number' ? r.avg_churn : parseFloat(r.avg_churn || 0));
    const colors = churnScores.map(c => c >= 55 ? dangerAccent : c >= 40 ? warningAccent : successAccent);

    const trace = {
      y: personas,
      x: churnScores,
      type: 'bar',
      orientation: 'h',
      text: churnScores.map(c => `${c}%`),
      textposition: 'outside',
      textfont: { size: 10.5, weight: 700, color: isDark ? '#F4F4F5' : '#18181B' },
      cliponaxis: false,
      marker: {
        color: colors,
        line: { width: 1, color: isDark ? '#343B36' : '#E4E2DA' }
      },
      hovertemplate: '<b>%{y}</b><br>Predicted Churn Risk: <b>%{x}%</b><extra></extra>'
    };

    const layout = {
      ...defaults,
      margin: { ...defaults.margin, t: 28, b: 42, l: isMobile ? 105 : 132, r: isMobile ? 28 : 32 },
      xaxis: {
        ...defaults.xaxis,
        type: 'linear',
        range: [0, 80],
        title: 'Predicted Churn Risk (%)',
        ticksuffix: '%'
      },
      yaxis: {
        ...defaults.yaxis,
        type: 'category',
        automargin: true,
        tickfont: { size: 11, color: isDark ? '#F3F0E9' : '#202321', family: 'Inter, sans-serif' }
      },
      shapes: [
        {
          type: 'line',
          xref: 'x',
          yref: 'paper',
          x0: 50,
          x1: 50,
          y0: 0,
          y1: 1,
          line: { color: dangerAccent, width: 1.5, dash: 'dash' }
        }
      ],
      annotations: [
        {
          xref: 'x',
          yref: 'paper',
          x: 50.5,
          y: 1.06,
          xanchor: 'left',
          showarrow: false,
          text: '50% High-Risk Threshold',
          font: { size: 9.5, weight: 700, color: dangerAccent }
        }
      ]
    };

    Plotly.react('chart-churn-persona', [trace], layout, config);
  }

  // Chart 6: Top Merchandise Categories by Turnover
  if (charts.cat_revenue && charts.cat_revenue.records && charts.cat_revenue.records.length > 0) {
    const records = charts.cat_revenue.records;
    const categories = records.map(r => r.category || 'General');
    const revenues = records.map(r => r.revenue || 0);

    const trace = {
      x: categories,
      y: revenues,
      type: 'bar',
      text: isMobile ? undefined : revenues.map(formatShortInr),
      textposition: isMobile ? 'none' : 'outside',
      textfont: { size: 10, weight: 700, color: isDark ? '#F4F4F5' : '#18181B', family: 'Inter, sans-serif' },
      cliponaxis: false,
      marker: {
        color: editorialPalette.slice(0, categories.length),
        line: { width: 1, color: isDark ? '#343B36' : '#E4E2DA' }
      },
      hovertemplate: '<b>%{x}</b><br>Gross Revenue: ₹%{y:,.0f}<extra></extra>'
    };

    const layout = {
      ...defaults,
      margin: { ...defaults.margin, t: 28, b: 56, l: 72, r: 16 },
      xaxis: {
        ...defaults.xaxis,
        type: 'category',
        tickangle: -20,
        automargin: true
      },
      yaxis: {
        ...defaults.yaxis,
        title: { text: 'Gross Turnover (INR)', standoff: 10 },
        tickprefix: '₹',
        separatethousands: true,
        automargin: true
      }
    };

    Plotly.react('chart-category-rev', [trace], layout, config);
  }
}

// -----------------------------------------------------------------------------
// Conversational AI Chat Flow (Zero Emojis, Clean SVG Icons)
// -----------------------------------------------------------------------------
function scrollChatToBottom() {
  setTimeout(() => {
    elements.chatMessagesFlow.scrollTop = elements.chatMessagesFlow.scrollHeight;
  }, 50);
}

function appendUserMessage(text) {
  const msgEl = document.createElement('div');
  msgEl.className = 'chat-message user';
  msgEl.innerHTML = `
    <div class="msg-avatar">${ICONS.user}</div>
    <div class="msg-body">
      <div class="msg-author">
        <span>You</span>
        <span class="msg-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <div class="msg-content">
        <p>${escapeHtml(text)}</p>
      </div>
    </div>
  `;
  elements.chatMessagesFlow.appendChild(msgEl);
  scrollChatToBottom();
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function appendAssistantMessage(data) {
  const msgEl = document.createElement('div');
  msgEl.className = 'chat-message assistant';

  let bodyHtml = '';

  // 1. Text or Markdown Content
  if (data.content) {
    const formatted = formatAssistantMarkdown(data.content);
    const renderedMarkdown = typeof marked !== 'undefined' ? marked.parse(formatted) : `<p>${escapeHtml(formatted)}</p>`;
    bodyHtml += `<div class="msg-content markdown-body">${renderedMarkdown}</div>`;
  }

  // 2. Table Data
  if (data.type === 'table' && data.data && data.data.length > 0) {
    const cols = data.columns || Object.keys(data.data[0]);
    const tableId = `table-${Date.now()}`;

    let tableHeaders = cols.map(c => `<th>${escapeHtml(String(c))}</th>`).join('');
    let tableRows = data.data.slice(0, 15).map(row => {
      const cells = cols.map(c => `<td>${escapeHtml(String(row[c] !== null && row[c] !== undefined ? row[c] : ''))}</td>`).join('');
      return `<tr>${cells}</tr>`;
    }).join('');

    bodyHtml += `
      <div class="chat-table-wrapper">
        <div class="chat-table-actions">
          <span class="chat-table-title">Query Results (${data.total_rows || data.data.length} records)</span>
          <button class="btn-csv-download" data-table-id="${tableId}">
            ${ICONS.download}
            <span>Download CSV</span>
          </button>
        </div>
        <div style="overflow-x: auto; max-height: 350px;">
          <table class="chat-data-table" id="${tableId}">
            <thead><tr>${tableHeaders}</tr></thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      </div>
    `;

    // Store table data for CSV export
    window[`csv_${tableId}`] = data.data;
  }

  // 3. Interactive Plotly Chart
  let chartContainerId = null;
  if (data.type === 'chart' && data.figure) {
    chartContainerId = `chart-ai-${Date.now()}`;
    bodyHtml += `
      <div class="chat-chart-box" id="${chartContainerId}"></div>
    `;
  }

  // 4. DuckDB SQL Accordion (Clean code icon, no emojis)
  if (data.sql) {
    bodyHtml += `
      <details class="sql-query-accordion">
        <summary class="sql-query-toggle">
          ${ICONS.code}
          <span>View Executed SQL Query</span>
        </summary>
        <div class="sql-query-content"><code>${escapeHtml(data.sql)}</code></div>
      </details>
    `;
  }

  msgEl.innerHTML = `
    <div class="msg-avatar">${ICONS.bot}</div>
    <div class="msg-body">
      <div class="msg-author">
        <span>SwiftKart AI Analyst</span>
        <span class="msg-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      ${bodyHtml}
    </div>
  `;

  elements.chatMessagesFlow.appendChild(msgEl);

  // If there's an interactive chart, render it with Plotly
  if (chartContainerId && data.figure) {
    const layout = {
      ...data.figure.layout,
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      font: { color: state.theme === 'dark' ? '#94A3B8' : '#475569' }
    };
    ensurePlotlyLoaded().then(() => {
      Plotly.newPlot(chartContainerId, data.figure.data, layout, { responsive: true, displayModeBar: false });
    }).catch(() => {});
  }

  // Render Follow-up Chips
  if (data.follow_ups && data.follow_ups.length > 0) {
    renderFollowUpChips(data.follow_ups);
  } else {
    elements.chatFollowupsBar.style.display = 'none';
  }

  scrollChatToBottom();
}

function renderFollowUpChips(chips) {
  elements.followupsChipsList.innerHTML = '';
  chips.slice(0, 3).forEach(text => {
    const btn = document.createElement('button');
    btn.className = 'followup-pill-btn';
    btn.textContent = text;
    btn.addEventListener('click', () => {
      sendChatMessage(text);
    });
    elements.followupsChipsList.appendChild(btn);
  });
  elements.chatFollowupsBar.style.display = 'flex';
}

async function sendChatMessage(query) {
  if (!query || state.isSendingChat) return;

  state.isSendingChat = true;
  elements.chatTextarea.value = '';
  elements.chatFollowupsBar.style.display = 'none';

  // 1. Add user message
  appendUserMessage(query);
  state.chatHistory.push({ role: 'user', content: query, type: 'text' });

  // 2. Show thinking indicator with dynamic progress
  elements.chatThinkingIndicator.style.display = 'flex';
  elements.thinkingStatusText.textContent = 'Querying DuckDB datalake...';
  scrollChatToBottom();

  const payload = {
    message: query,
    history: state.chatHistory.slice(-4),
    role: state.role
  };

  try {
    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`HTTP error ${res.status}`);

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let msgEl = null;
    let contentEl = null;
    let executedSql = null;
    let accumulatedText = '';
    let isStreamActive = false;

    let renderRafId = null;

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop(); // retain incomplete remainder

      for (const rawEvent of events) {
        if (!rawEvent.startsWith('data: ')) continue;
        const jsonStr = rawEvent.slice(6).trim();
        if (!jsonStr) continue;

        let evt;
        try {
          evt = JSON.parse(jsonStr);
        } catch {
          continue;
        }

        // Error event
        if (evt.type === 'error') {
          elements.chatThinkingIndicator.style.display = 'none';
          appendAssistantMessage({
            type: 'text',
            content: evt.content || 'AI Assistant Engine is currently offline. Please configure your GROQ_API_KEY.',
            follow_ups: evt.follow_ups || [
              'Which city generated the highest gross revenue?',
              'Which customer persona has the highest churn risk?'
            ]
          });
          state.chatHistory.push({ role: 'assistant', content: evt.content, type: 'text' });
          return;
        }

        // Table or Chart output
        if (evt.type === 'table' || evt.type === 'chart' || evt.type === 'done_single') {
          elements.chatThinkingIndicator.style.display = 'none';
          appendAssistantMessage(evt);
          if (evt.content) {
            state.chatHistory.push({ role: 'assistant', content: evt.content, type: 'text' });
          }
          return;
        }

        // Start event with SQL
        if (evt.type === 'start') {
          executedSql = evt.sql;
          elements.thinkingStatusText.textContent = 'Synthesizing executive brief...';
          continue;
        }

        // Streaming text delta with 60fps RAF throttling
        if (evt.type === 'chunk') {
          if (!isStreamActive) {
            isStreamActive = true;
            elements.chatThinkingIndicator.style.display = 'none';

            msgEl = document.createElement('div');
            msgEl.className = 'chat-message assistant';
            msgEl.innerHTML = `
              <div class="msg-avatar">${ICONS.bot}</div>
              <div class="msg-body">
                <div class="msg-author">
                  <span>SwiftKart AI Analyst</span>
                  <span class="msg-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div class="msg-content markdown-body"></div>
              </div>
            `;
            contentEl = msgEl.querySelector('.msg-content');
            elements.chatMessagesFlow.appendChild(msgEl);
          }

          accumulatedText += evt.delta;
          if (contentEl && !renderRafId) {
            renderRafId = requestAnimationFrame(() => {
              renderRafId = null;
              if (contentEl) {
                const formatted = formatAssistantMarkdown(accumulatedText);
                contentEl.innerHTML = typeof marked !== 'undefined' ? marked.parse(formatted) : `<p>${escapeHtml(formatted)}</p>`;
              }
              scrollChatToBottom();
            });
          }
        }

        // Stream complete
        if (evt.type === 'done') {
          if (renderRafId) {
            cancelAnimationFrame(renderRafId);
            renderRafId = null;
          }
          elements.chatThinkingIndicator.style.display = 'none';
          if (contentEl && accumulatedText) {
            const formatted = formatAssistantMarkdown(accumulatedText);
            contentEl.innerHTML = typeof marked !== 'undefined' ? marked.parse(formatted) : `<p>${escapeHtml(formatted)}</p>`;
          }
          if (executedSql && msgEl) {
            const bodyDiv = msgEl.querySelector('.msg-body');
            const sqlDiv = document.createElement('details');
            sqlDiv.className = 'sql-query-accordion';
            sqlDiv.innerHTML = `
              <summary class="sql-query-toggle">
                ${ICONS.code}
                <span>View Executed SQL Query</span>
              </summary>
              <div class="sql-query-content"><code>${escapeHtml(executedSql)}</code></div>
            `;
            bodyDiv.appendChild(sqlDiv);
          }

          if (accumulatedText) {
            state.chatHistory.push({ role: 'assistant', content: formatAssistantMarkdown(accumulatedText), type: 'text' });
          }

          if (evt.follow_ups && evt.follow_ups.length > 0) {
            renderFollowUpChips(evt.follow_ups);
          }
          scrollChatToBottom();
        }
      }
    } // End of while (true)

    if (!isStreamActive && !msgEl) {
      if (elements.chatThinkingIndicator) elements.chatThinkingIndicator.style.display = 'none';
      appendAssistantMessage({
        type: 'text',
        content: 'AI Assistant received your inquiry. Please verify that `GROQ_API_KEY` is configured in Render Environment Variables.',
        follow_ups: ['Which customer persona has the highest churn risk, and why?']
      });
    }

  } catch (err) {
    console.warn('Streaming error, falling back to standard API:', err);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      elements.chatThinkingIndicator.style.display = 'none';
      if (!res.ok) throw new Error('Chat API returned an error');
      const responseData = await res.json();
      appendAssistantMessage(responseData);
      if (responseData.content) {
        state.chatHistory.push({ role: 'assistant', content: responseData.content, type: 'text' });
      }
    } catch (fallbackErr) {
      elements.chatThinkingIndicator.style.display = 'none';
      appendAssistantMessage({
        type: 'text',
        content: `Failed to get answer: ${fallbackErr.message}. Please verify GROQ_API_KEY.`,
        follow_ups: []
      });
    }
  } finally {
    state.isSendingChat = false;
    elements.chatThinkingIndicator.style.display = 'none';
    elements.chatTextarea.focus();
  }
}

// -----------------------------------------------------------------------------
// CSV Download Functionality for Table Results
// -----------------------------------------------------------------------------
function downloadRecordsAsCsv(records, filename = 'swiftkart_data.csv') {
  if (!records || !records.length) return;
  const keys = Object.keys(records[0]);
  const csvRows = [keys.join(',')];

  records.forEach(row => {
    const values = keys.map(k => {
      const escaped = ('' + (row[k] !== null && row[k] !== undefined ? row[k] : '')).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  });

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', filename);
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// -----------------------------------------------------------------------------
// CSV Upload Handler (Zero Emojis)
// -----------------------------------------------------------------------------
async function handleCsvUpload(file) {
  if (!file || !file.name.endsWith('.csv')) {
    elements.uploadStatusMsg.textContent = 'Please upload a valid .csv file';
    elements.uploadStatusMsg.style.color = '#EF4444';
    return;
  }

  elements.uploadStatusMsg.textContent = 'Registering table into DuckDB Datalake...';
  elements.uploadStatusMsg.style.color = '#6366F1';

  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });

    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();

    elements.uploadStatusMsg.textContent = `Successfully registered table "${data.table_name}" (${data.rows} rows)!`;
    elements.uploadStatusMsg.style.color = '#10B981';

    // Invalidate client analytics cache so fresh data is rendered
    analyticsCache.clear();

    setTimeout(() => {
      elements.modalUpload.style.display = 'none';
      initFilters();
      fetchAnalytics();
    }, 1500);

  } catch (err) {
    elements.uploadStatusMsg.textContent = `Upload failed: ${err.message}`;
    elements.uploadStatusMsg.style.color = '#EF4444';
  }
}

function enterDashboard() {
  if (elements.landingScreen) {
    elements.landingScreen.style.display = 'none';
    elements.landingScreen.setAttribute('aria-hidden', 'true');
  }
  if (elements.appShell) {
    elements.appShell.style.display = 'flex';
    elements.appShell.removeAttribute('aria-hidden');
  }
  ensurePlotlyLoaded().then(() => {
    requestAnimationFrame(() => {
      if (state.lastChartsData) {
        renderDashboardCharts(state.lastChartsData);
      }
      setTimeout(() => {
        const chartIds = [
          'chart-orders-trend',
          'chart-revenue-city',
          'chart-delivery-sat',
          'chart-persona-dist',
          'chart-churn-persona',
          'chart-category-rev'
        ];
        chartIds.forEach(id => {
          const container = document.getElementById(id);
          if (container && container.data && typeof Plotly !== 'undefined') {
            Plotly.Plots.resize(container);
          }
        });
      }, 100);
    });
  }).catch(() => {});
}

function returnToLanding() {
  if (elements.appShell) {
    elements.appShell.style.display = 'none';
    elements.appShell.setAttribute('aria-hidden', 'true');
  }
  if (elements.landingScreen) {
    elements.landingScreen.style.display = 'block';
    elements.landingScreen.removeAttribute('aria-hidden');
    elements.landingScreen.scrollTop = 0;
  }
}

// -----------------------------------------------------------------------------
// Event Listeners Setup
// -----------------------------------------------------------------------------
function setupEventListeners() {
  const on = (el, event, fn) => {
    if (el) el.addEventListener(event, fn);
  };

  // Landing Page Controls
  on(elements.btnEnterDashboard, 'click', enterDashboard);
  on(elements.btnEnterTop, 'click', enterDashboard);
  on(elements.btnLaunchDashboard2, 'click', enterDashboard);
  [elements.btnEnterDashboard, elements.btnEnterTop, elements.btnLaunchDashboard2].forEach(btn => {
    on(btn, 'mouseenter', () => ensurePlotlyLoaded().catch(() => {}));
    on(btn, 'touchstart', () => ensurePlotlyLoaded().catch(() => {}));
  });
  on(elements.landingThemeBtn, 'click', toggleTheme);
  if (elements.brandHomeBtn) {
    elements.brandHomeBtn.addEventListener('click', (e) => {
      if (e.target.closest('#sidebar-close-btn')) return;
      toggleMobileDrawer(false);
      returnToLanding();
    });
  }
  on(elements.mobileBrandHomeBtn, 'click', () => {
    toggleMobileDrawer(false);
    returnToLanding();
  });

  // Theme Toggle
  on(elements.themeToggleBtn, 'click', toggleTheme);

  // Mobile Topbar & Drawer Controls
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const sidebarCloseBtn = document.getElementById('sidebar-close-btn');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const mobileThemeBtn = document.getElementById('mobile-theme-btn');

  on(mobileMenuBtn, 'click', () => toggleMobileDrawer(true));
  on(sidebarCloseBtn, 'click', () => toggleMobileDrawer(false));
  on(sidebarBackdrop, 'click', () => toggleMobileDrawer(false));
  on(mobileThemeBtn, 'click', toggleTheme);

  // Tab Navigation in Left Sidebar & Mobile Segmented Bar
  on(elements.tabDashboardBtn, 'click', () => switchTab('dashboard'));
  on(elements.tabChatBtn, 'click', () => switchTab('chat'));

  document.querySelectorAll('.mobile-tab-btn').forEach(btn => {
    on(btn, 'click', (e) => {
      e.preventDefault();
      const tab = btn.getAttribute('data-tab');
      if (tab) switchTab(tab);
    });
  });

  // Mobile Orientation Change Handler
  window.addEventListener('orientationchange', () => {
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 200);
  });

  // Role Selector in Left Sidebar
  on(elements.roleSelect, 'change', (e) => {
    state.role = e.target.value;
    updateActiveFilterChips();
    fetchAnalytics();
    toggleMobileDrawer(false);
  });

  // Filter Selects
  on(elements.filterCity, 'change', (e) => {
    state.filters.city = e.target.value;
    updateActiveFilterChips();
    fetchAnalytics();
  });

  on(elements.filterPersona, 'change', (e) => {
    state.filters.persona = e.target.value;
    updateActiveFilterChips();
    fetchAnalytics();
  });

  on(elements.filterTimeType, 'change', (e) => {
    const val = e.target.value;
    state.filters.time_filter_type = val;

    if (val === 'Month') {
      if (elements.monthContainer) elements.monthContainer.style.display = 'flex';
      if (elements.quarterContainer) elements.quarterContainer.style.display = 'none';
      if (elements.filterMonth) state.filters.selected_month = elements.filterMonth.value || 'All Months';
    } else if (val === 'Quarter') {
      if (elements.monthContainer) elements.monthContainer.style.display = 'none';
      if (elements.quarterContainer) elements.quarterContainer.style.display = 'flex';
      if (elements.filterQuarter) state.filters.selected_quarter = elements.filterQuarter.value || 'All Quarters';
    } else {
      if (elements.monthContainer) elements.monthContainer.style.display = 'none';
      if (elements.quarterContainer) elements.quarterContainer.style.display = 'none';
      state.filters.selected_month = 'All Months';
      state.filters.selected_quarter = 'All Quarters';
    }

    syncPresetPills();
    updateActiveFilterChips();
    fetchAnalytics();
  });

  on(elements.filterMonth, 'change', (e) => {
    state.filters.selected_month = e.target.value;
    syncPresetPills();
    updateActiveFilterChips();
    fetchAnalytics();
  });

  on(elements.filterQuarter, 'change', (e) => {
    state.filters.selected_quarter = e.target.value;
    syncPresetPills();
    updateActiveFilterChips();
    fetchAnalytics();
  });

  // Reset Filters Button
  on(elements.btnResetFilters, 'click', resetFilters);

  // Quick Preset Time Pills in Command Header
  if (elements.quickPresetPills) {
    elements.quickPresetPills.addEventListener('click', (e) => {
      const pill = e.target.closest('.preset-pill-btn');
      if (!pill) return;

      document.querySelectorAll('.preset-pill-btn').forEach(btn => btn.classList.remove('active'));
      pill.classList.add('active');

      const filterType = pill.getAttribute('data-filter');
      const filterVal = pill.getAttribute('data-val');

      if (filterType === 'total') {
        state.filters.time_filter_type = 'Total';
        if (elements.filterTimeType) elements.filterTimeType.value = 'Total';
        if (elements.monthContainer) elements.monthContainer.style.display = 'none';
        if (elements.quarterContainer) elements.quarterContainer.style.display = 'none';
      } else if (filterType === 'quarter') {
        state.filters.time_filter_type = 'Quarter';
        state.filters.selected_quarter = filterVal;
        if (elements.filterTimeType) elements.filterTimeType.value = 'Quarter';
        if (elements.quarterContainer) elements.quarterContainer.style.display = 'flex';
        if (elements.monthContainer) elements.monthContainer.style.display = 'none';
        if (elements.filterQuarter) elements.filterQuarter.value = filterVal;
      } else if (filterType === 'month') {
        state.filters.time_filter_type = 'Month';
        state.filters.selected_month = filterVal;
        if (elements.filterTimeType) elements.filterTimeType.value = 'Month';
        if (elements.monthContainer) elements.monthContainer.style.display = 'flex';
        if (elements.quarterContainer) elements.quarterContainer.style.display = 'none';
        if (elements.filterMonth) elements.filterMonth.value = filterVal;
      }

      updateActiveFilterChips();
      fetchAnalytics();
    });
  }

  // Export Executive KPI Summary Button
  if (elements.btnExportKpis) {
    elements.btnExportKpis.addEventListener('click', () => {
      if (!state.lastKpiData) return;
      const rows = Object.entries(state.lastKpiData).map(([key, val]) => ({
        Metric_Key: key,
        Metric_Name: val.label || key,
        Current_Value: val.formatted || val.val,
        Period_Context: val.sub || ''
      }));
      downloadRecordsAsCsv(rows, `swiftkart_executive_kpis_${new Date().toISOString().slice(0, 10)}.csv`);
    });
  }

  // Responsive Plotly Resize Handler
  let resizeDebounceTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeDebounceTimer);
    resizeDebounceTimer = setTimeout(() => {
      const chartIds = [
        'chart-orders-trend',
        'chart-revenue-city',
        'chart-delivery-sat',
        'chart-persona-dist',
        'chart-churn-persona',
        'chart-category-rev'
      ];
      chartIds.forEach(id => {
        const container = document.getElementById(id);
        if (container && container.data && typeof Plotly !== 'undefined') {
          Plotly.Plots.resize(container);
        }
      });
    }, 120);
  });

  // Deep Dive from Briefing
  on(elements.btnAskBriefing, 'click', () => {
    switchTab('chat');
    sendChatMessage(`Provide a detailed strategic briefing for our ${state.role} based on current performance and high churn cities.`);
  });

  // Ask AI triggers from KPI cards & Charts
  document.addEventListener('click', (e) => {
    const aiBtn = e.target.closest('.kpi-ai-trigger, .chart-ai-btn');
    if (aiBtn) {
      const prompt = aiBtn.getAttribute('data-prompt');
      if (prompt) {
        switchTab('chat');
        sendChatMessage(prompt);
      }
    }

    // CSV Download click
    const csvBtn = e.target.closest('.btn-csv-download');
    if (csvBtn) {
      const tableId = csvBtn.getAttribute('data-table-id');
      const records = window[`csv_${tableId}`];
      if (records) {
        downloadRecordsAsCsv(records, `swiftkart_${tableId}.csv`);
      }
    }
  });

  // Starter Prompt Chips in Chat
  on(elements.starterPromptChips, 'click', (e) => {
    const chip = e.target.closest('.chip-prompt-btn');
    if (chip) {
      const query = chip.getAttribute('data-query');
      if (query) {
        sendChatMessage(query);
      }
    }
  });

  // Chat Form Submission
  on(elements.chatForm, 'submit', (e) => {
    e.preventDefault();
    if (!elements.chatTextarea) return;
    const query = elements.chatTextarea.value.trim();
    if (query) {
      sendChatMessage(query);
    }
  });

  // Enter to send, Shift+Enter for newline
  on(elements.chatTextarea, 'keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (elements.chatForm) {
        elements.chatForm.dispatchEvent(new Event('submit'));
      }
    }
  });

  // Auto-resize chat textarea
  on(elements.chatTextarea, 'input', () => {
    if (!elements.chatTextarea) return;
    elements.chatTextarea.style.height = 'auto';
    elements.chatTextarea.style.height = `${Math.min(elements.chatTextarea.scrollHeight, 120)}px`;
  });


  // Upload Modal Handlers
  on(elements.btnCloseUpload, 'click', () => {
    if (elements.modalUpload) elements.modalUpload.style.display = 'none';
  });

  on(elements.csvDropZone, 'click', () => {
    if (elements.csvFileInput) elements.csvFileInput.click();
  });

  on(elements.csvFileInput, 'change', (e) => {
    if (e.target.files && e.target.files.length) {
      handleCsvUpload(e.target.files[0]);
    }
  });

  if (elements.csvDropZone) {
    ['dragenter', 'dragover'].forEach(eventName => {
      elements.csvDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        elements.csvDropZone.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      elements.csvDropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        elements.csvDropZone.classList.remove('dragover');
      });
    });

    elements.csvDropZone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      if (dt && dt.files && dt.files.length) {
        handleCsvUpload(dt.files[0]);
      }
    });
  }
  // Bulletproof Global Click Delegation
  document.addEventListener('click', (e) => {
    // 1. Tab Navigation: Any element with data-tab
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      const tabName = tabBtn.getAttribute('data-tab');
      if (tabName) {
        switchTab(tabName);
      }
      return;
    }

    // 2. Deep Dive / Ask AI from Briefing & Cards
    const aiTrigger = e.target.closest('#btn-ask-briefing, .dispatch-synthesize-btn, .briefing-action-btn, .kpi-ai-trigger, .kpi-ai-trigger-mini, .chart-ai-btn');
    if (aiTrigger) {
      const prompt = aiTrigger.getAttribute('data-prompt') ||
        `Provide a detailed strategic briefing for our ${state.role} based on current performance and high churn cities.`;
      switchTab('chat');
      sendChatMessage(prompt);
      return;
    }

    // 3. Follow-up / Starter chips
    const promptChip = e.target.closest('.chip-prompt-btn, .followup-chip');
    if (promptChip) {
      const q = promptChip.getAttribute('data-query') || promptChip.textContent.trim();
      if (q) {
        switchTab('chat');
        sendChatMessage(q);
      }
      return;
    }
  });
}

// -----------------------------------------------------------------------------
// App Initialization (Immediate Execution with DOM ready guard)
// -----------------------------------------------------------------------------
function initApp() {
  try {
    applyTheme(state.theme);
  } catch (err) {
    console.error('applyTheme error:', err);
  }
  try {
    setupEventListeners();
  } catch (err) {
    console.error('setupEventListeners error:', err);
  }
  // Defer background data hydration until after first paint so landing page paints immediately
  const hydrate = () => {
    try {
      initFilters();
    } catch (err) {
      console.error('initFilters error:', err);
    }
    try {
      fetchAnalytics();
    } catch (err) {
      console.error('fetchAnalytics error:', err);
    }
  };
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(hydrate, { timeout: 800 });
  } else {
    setTimeout(hydrate, 150);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  // DOM is already ready
  initApp();
}
