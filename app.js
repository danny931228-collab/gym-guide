(() => {
  const equipment = window.GYM_EQUIPMENT || [];
  const muscleLabels = window.MUSCLE_LABELS || {};

  const STORAGE_KEYS = {
    theme: 'gym_guide_theme',
    checklist: 'gym_guide_checklist_v1'
  };

  const state = {
    category: 'all',
    muscle: null,
    query: '',
    activeId: null,
    detailTab: 'all',
    checklist: loadChecklist()
  };

  // DOM Elements
  const gridEl = document.getElementById('equipmentGrid');
  const emptyStateEl = document.getElementById('emptyState');
  const resultSummaryEl = document.getElementById('resultSummary');
  const activeMuscleStatusEl = document.getElementById('activeMuscleStatus');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const filterChips = Array.from(document.querySelectorAll('.filter-chip'));
  const muscleZones = Array.from(document.querySelectorAll('.muscle-zone'));
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const emptyResetBtn = document.getElementById('emptyResetBtn');
  const brandHome = document.getElementById('brandHome');
  const themeToggle = document.getElementById('themeToggle');

  // Modal Elements
  const modalBackdrop = document.getElementById('detailModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalCode = document.getElementById('modalCode');
  const modalCategory = document.getElementById('modalCategory');
  const modalCaution = document.getElementById('modalCaution');
  const modalTitle = document.getElementById('modalTitle');
  const modalMuscles = document.getElementById('modalMuscles');
  const modalMiniMap = document.getElementById('modalMiniMap');
  const modalSteps = document.getElementById('modalSteps');
  const modalNotes = document.getElementById('modalNotes');
  const modalMistakes = document.getElementById('modalMistakes');
  const modalCoachNote = document.getElementById('modalCoachNote');
  const modalCoachBox = document.getElementById('modalCoachBox');
  const modalProgress = document.getElementById('modalProgress');
  const prevMachineBtn = document.getElementById('prevMachineBtn');
  const nextMachineBtn = document.getElementById('nextMachineBtn');
  const modalBookmarkBtn = document.getElementById('modalBookmarkBtn');
  const modalBookmarkText = document.getElementById('modalBookmarkText');
  const detailTabs = Array.from(document.querySelectorAll('.detail-tab'));
  const detailBlocks = Array.from(document.querySelectorAll('.detail-block'));
  const twoColBlocks = document.querySelector('.two-col-blocks');

  // Checklist Drawer Elements
  const toggleChecklistBtn = document.getElementById('toggleChecklistBtn');
  const checklistCountEl = document.getElementById('checklistCount');
  const checklistDrawer = document.getElementById('checklistDrawer');
  const drawerScrim = document.getElementById('drawerScrim');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const drawerBody = document.getElementById('drawerBody');
  const clearDoneBtn = document.getElementById('clearDoneBtn');
  const clearAllChecklistBtn = document.getElementById('clearAllChecklistBtn');

  function loadChecklist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.checklist);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveChecklist() {
    try {
      localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(state.checklist));
    } catch {
      // Ignore storage quota errors
    }
  }

  function initTheme() {
    let saved = 'dark';
    try {
      saved = localStorage.getItem(STORAGE_KEYS.theme) || 'dark';
    } catch {
      saved = 'dark';
    }
    document.documentElement.setAttribute('data-theme', saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {
      // Ignore storage errors
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatStepHtml(text) {
    const safe = escapeHtml(text);
    return safe
      .replace(/(吸氣[^，。；]*)/g, '<span class="breath-cue inhale">$1</span>')
      .replace(/(吐氣[^，。；]*)/g, '<span class="breath-cue exhale">$1</span>');
  }

  function buildMiniBodySvg(zones, side) {
    const activeSet = new Set(zones || []);
    const isFront = side === 'front';

    const frontMuscles = `
      <g fill="${activeSet.has('shoulder') ? 'var(--accent)' : 'transparent'}">
        <ellipse cx="44" cy="54" rx="8" ry="10" />
        <ellipse cx="96" cy="54" rx="8" ry="10" />
      </g>
      <g fill="${activeSet.has('chest') ? 'var(--accent)' : 'transparent'}">
        <path d="M51 50 Q70 54 68 72 Q54 74 49 62 Z" />
        <path d="M89 50 Q70 54 72 72 Q86 74 91 62 Z" />
      </g>
      <g fill="${activeSet.has('biceps') ? 'var(--accent)' : 'transparent'}">
        <ellipse cx="37" cy="80" rx="5.5" ry="13" transform="rotate(8 37 80)" />
        <ellipse cx="103" cy="80" rx="5.5" ry="13" transform="rotate(-8 103 80)" />
      </g>
      <g fill="${activeSet.has('abs') ? 'var(--accent)' : 'transparent'}">
        <rect x="57" y="75" width="26" height="44" rx="8" />
      </g>
      <g fill="${activeSet.has('quads') ? 'var(--accent)' : 'transparent'}">
        <path d="M50 130 Q58 128 66 135 L65 178 Q57 182 51 174 Z" />
        <path d="M90 130 Q82 128 74 135 L75 178 Q83 182 89 174 Z" />
      </g>
    `;

    const backMuscles = `
      <g fill="${activeSet.has('back') ? 'var(--accent)' : 'transparent'}">
        <path d="M48 52 L92 52 L84 102 Q70 108 56 102 Z" />
      </g>
      <g fill="${activeSet.has('triceps') ? 'var(--accent)' : 'transparent'}">
        <ellipse cx="37" cy="80" rx="5.5" ry="13" transform="rotate(8 37 80)" />
        <ellipse cx="103" cy="80" rx="5.5" ry="13" transform="rotate(-8 103 80)" />
      </g>
      <g fill="${activeSet.has('glutes') ? 'var(--accent)' : 'transparent'}">
        <ellipse cx="60" cy="122" rx="10.5" ry="12" />
        <ellipse cx="80" cy="122" rx="10.5" ry="12" />
      </g>
      <g fill="${activeSet.has('hamstrings') ? 'var(--accent)' : 'transparent'}">
        <path d="M51 138 Q60 136 67 142 L65 178 Q57 180 51 174 Z" />
        <path d="M89 138 Q80 136 73 142 L75 178 Q83 180 89 174 Z" />
      </g>
    `;

    return `
      <svg viewBox="0 0 140 240" width="100%" height="100%" aria-hidden="true">
        <circle cx="70" cy="24" r="13" class="body-base" />
        <path d="M56 40 L84 40 L94 46 L108 62 L114 114 L103 116 L96 72 L92 126 L88 182 L84 226 L73 226 L71 148 L69 148 L67 226 L56 226 L52 182 L48 126 L44 72 L37 116 L26 114 L32 62 L46 46 Z" class="body-base" />
        ${isFront ? frontMuscles : backMuscles}
      </svg>
    `;
  }

  function isSaved(id) {
    return state.checklist.some((entry) => entry.id === id);
  }

  function toggleSaved(id) {
    const idx = state.checklist.findIndex((entry) => entry.id === id);
    if (idx >= 0) {
      state.checklist.splice(idx, 1);
    } else {
      state.checklist.push({ id, done: false });
    }
    saveChecklist();
    renderChecklistUI();
    renderCards();
    if (state.activeId === id) {
      updateModalBookmark(id);
    }
  }

  function getFilteredEquipment() {
    const q = state.query.trim().toLowerCase();
    return equipment.filter((item) => {
      if (state.category !== 'all' && item.category !== state.category) {
        return false;
      }
      if (state.muscle && !item.muscleZones.includes(state.muscle)) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [
        item.id,
        item.name,
        item.categoryLabel,
        item.targetMuscles,
        ...item.steps,
        ...item.notes,
        ...item.mistakes,
        item.coachNote
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderCards() {
    const filtered = getFilteredEquipment();
    resultSummaryEl.textContent = `顯示 ${filtered.length} / ${equipment.length} 台器材`;

    if (state.muscle) {
      const label = muscleLabels[state.muscle] || state.muscle;
      activeMuscleStatusEl.textContent = `目前肌群篩選：${label}（${filtered.length} 台）`;
    } else if (state.category !== 'all') {
      const activeChip = filterChips.find((c) => c.dataset.category === state.category);
      const chipTitle = activeChip ? activeChip.childNodes[0].textContent.trim() : '';
      activeMuscleStatusEl.textContent = `目前分類：${chipTitle}（${filtered.length} 台）`;
    } else {
      activeMuscleStatusEl.textContent = `目前顯示：全部 ${equipment.length} 台器材`;
    }

    if (filtered.length === 0) {
      gridEl.innerHTML = '';
      emptyStateEl.hidden = false;
      return;
    }

    emptyStateEl.hidden = true;
    gridEl.innerHTML = filtered
      .map((item) => {
        const saved = isSaved(item.id);
        const tagsHtml = [
          ...item.tags.map((tag) => `<span class="tag-pill">${escapeHtml(tag)}</span>`),
          item.caution ? `<span class="tag-pill caution">${escapeHtml(item.cautionLabel)}</span>` : ''
        ].join('');

        return `
          <article class="machine-card" data-id="${item.id}" tabindex="0" role="button" aria-label="查看 ${item.id} ${escapeHtml(item.name)} 使用介紹">
            <div>
              <div class="card-top">
                <div class="card-id-row">
                  <span class="machine-code">${item.id}</span>
                  <span class="machine-category">${escapeHtml(item.categoryLabel)}</span>
                </div>
                <button
                  type="button"
                  class="card-bookmark-btn ${saved ? 'saved' : ''}"
                  data-bookmark="${item.id}"
                  aria-label="${saved ? '從今日課表移除' : '加入今日課表'}"
                  title="${saved ? '從今日課表移除' : '加入今日課表'}"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                  </svg>
                </button>
              </div>

              <div class="card-title-row">
                <div>
                  <h3 class="machine-name">${escapeHtml(item.name)}</h3>
                  <p class="machine-target">${escapeHtml(item.targetMuscles)}</p>
                </div>
                <div class="card-mini-body">${buildMiniBodySvg(item.muscleZones, item.bodySide)}</div>
              </div>

              <div class="card-tags">${tagsHtml}</div>
              <p class="card-preview">${escapeHtml(item.steps[0])}</p>
            </div>

            <div class="card-footer">
              <span>${item.steps.length} 步驟・${item.mistakes.length} 常犯錯誤</span>
              <span class="card-cta">查看教學 →</span>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function updateModalBookmark(id) {
    const saved = isSaved(id);
    modalBookmarkBtn.classList.toggle('saved', saved);
    modalBookmarkBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    modalBookmarkText.textContent = saved ? '已加入課表' : '加入今日課表';
  }

  function applyDetailTab(tab) {
    state.detailTab = tab;
    detailTabs.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'all') {
      detailBlocks.forEach((b) => {
        b.hidden = false;
      });
      twoColBlocks.style.gridTemplateColumns = '';
      modalCoachBox.hidden = false;
      return;
    }

    detailBlocks.forEach((b) => {
      b.hidden = b.dataset.section !== tab;
    });
    twoColBlocks.style.gridTemplateColumns = '1fr';
    modalCoachBox.hidden = false;
  }

  function openModal(id, updateHash = true) {
    const index = equipment.findIndex((item) => item.id === id);
    if (index === -1) return;
    const item = equipment[index];
    state.activeId = item.id;

    modalCode.textContent = item.id;
    modalCategory.textContent = item.categoryLabel;
    if (item.caution) {
      modalCaution.textContent = item.cautionLabel;
      modalCaution.hidden = false;
    } else {
      modalCaution.hidden = true;
    }

    modalTitle.textContent = item.name;
    modalMuscles.textContent = `訓練部位：${item.targetMuscles}`;
    modalMiniMap.innerHTML = buildMiniBodySvg(item.muscleZones, item.bodySide);

    modalSteps.innerHTML = item.steps.map((step) => `<li><div>${formatStepHtml(step)}</div></li>`).join('');
    modalNotes.innerHTML = item.notes
      .map((note) => {
        const isCore = note.includes('核心') || note.includes('體線');
        return `<li class="${isCore ? 'core-highlight' : ''}">${escapeHtml(note)}</li>`;
      })
      .join('');
    modalMistakes.innerHTML = item.mistakes.map((m) => `<li>${escapeHtml(m)}</li>`).join('');
    modalCoachNote.textContent = item.coachNote;
    modalProgress.textContent = `${index + 1} / ${equipment.length}`;

    updateModalBookmark(item.id);
    applyDetailTab('all');

    modalBackdrop.hidden = false;
    document.body.style.overflow = 'hidden';

    if (updateHash && window.location.hash !== `#${item.id}`) {
      history.replaceState(null, '', `#${item.id}`);
    }
  }

  function closeModal() {
    if (modalBackdrop.hidden) return;
    modalBackdrop.hidden = true;
    state.activeId = null;
    if (checklistDrawer.hidden) {
      document.body.style.overflow = '';
    }
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function stepModal(delta) {
    if (!state.activeId) return;
    const idx = equipment.findIndex((item) => item.id === state.activeId);
    if (idx === -1) return;
    const nextIdx = (idx + delta + equipment.length) % equipment.length;
    openModal(equipment[nextIdx].id);
  }

  function renderChecklistUI() {
    checklistCountEl.textContent = String(state.checklist.length);

    if (state.checklist.length === 0) {
      drawerBody.innerHTML = `
        <div class="drawer-empty">
          尚未加入任何器材。<br />點擊器材卡片右上角的書籤按鈕，即可排入今日訓練課表。
        </div>
      `;
      return;
    }

    drawerBody.innerHTML = state.checklist
      .map((entry) => {
        const item = equipment.find((eq) => eq.id === entry.id);
        if (!item) return '';
        return `
          <div class="drawer-item ${entry.done ? 'done' : ''}">
            <label class="drawer-check-label">
              <input type="checkbox" data-check-id="${item.id}" ${entry.done ? 'checked' : ''} />
              <div>
                <div class="drawer-item-title">${item.id} ${escapeHtml(item.name)}</div>
                <div class="drawer-item-sub">${escapeHtml(item.targetMuscles)}</div>
              </div>
            </label>
            <button type="button" class="drawer-open-btn" data-open-id="${item.id}">查看</button>
          </div>
        `;
      })
      .join('');
  }

  function openDrawer() {
    renderChecklistUI();
    checklistDrawer.hidden = false;
    drawerScrim.hidden = false;
    toggleChecklistBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    checklistDrawer.hidden = true;
    drawerScrim.hidden = true;
    toggleChecklistBtn.setAttribute('aria-expanded', 'false');
    if (modalBackdrop.hidden) {
      document.body.style.overflow = '';
    }
  }

  function setCategoryFilter(category) {
    state.category = category;
    state.muscle = null;
    filterChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.category === category);
    });
    muscleZones.forEach((z) => z.classList.remove('active'));
    renderCards();
  }

  function setMuscleFilter(muscle) {
    if (state.muscle === muscle) {
      state.muscle = null;
    } else {
      state.muscle = muscle;
      state.category = 'all';
      filterChips.forEach((chip) => {
        chip.classList.toggle('active', chip.dataset.category === 'all');
      });
    }
    muscleZones.forEach((z) => {
      z.classList.toggle('active', z.dataset.filter === state.muscle);
    });
    renderCards();
  }

  function resetAllFilters() {
    state.category = 'all';
    state.muscle = null;
    state.query = '';
    searchInput.value = '';
    clearSearchBtn.hidden = true;
    filterChips.forEach((chip) => {
      chip.classList.toggle('active', chip.dataset.category === 'all');
    });
    muscleZones.forEach((z) => z.classList.remove('active'));
    renderCards();
  }

  // Event Listeners
  themeToggle.addEventListener('click', toggleTheme);

  searchInput.addEventListener('input', (e) => {
    state.query = e.target.value;
    clearSearchBtn.hidden = state.query.length === 0;
    renderCards();
  });

  clearSearchBtn.addEventListener('click', () => {
    state.query = '';
    searchInput.value = '';
    clearSearchBtn.hidden = true;
    searchInput.focus();
    renderCards();
  });

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      setCategoryFilter(chip.dataset.category);
    });
  });

  muscleZones.forEach((zone) => {
    zone.addEventListener('click', () => {
      setMuscleFilter(zone.dataset.filter);
    });
    zone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setMuscleFilter(zone.dataset.filter);
      }
    });
  });

  resetFiltersBtn.addEventListener('click', resetAllFilters);
  emptyResetBtn.addEventListener('click', resetAllFilters);
  brandHome.addEventListener('click', (e) => {
    e.preventDefault();
    closeModal();
    resetAllFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  gridEl.addEventListener('click', (e) => {
    const bookmarkBtn = e.target.closest('[data-bookmark]');
    if (bookmarkBtn) {
      e.stopPropagation();
      toggleSaved(bookmarkBtn.dataset.bookmark);
      return;
    }
    const card = e.target.closest('.machine-card');
    if (card) {
      openModal(card.dataset.id);
    }
  });

  gridEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const card = e.target.closest('.machine-card');
      if (card && !e.target.closest('[data-bookmark]')) {
        e.preventDefault();
        openModal(card.dataset.id);
      }
    }
  });

  // Modal Events
  closeModalBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) {
      closeModal();
    }
  });
  prevMachineBtn.addEventListener('click', () => stepModal(-1));
  nextMachineBtn.addEventListener('click', () => stepModal(1));
  modalBookmarkBtn.addEventListener('click', () => {
    if (state.activeId) {
      toggleSaved(state.activeId);
    }
  });

  detailTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      applyDetailTab(tab.dataset.tab);
    });
  });

  // Drawer Events
  toggleChecklistBtn.addEventListener('click', openDrawer);
  closeDrawerBtn.addEventListener('click', closeDrawer);
  drawerScrim.addEventListener('click', closeDrawer);

  drawerBody.addEventListener('change', (e) => {
    const checkbox = e.target.closest('[data-check-id]');
    if (!checkbox) return;
    const item = state.checklist.find((entry) => entry.id === checkbox.dataset.checkId);
    if (item) {
      item.done = checkbox.checked;
      saveChecklist();
      renderChecklistUI();
    }
  });

  drawerBody.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-id]');
    if (!openBtn) return;
    const targetId = openBtn.dataset.openId;
    closeDrawer();
    openModal(targetId);
  });

  clearDoneBtn.addEventListener('click', () => {
    state.checklist = state.checklist.filter((entry) => !entry.done);
    saveChecklist();
    renderChecklistUI();
    renderCards();
  });

  clearAllChecklistBtn.addEventListener('click', () => {
    state.checklist = [];
    saveChecklist();
    renderChecklistUI();
    renderCards();
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!modalBackdrop.hidden) {
        closeModal();
      } else if (!checklistDrawer.hidden) {
        closeDrawer();
      }
      return;
    }
    if (!modalBackdrop.hidden) {
      if (e.key === 'ArrowLeft') {
        stepModal(-1);
      } else if (e.key === 'ArrowRight') {
        stepModal(1);
      }
    }
  });

  // Hash routing (#E01 - #E12)
  function checkHashOnLoad() {
    const hash = window.location.hash.replace('#', '').toUpperCase();
    if (hash && equipment.some((item) => item.id === hash)) {
      openModal(hash, false);
    }
  }

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '').toUpperCase();
    if (hash && equipment.some((item) => item.id === hash)) {
      openModal(hash, false);
    } else if (!hash && !modalBackdrop.hidden) {
      closeModal();
    }
  });

  // Initialize
  initTheme();
  renderCards();
  renderChecklistUI();
  checkHashOnLoad();
})();
