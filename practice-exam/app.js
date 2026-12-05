(() => {
  "use strict";

  const STORAGE_KEYS = {
    ACTIVE: "csg_practice_exam_active_v1",
    HISTORY: "csg_practice_exam_history_v1",
  };

  const TYPE_LABELS = {
    multiple_choice: "Multiple Choice",
    true_false: "True / False",
    r_code: "R Code & Output",
    numerical: "Numerical",
    multiple_answers: "Multiple Answers",
  };

  // Application state
  const state = {
    manifest: null,
    moduleCache: new Map(), // file -> Question[]
    selectedModules: new Set(),
    activeExam: null, // serialized active attempt
    timerHandle: null,
    navFilter: "all", // all | flagged | unanswered
    reviewAttempt: null,
    reviewFilter: "all",
    showRationales: true,
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  // =========================================================================
  // Initialization
  // =========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    bindStaticEvents();
    loadManifest();
    renderHistory();
    checkResumableAttempt();
  });

  async function loadManifest() {
    try {
      const res = await fetch("./data/manifest.json", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status} loading manifest.json`);
      const manifest = await res.json();
      state.manifest = manifest;

      // Default: select Weeks 1–9 (or all modules)
      manifest.modules.forEach((mod) => {
        if (mod.week >= 1 && mod.week <= 9) {
          state.selectedModules.add(mod.id);
        }
      });
      if (state.selectedModules.size === 0) {
        manifest.modules.forEach((mod) => state.selectedModules.add(mod.id));
      }

      const totalQuestions = manifest.modules.reduce((acc, m) => acc + (m.count || 0), 0);
      $("bankSummaryBadge").textContent = `${totalQuestions} Questions · ${manifest.modules.length} Modules`;

      renderModuleCheckboxes();
      updateMatchingPreview();
    } catch (err) {
      showGlobalAlert(
        `Could not load question bank manifest (./data/manifest.json). If opening locally, serve via HTTP (e.g., python3 -m http.server 8000). Details: ${err.message}`
      );
      $("bankSummaryBadge").textContent = "Manifest unavailable";
    }
  }

  function showGlobalAlert(msg) {
    const el = $("globalAlert");
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function clearGlobalAlert() {
    $("globalAlert").classList.add("hidden");
  }

  // =========================================================================
  // Event Binding
  // =========================================================================
  function bindStaticEvents() {
    $("brandHomeBtn").addEventListener("click", () => {
      if (state.activeExam && !$("examScreen").classList.contains("hidden")) {
        saveAndExitExam();
      } else {
        showScreen("setup");
      }
    });

    // Quick module selectors
    $("selectAllWeeksBtn").addEventListener("click", () => {
      if (!state.manifest) return;
      state.selectedModules = new Set(
        state.manifest.modules.filter((m) => m.week >= 1 && m.week <= 9).map((m) => m.id)
      );
      renderModuleCheckboxes();
      updateMatchingPreview();
    });

    $("selectMidtermBtn").addEventListener("click", () => {
      if (!state.manifest) return;
      state.selectedModules = new Set(
        state.manifest.modules.filter((m) => m.week >= 1 && m.week <= 5).map((m) => m.id)
      );
      renderModuleCheckboxes();
      updateMatchingPreview();
    });

    $("selectPostMidtermBtn").addEventListener("click", () => {
      if (!state.manifest) return;
      state.selectedModules = new Set(
        state.manifest.modules.filter((m) => m.week >= 6 && m.week <= 9).map((m) => m.id)
      );
      renderModuleCheckboxes();
      updateMatchingPreview();
    });

    $("selectFinalOnlyBtn").addEventListener("click", () => {
      if (!state.manifest) return;
      state.selectedModules = new Set(
        state.manifest.modules.filter((m) => m.id === "final" || m.week === 10).map((m) => m.id)
      );
      renderModuleCheckboxes();
      updateMatchingPreview();
    });

    $("clearWeeksBtn").addEventListener("click", () => {
      state.selectedModules.clear();
      renderModuleCheckboxes();
      updateMatchingPreview();
    });

    // Mode radios
    document.querySelectorAll('input[name="quizMode"]').forEach((radio) => {
      radio.addEventListener("change", updateModeUI);
    });
    updateModeUI();

    // Type filter pills
    $("typeAllCheckbox").addEventListener("change", (e) => {
      const checked = e.target.checked;
      document.querySelectorAll('input[name="qType"]').forEach((cb) => {
        cb.checked = checked;
      });
      updateMatchingPreview();
    });

    document.querySelectorAll('input[name="qType"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        const allBoxes = Array.from(document.querySelectorAll('input[name="qType"]'));
        $("typeAllCheckbox").checked = allBoxes.every((b) => b.checked);
        updateMatchingPreview();
      });
    });

    $("questionCountSelect").addEventListener("change", updateMatchingPreview);

    // Start & Resume
    $("startExamBtn").addEventListener("click", handleStartExam);
    $("resumeExamBtn").addEventListener("click", resumeSavedExam);
    $("discardResumeBtn").addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE);
      checkResumableAttempt();
    });

    // History import/export/clear
    $("exportHistoryBtn").addEventListener("click", exportHistoryJSON);
    $("importHistoryInput").addEventListener("change", importHistoryJSON);
    $("clearHistoryBtn").addEventListener("click", () => {
      if (confirm("Clear all saved exam attempt history from this browser?")) {
        localStorage.removeItem(STORAGE_KEYS.HISTORY);
        renderHistory();
      }
    });

    // Active exam controls
    $("viewSingleBtn").addEventListener("click", () => setExamLayout("single"));
    $("viewAllBtn").addEventListener("click", () => setExamLayout("all"));
    $("saveExitBtn").addEventListener("click", saveAndExitExam);
    $("prevQuestionBtn").addEventListener("click", () => goToQuestion(state.activeExam.currentIndex - 1));
    $("nextQuestionBtn").addEventListener("click", () => goToQuestion(state.activeExam.currentIndex + 1));
    $("bottomSubmitBtn").addEventListener("click", openSubmitModal);
    $("sidebarSubmitBtn").addEventListener("click", openSubmitModal);

    // Navigator filters
    document.querySelectorAll("[data-nav-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.navFilter = btn.dataset.navFilter;
        document.querySelectorAll("[data-nav-filter]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        renderNavigator();
      });
    });

    // Timer visibility
    $("toggleTimerVisBtn").addEventListener("click", () => {
      if (!state.activeExam) return;
      state.activeExam.timerHidden = !state.activeExam.timerHidden;
      saveActiveExam();
      renderTimerDisplay();
    });

    // Submit modal
    $("closeSubmitModalBtn").addEventListener("click", closeSubmitModal);
    $("cancelSubmitBtn").addEventListener("click", closeSubmitModal);
    $("confirmSubmitBtn").addEventListener("click", () => {
      closeSubmitModal();
      finalizeExam(false);
    });
    $("submitModal").addEventListener("click", (e) => {
      if (e.target === $("submitModal")) closeSubmitModal();
    });

    // Review screen controls
    $("retakeMissedBtn").addEventListener("click", handleRetakeMissed);
    $("retakeSameBtn").addEventListener("click", handleRetakeSame);
    $("backToSetupBtn").addEventListener("click", () => showScreen("setup"));

    document.querySelectorAll("[data-review-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.reviewFilter = btn.dataset.reviewFilter;
        document.querySelectorAll("[data-review-filter]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        renderReviewCards();
      });
    });

    $("toggleAllRationalesBtn").addEventListener("click", () => {
      state.showRationales = !state.showRationales;
      $("reviewCardsContainer").classList.toggle("rationales-hidden", !state.showRationales);
      $("toggleAllRationalesBtn").textContent = state.showRationales
        ? "Hide Distractor Rationales"
        : "Show Distractor Rationales";
    });
  }

  function showScreen(name) {
    $("setupScreen").classList.toggle("hidden", name !== "setup");
    $("examScreen").classList.toggle("hidden", name !== "exam");
    $("reviewScreen").classList.toggle("hidden", name !== "review");

    const titles = {
      setup: "Practice Exam Setup",
      exam: "Active Quiz",
      review: "Graded Review",
    };
    $("breadcrumbCurrent").textContent = titles[name] || "Practice Exam";

    if (name !== "exam") {
      stopTimer();
    }
    if (name === "setup") {
      checkResumableAttempt();
      renderHistory();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================================
  // Setup Screen Rendering & Config
  // =========================================================================
  function renderModuleCheckboxes() {
    const grid = $("moduleCheckboxGrid");
    grid.innerHTML = "";
    if (!state.manifest) return;

    state.manifest.modules.forEach((mod) => {
      const checked = state.selectedModules.has(mod.id);
      const label = document.createElement("label");
      label.className = `module-item${checked ? " selected" : ""}`;

      const badgeLabel = mod.id === "final" ? "Final Exam" : `Week ${mod.week}`;
      label.innerHTML = `
        <input type="checkbox" value="${escapeHtml(mod.id)}" ${checked ? "checked" : ""} />
        <div class="module-item-info">
          <div class="module-item-top">
            <span class="module-item-name">${escapeHtml(badgeLabel)}: ${escapeHtml(mod.title)}</span>
            <span class="module-item-count">${mod.count} Qs</span>
          </div>
          ${mod.subtitle ? `<div class="module-item-sub">${escapeHtml(mod.subtitle)}</div>` : ""}
        </div>
      `;

      const cb = label.querySelector("input");
      cb.addEventListener("change", () => {
        if (cb.checked) state.selectedModules.add(mod.id);
        else state.selectedModules.delete(mod.id);
        label.classList.toggle("selected", cb.checked);
        updateMatchingPreview();
      });

      grid.appendChild(label);
    });
  }

  function updateModeUI() {
    const mode = getSelectedMode();
    $("modeExamCard").classList.toggle("active", mode === "exam");
    $("modePracticeCard").classList.toggle("active", mode === "practice");
    $("timerDurationGroup").classList.toggle("hidden", mode !== "exam");
  }

  function getSelectedMode() {
    const checked = document.querySelector('input[name="quizMode"]:checked');
    return checked ? checked.value : "exam";
  }

  function getSelectedTypes() {
    return Array.from(document.querySelectorAll('input[name="qType"]:checked')).map(
      (cb) => cb.value
    );
  }

  function updateMatchingPreview() {
    const preview = $("matchingPreview");
    const btn = $("startExamBtn");

    if (!state.manifest || state.selectedModules.size === 0) {
      preview.textContent = "Select at least one module to begin.";
      btn.disabled = true;
      return;
    }

    const types = getSelectedTypes();
    if (types.length === 0) {
      preview.textContent = "Select at least one question type.";
      btn.disabled = true;
      return;
    }

    let available = 0;
    state.manifest.modules.forEach((mod) => {
      if (!state.selectedModules.has(mod.id)) return;
      if (mod.type_counts) {
        types.forEach((t) => {
          available += mod.type_counts[t] || 0;
        });
      } else {
        available += mod.count || 0;
      }
    });

    const requested = $("questionCountSelect").value;
    const actualCount = requested === "all" ? available : Math.min(Number(requested), available);

    if (available === 0) {
      preview.textContent = "No questions match the selected modules and types.";
      btn.disabled = true;
    } else {
      preview.textContent = `${available} matching questions available · Quiz will include ${actualCount} question${actualCount === 1 ? "" : "s"}.`;
      btn.disabled = false;
    }
  }

  // =========================================================================
  // Dynamic AJAX Question Loading & Quiz Launch
  // =========================================================================
  async function fetchModuleQuestions(mod) {
    if (state.moduleCache.has(mod.file)) {
      return state.moduleCache.get(mod.file);
    }
    const res = await fetch(`./${mod.file}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to fetch ${mod.file} (HTTP ${res.status})`);
    const data = await res.json();
    state.moduleCache.set(mod.file, data);
    return data;
  }

  async function handleStartExam() {
    clearGlobalAlert();
    if (!state.manifest) return;

    const btn = $("startExamBtn");
    btn.disabled = true;
    btn.textContent = "Loading questions…";

    try {
      const selectedMods = state.manifest.modules.filter((m) =>
        state.selectedModules.has(m.id)
      );
      const loadedArrays = await Promise.all(selectedMods.map(fetchModuleQuestions));
      let pool = loadedArrays.flat();

      const allowedTypes = new Set(getSelectedTypes());
      pool = pool.filter((q) => allowedTypes.has(q.type));

      if (pool.length === 0) {
        showGlobalAlert("No questions matched your selected modules and question types.");
        return;
      }

      const shuffleQ = $("shuffleQuestionsToggle").checked;
      const shuffleOpt = $("shuffleOptionsToggle").checked;
      if (shuffleQ) {
        pool = shuffleArray(pool);
      }

      const countVal = $("questionCountSelect").value;
      const targetCount = countVal === "all" ? pool.length : Math.min(Number(countVal), pool.length);
      const selectedQuestions = pool.slice(0, targetCount).map((q) => prepareQuestion(q, shuffleOpt));

      const mode = getSelectedMode();
      const minutes = Number($("timerMinutesSelect").value) || 60;
      const layout = $("layoutModeSelect").value || "single";

      const moduleLabels = selectedMods.map((m) => (m.id === "final" ? "Final Exam" : `Week ${m.week}`));
      const title =
        selectedMods.length === 1
          ? `${moduleLabels[0]}: ${selectedMods[0].title}`
          : moduleLabels.length >= 9
          ? "Comprehensive Practice Exam (All Selected Modules)"
          : `Practice Exam (${moduleLabels.join(", ")})`;

      launchExamSession({
        title,
        mode,
        layout,
        timeLimitSeconds: mode === "exam" ? minutes * 60 : null,
        questions: selectedQuestions,
        moduleLabels,
      });
    } catch (err) {
      showGlobalAlert(`Error loading question banks: ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = "Take the Quiz";
    }
  }

  function prepareQuestion(rawQ, shuffleOptions) {
    const q = JSON.parse(JSON.stringify(rawQ));
    if (
      shuffleOptions &&
      Array.isArray(q.options) &&
      q.options.length > 1 &&
      q.type !== "true_false"
    ) {
      q.options = shuffleArray(q.options);
    }
    return q;
  }

  function launchExamSession({ title, mode, layout, timeLimitSeconds, questions, moduleLabels }) {
    const now = Date.now();
    state.activeExam = {
      id: `attempt_${now}`,
      title,
      mode,
      layout: layout || "single",
      moduleLabels: moduleLabels || [],
      questions,
      answers: {}, // questionId -> optionId | optionId[] | string(numerical)
      flagged: {}, // questionId -> true
      checked: {}, // practice mode checked questionId -> true
      currentIndex: 0,
      startedAt: now,
      elapsedSeconds: 0,
      timeLimitSeconds,
      remainingSeconds: timeLimitSeconds,
      timerHidden: false,
    };
    state.navFilter = "all";
    document.querySelectorAll("[data-nav-filter]").forEach((b) =>
      b.classList.toggle("active", b.dataset.navFilter === "all")
    );

    saveActiveExam();
    openActiveExamUI();
  }

  // =========================================================================
  // Resume & LocalStorage State
  // =========================================================================
  function saveActiveExam() {
    if (!state.activeExam) return;
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(state.activeExam));
    } catch {
      // Ignore quota errors
    }
  }

  function checkResumableAttempt() {
    const banner = $("resumeBanner");
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE);
    if (!raw) {
      banner.classList.add("hidden");
      return;
    }
    try {
      const saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.questions) || saved.questions.length === 0) {
        banner.classList.add("hidden");
        return;
      }
      const answeredCount = countAnswered(saved);
      const modeLabel = saved.mode === "exam" ? "Exam Mode" : "Practice Mode";
      const timeNote =
        saved.mode === "exam" && typeof saved.remainingSeconds === "number"
          ? `Time remaining: ${formatDuration(saved.remainingSeconds)}`
          : `Elapsed: ${formatDuration(saved.elapsedSeconds || 0)}`;
      $("resumeBannerMeta").textContent = `${saved.title} · ${modeLabel} · ${answeredCount} of ${saved.questions.length} answered · ${timeNote}`;
      banner.classList.remove("hidden");
    } catch {
      banner.classList.add("hidden");
    }
  }

  function resumeSavedExam() {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE);
    if (!raw) return;
    try {
      state.activeExam = JSON.parse(raw);
      openActiveExamUI();
    } catch {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE);
      checkResumableAttempt();
    }
  }

  function saveAndExitExam() {
    saveActiveExam();
    stopTimer();
    showScreen("setup");
  }

  // =========================================================================
  // Active Exam Rendering & Interaction
  // =========================================================================
  function openActiveExamUI() {
    const exam = state.activeExam;
    if (!exam) return;

    $("examHeaderTitle").textContent = exam.title;
    const modeBadge = $("examModeBadge");
    modeBadge.textContent = exam.mode === "exam" ? "Exam Mode" : "Practice / Study Mode";
    modeBadge.className = `badge ${exam.mode === "exam" ? "badge-blue" : "badge-green"}`;

    $("attemptStartedNote").textContent = `Started ${new Date(exam.startedAt).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    })}`;

    $("viewSingleBtn").classList.toggle("active", exam.layout === "single");
    $("viewAllBtn").classList.toggle("active", exam.layout === "all");

    showScreen("exam");
    renderExamQuestions();
    renderNavigator();
    updateExamProgress();
    renderTimerDisplay();
    startTimer();
  }

  function setExamLayout(layout) {
    if (!state.activeExam) return;
    state.activeExam.layout = layout;
    $("viewSingleBtn").classList.toggle("active", layout === "single");
    $("viewAllBtn").classList.toggle("active", layout === "all");
    saveActiveExam();
    renderExamQuestions();
    renderNavigator();
  }

  function goToQuestion(idx) {
    const exam = state.activeExam;
    if (!exam) return;
    const clamped = Math.max(0, Math.min(exam.questions.length - 1, idx));
    exam.currentIndex = clamped;
    saveActiveExam();

    if (exam.layout === "single") {
      renderExamQuestions();
      renderNavigator();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      renderNavigator();
      const card = document.querySelector(`[data-q-index="${clamped}"]`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function renderExamQuestions() {
    const exam = state.activeExam;
    const container = $("questionCardsContainer");
    container.innerHTML = "";

    const indicesToRender =
      exam.layout === "single"
        ? [exam.currentIndex]
        : exam.questions.map((_, i) => i);

    indicesToRender.forEach((idx) => {
      const q = exam.questions[idx];
      container.appendChild(buildQuestionCard(q, idx));
    });

    // Pagination bar visibility & state
    const pagBar = $("examPaginationBar");
    if (exam.layout === "single") {
      pagBar.classList.remove("hidden");
      $("paginationStatus").textContent = `Question ${exam.currentIndex + 1} of ${exam.questions.length}`;
      $("prevQuestionBtn").disabled = exam.currentIndex === 0;
      const isLast = exam.currentIndex === exam.questions.length - 1;
      $("nextQuestionBtn").classList.toggle("hidden", isLast);
      $("bottomSubmitBtn").classList.toggle("hidden", !isLast);
    } else {
      pagBar.classList.add("hidden");
    }

    renderEnhancements(container);
  }

  function buildQuestionCard(q, idx) {
    const exam = state.activeExam;
    const isFlagged = Boolean(exam.flagged[q.id]);
    const isPractice = exam.mode === "practice";
    const isChecked = isPractice && Boolean(exam.checked[q.id]);
    const weekLabel = q.week === 10 || q.module === "final" ? "Final Exam" : `Week ${q.week}`;
    const typeLabel = TYPE_LABELS[q.type] || q.type;

    const card = document.createElement("article");
    card.className = `question-card${isFlagged ? " is-flagged" : ""}`;
    card.dataset.qIndex = String(idx);
    card.dataset.qId = q.id;

    // Header
    const header = document.createElement("div");
    header.className = "question-card-header";
    header.innerHTML = `
      <div class="q-header-left">
        <button type="button" class="flag-btn${isFlagged ? " flagged" : ""}" title="${
          isFlagged ? "Unflag question" : "Flag question for review"
        }" aria-pressed="${isFlagged}">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="${
            isFlagged ? "currentColor" : "none"
          }" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
            <line x1="4" y1="22" x2="4" y2="15"></line>
          </svg>
        </button>
        <span class="q-number-title">Question ${idx + 1}</span>
        <span class="q-topic-pill">${escapeHtml(weekLabel)} · ${escapeHtml(q.topic)}</span>
        <span class="badge badge-gray">${escapeHtml(typeLabel)}</span>
      </div>
      <div class="q-header-right">
        <span class="q-points">${q.points || 2} pts</span>
      </div>
    `;

    header.querySelector(".flag-btn").addEventListener("click", () => {
      if (exam.flagged[q.id]) delete exam.flagged[q.id];
      else exam.flagged[q.id] = true;
      saveActiveExam();
      renderExamQuestions();
      renderNavigator();
    });

    // Body
    const body = document.createElement("div");
    body.className = "question-card-body";

    const promptDiv = document.createElement("div");
    promptDiv.className = "q-prompt";
    promptDiv.innerHTML = formatRichText(q.prompt);
    body.appendChild(promptDiv);

    if (q.r_code) {
      body.appendChild(buildCodeBlock(q.r_code, "R Code"));
    }

    // Input controls
    if (q.type === "numerical" || (q.type === "r_code" && !Array.isArray(q.options))) {
      body.appendChild(buildNumericalInput(q, idx));
    } else if (q.type === "multiple_answers") {
      const hint = document.createElement("div");
      hint.className = "multi-hint";
      hint.textContent = "Select all answers that apply.";
      body.appendChild(hint);
      body.appendChild(buildOptionsInput(q, idx, "checkbox"));
    } else {
      body.appendChild(buildOptionsInput(q, idx, "radio"));
    }

    // Practice Mode immediate Check Answer button + inline feedback
    if (isPractice) {
      const checkBar = document.createElement("div");
      checkBar.className = "practice-check-bar";
      const checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = "btn btn-sm btn-secondary";
      checkBtn.textContent = isChecked ? "Hide Answer Feedback" : "Check Answer";
      checkBtn.addEventListener("click", () => {
        if (exam.checked[q.id]) {
          delete exam.checked[q.id];
        } else {
          exam.checked[q.id] = true;
        }
        saveActiveExam();
        renderExamQuestions();
      });
      checkBar.appendChild(checkBtn);
      body.appendChild(checkBar);

      if (isChecked) {
        const grade = gradeQuestion(q, exam.answers[q.id]);
        const fb = document.createElement("div");
        fb.className = "inline-feedback-panel";
        fb.appendChild(buildDetailedFeedback(q, exam.answers[q.id], grade));
        body.appendChild(fb);
      }
    }

    card.appendChild(header);
    card.appendChild(body);
    return card;
  }

  function buildOptionsInput(q, idx, inputType) {
    const exam = state.activeExam;
    const saved = exam.answers[q.id];
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    const list = document.createElement("div");
    list.className = "options-list";

    (q.options || []).forEach((opt, optIdx) => {
      const isSelected =
        inputType === "checkbox"
          ? Array.isArray(saved) && saved.includes(opt.id)
          : saved === opt.id;

      const row = document.createElement("label");
      row.className = `option-row${isSelected ? " selected" : ""}`;

      const input = document.createElement("input");
      input.type = inputType;
      input.name = `q_${q.id}`;
      input.value = opt.id;
      input.checked = isSelected;

      input.addEventListener("change", () => {
        exam.currentIndex = idx;
        if (inputType === "checkbox") {
          const prev = new Set(Array.isArray(exam.answers[q.id]) ? exam.answers[q.id] : []);
          if (input.checked) prev.add(opt.id);
          else prev.delete(opt.id);
          if (prev.size === 0) delete exam.answers[q.id];
          else exam.answers[q.id] = Array.from(prev);
        } else {
          exam.answers[q.id] = opt.id;
        }
        saveActiveExam();
        // Update row highlights without losing focus
        list.querySelectorAll(".option-row").forEach((r) => {
          const inp = r.querySelector("input");
          r.classList.toggle("selected", inp.checked);
        });
        renderNavigator();
        updateExamProgress();
        if (exam.mode === "practice" && exam.checked[q.id]) {
          renderExamQuestions();
        }
      });

      const content = document.createElement("div");
      content.className = "option-content";
      content.innerHTML = `
        <div class="option-label-line">
          <span class="option-letter">${letters[optIdx] || opt.id}.</span>
          <span class="option-text">${formatRichText(opt.text)}</span>
        </div>
      `;

      row.appendChild(input);
      row.appendChild(content);
      list.appendChild(row);
    });

    return list;
  }

  function buildNumericalInput(q, idx) {
    const exam = state.activeExam;
    const saved = exam.answers[q.id] !== undefined ? String(exam.answers[q.id]) : "";
    const tol = typeof q.tolerance === "number" ? q.tolerance : 0.01;

    const wrap = document.createElement("div");
    wrap.className = "numerical-input-box";
    wrap.innerHTML = `
      <label class="setting-label" for="num_${escapeHtml(q.id)}">Enter Your Numerical Answer</label>
      <div class="numerical-input-row">
        <input id="num_${escapeHtml(q.id)}" type="text" inputmode="decimal" class="numerical-input" placeholder="e.g., 12.34" value="${escapeHtml(saved)}" autocomplete="off" />
        ${q.units ? `<span class="numerical-hint">Units: ${escapeHtml(q.units)}</span>` : ""}
      </div>
      <div class="numerical-hint">Accepted rounding tolerance: ±${tol}. Enter a plain number (no commas required).</div>
    `;

    const input = wrap.querySelector("input");
    input.addEventListener("input", () => {
      exam.currentIndex = idx;
      const val = input.value.trim();
      if (val === "") delete exam.answers[q.id];
      else exam.answers[q.id] = val;
      saveActiveExam();
      renderNavigator();
      updateExamProgress();
    });

    return wrap;
  }

  function renderNavigator() {
    const exam = state.activeExam;
    if (!exam) return;

    const grid = $("questionNavGrid");
    grid.innerHTML = "";

    let answeredCount = 0;
    let flaggedCount = 0;

    exam.questions.forEach((q, idx) => {
      const answered = isQuestionAnswered(exam, q.id);
      const flagged = Boolean(exam.flagged[q.id]);
      if (answered) answeredCount++;
      if (flagged) flaggedCount++;

      if (state.navFilter === "flagged" && !flagged) return;
      if (state.navFilter === "unanswered" && answered) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-badge";
      if (answered) btn.classList.add("answered");
      if (flagged) btn.classList.add("flagged");
      if (idx === exam.currentIndex) btn.classList.add("current");
      btn.textContent = String(idx + 1);
      btn.title = `Question ${idx + 1}${answered ? " (Answered)" : " (Unanswered)"}${
        flagged ? " [Flagged]" : ""
      }`;
      btn.addEventListener("click", () => goToQuestion(idx));
      grid.appendChild(btn);
    });

    if (grid.children.length === 0) {
      const empty = document.createElement("div");
      empty.style.gridColumn = "1 / -1";
      empty.style.fontSize = "12.5px";
      empty.style.color = "var(--canvas-text-muted)";
      empty.style.textAlign = "center";
      empty.style.padding = "10px 0";
      empty.textContent = "No questions in this filter.";
      grid.appendChild(empty);
    }

    $("sidebarSummaryLine").textContent = `${answeredCount} of ${exam.questions.length} answered · ${flaggedCount} flagged`;
  }

  function updateExamProgress() {
    const exam = state.activeExam;
    if (!exam) return;
    const answered = countAnswered(exam);
    const total = exam.questions.length;
    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
    $("examProgressText").textContent = `${answered} of ${total} answered`;
    $("examProgressFill").style.width = `${pct}%`;
  }

  function isQuestionAnswered(exam, qId) {
    const val = exam.answers[qId];
    if (val === undefined || val === null) return false;
    if (Array.isArray(val)) return val.length > 0;
    return String(val).trim() !== "";
  }

  function countAnswered(exam) {
    return exam.questions.filter((q) => isQuestionAnswered(exam, q.id)).length;
  }

  // =========================================================================
  // Timer
  // =========================================================================
  function startTimer() {
    stopTimer();
    state.timerHandle = window.setInterval(() => {
      const exam = state.activeExam;
      if (!exam) return;
      exam.elapsedSeconds = (exam.elapsedSeconds || 0) + 1;
      if (exam.mode === "exam" && typeof exam.remainingSeconds === "number") {
        exam.remainingSeconds = Math.max(0, exam.remainingSeconds - 1);
        if (exam.remainingSeconds === 0) {
          saveActiveExam();
          renderTimerDisplay();
          stopTimer();
          finalizeExam(true);
          return;
        }
      }
      saveActiveExam();
      renderTimerDisplay();
    }, 1000);
  }

  function stopTimer() {
    if (state.timerHandle !== null) {
      clearInterval(state.timerHandle);
      state.timerHandle = null;
    }
  }

  function renderTimerDisplay() {
    const exam = state.activeExam;
    if (!exam) return;
    const label = $("timerLabel");
    const display = $("timerDisplay");
    const toggleBtn = $("toggleTimerVisBtn");

    label.textContent = exam.mode === "exam" ? "Time Remaining:" : "Elapsed Time:";
    toggleBtn.textContent = exam.timerHidden ? "Show" : "Hide";
    display.classList.toggle("hidden", exam.timerHidden);

    display.classList.remove("warning", "danger");
    if (exam.mode === "exam" && typeof exam.remainingSeconds === "number") {
      display.textContent = formatDuration(exam.remainingSeconds);
      if (exam.remainingSeconds <= 120) display.classList.add("danger");
      else if (exam.remainingSeconds <= 600) display.classList.add("warning");
    } else {
      display.textContent = formatDuration(exam.elapsedSeconds || 0);
    }
  }

  // =========================================================================
  // Submit & Grading
  // =========================================================================
  function openSubmitModal() {
    const exam = state.activeExam;
    if (!exam) return;
    const total = exam.questions.length;
    const answered = countAnswered(exam);
    const unanswered = total - answered;
    const flagged = Object.keys(exam.flagged || {}).length;

    let msg = `You have answered ${answered} of ${total} questions.`;
    if (unanswered > 0) {
      msg += ` Warning: ${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered.`;
    }
    if (flagged > 0) {
      msg += ` You also have ${flagged} flagged question${flagged === 1 ? "" : "s"} marked for review.`;
    }
    msg += " Ready to submit and view your graded breakdown?";

    $("submitModalMessage").textContent = msg;
    $("submitModal").classList.remove("hidden");
  }

  function closeSubmitModal() {
    $("submitModal").classList.add("hidden");
  }

  function gradeQuestion(q, userAnswer) {
    const maxPoints = Number(q.points) || 2;
    const isAnswered =
      userAnswer !== undefined &&
      userAnswer !== null &&
      (Array.isArray(userAnswer) ? userAnswer.length > 0 : String(userAnswer).trim() !== "");

    if (!isAnswered) {
      return { status: "unanswered", earned: 0, maxPoints, isCorrect: false };
    }

    if (q.type === "numerical" || (q.type === "r_code" && !Array.isArray(q.options))) {
      const cleaned = String(userAnswer).replace(/,/g, "").replace(/%$/, "").trim();
      const parsed = Number(cleaned);
      const target = Number(q.correct_answer);
      const tol = typeof q.tolerance === "number" ? q.tolerance : 0.01;
      const ok = Number.isFinite(parsed) && Math.abs(parsed - target) <= tol + 1e-9;
      return {
        status: ok ? "correct" : "incorrect",
        earned: ok ? maxPoints : 0,
        maxPoints,
        isCorrect: ok,
      };
    }

    if (q.type === "multiple_answers") {
      const expected = new Set(q.correct_option_ids || []);
      const picked = new Set(Array.isArray(userAnswer) ? userAnswer : []);
      let hits = 0;
      let falsePos = 0;
      picked.forEach((id) => {
        if (expected.has(id)) hits++;
        else falsePos++;
      });
      if (hits === expected.size && falsePos === 0) {
        return { status: "correct", earned: maxPoints, maxPoints, isCorrect: true };
      }
      const rawFrac = Math.max(0, (hits - falsePos) / Math.max(1, expected.size));
      const earned = Math.round(rawFrac * maxPoints * 100) / 100;
      return {
        status: earned > 0 ? "partial" : "incorrect",
        earned,
        maxPoints,
        isCorrect: false,
      };
    }

    // Single choice (multiple_choice, true_false, r_code with options)
    const ok = userAnswer === q.correct_option_id;
    return {
      status: ok ? "correct" : "incorrect",
      earned: ok ? maxPoints : 0,
      maxPoints,
      isCorrect: ok,
    };
  }

  function finalizeExam(autoSubmitted) {
    const exam = state.activeExam;
    if (!exam) return;
    stopTimer();

    let earnedPoints = 0;
    let totalPoints = 0;
    let correctCount = 0;
    const perQuestion = {};
    const byModule = {};

    exam.questions.forEach((q) => {
      const g = gradeQuestion(q, exam.answers[q.id]);
      perQuestion[q.id] = g;
      earnedPoints += g.earned;
      totalPoints += g.maxPoints;
      if (g.isCorrect) correctCount++;

      const modKey = q.week === 10 || q.module === "final" ? "Final Exam" : `Week ${q.week}`;
      if (!byModule[modKey]) {
        byModule[modKey] = {
          label: modKey,
          sortOrder: q.week || 99,
          earned: 0,
          total: 0,
          correct: 0,
          count: 0,
        };
      }
      byModule[modKey].earned += g.earned;
      byModule[modKey].total += g.maxPoints;
      if (g.isCorrect) byModule[modKey].correct++;
      byModule[modKey].count++;
    });

    const percent = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 1000) / 10 : 0;

    const completedAttempt = {
      id: exam.id,
      title: exam.title,
      mode: exam.mode,
      moduleLabels: exam.moduleLabels,
      questions: exam.questions,
      answers: exam.answers,
      flagged: exam.flagged,
      startedAt: exam.startedAt,
      submittedAt: Date.now(),
      elapsedSeconds: exam.elapsedSeconds || 0,
      autoSubmitted: Boolean(autoSubmitted),
      earnedPoints: Math.round(earnedPoints * 100) / 100,
      totalPoints,
      correctCount,
      totalQuestions: exam.questions.length,
      percent,
      perQuestion,
      byModule: Object.values(byModule).sort((a, b) => a.sortOrder - b.sortOrder),
    };

    saveAttemptToHistory(completedAttempt);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE);
    state.activeExam = null;

    openReviewScreen(completedAttempt);
  }

  // =========================================================================
  // Graded Review Screen
  // =========================================================================
  function openReviewScreen(attempt) {
    state.reviewAttempt = attempt;
    state.reviewFilter = "all";
    state.showRationales = true;
    $("reviewCardsContainer").classList.remove("rationales-hidden");
    $("toggleAllRationalesBtn").textContent = "Hide Distractor Rationales";

    document.querySelectorAll("[data-review-filter]").forEach((b) =>
      b.classList.toggle("active", b.dataset.reviewFilter === "all")
    );

    $("reviewTitle").textContent = attempt.title;
    $("reviewSubtitle").textContent = attempt.autoSubmitted
      ? "Time expired — exam was automatically submitted."
      : "Review your answers, per-option distractor rationales, mathematical solutions, and R verification code below.";

    const pctEl = $("reviewPercent");
    pctEl.textContent = `${attempt.percent}%`;
    pctEl.className = `score-percent ${
      attempt.percent >= 80 ? "score-high" : attempt.percent >= 60 ? "score-mid" : "score-low"
    }`;

    $("reviewPoints").textContent = `${attempt.earnedPoints} / ${attempt.totalPoints} pts`;
    $("reviewCorrectCount").textContent = `${attempt.correctCount} of ${attempt.totalQuestions} correct`;
    $("reviewTimeElapsed").textContent = formatDuration(attempt.elapsedSeconds);
    $("reviewModeValue").textContent = attempt.mode === "exam" ? "Exam Mode" : "Practice Mode";
    $("reviewFlaggedValue").textContent = String(Object.keys(attempt.flagged || {}).length);
    $("reviewSubmittedAt").textContent = new Date(attempt.submittedAt).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

    // Breakdown bars
    const breakdownList = $("weekBreakdownList");
    breakdownList.innerHTML = "";
    attempt.byModule.forEach((m) => {
      const mPct = m.total > 0 ? Math.round((m.earned / m.total) * 100) : 0;
      const color =
        mPct >= 80 ? "var(--canvas-green)" : mPct >= 60 ? "var(--canvas-amber-flag)" : "var(--canvas-red)";
      const row = document.createElement("div");
      row.className = "breakdown-row";
      row.innerHTML = `
        <div class="breakdown-row-top">
          <span>${escapeHtml(m.label)}</span>
          <span>${m.correct}/${m.count} (${mPct}%)</span>
        </div>
        <div class="breakdown-bar-track">
          <div class="breakdown-bar-fill" style="width: ${mPct}%; background: ${color};"></div>
        </div>
      `;
      breakdownList.appendChild(row);
    });

    // Enable/disable Retake Missed
    const missedCount = attempt.questions.filter((q) => !attempt.perQuestion[q.id]?.isCorrect).length;
    const retakeMissedBtn = $("retakeMissedBtn");
    retakeMissedBtn.disabled = missedCount === 0;
    retakeMissedBtn.textContent =
      missedCount === 0
        ? "Perfect Score — No Missed Questions"
        : `Retake Missed Questions Only (${missedCount})`;

    renderReviewCards();
    showScreen("review");
  }

  function renderReviewCards() {
    const attempt = state.reviewAttempt;
    if (!attempt) return;

    const container = $("reviewCardsContainer");
    container.innerHTML = "";

    let shown = 0;
    attempt.questions.forEach((q, idx) => {
      const grade = attempt.perQuestion[q.id] || gradeQuestion(q, attempt.answers[q.id]);
      const isFlagged = Boolean(attempt.flagged && attempt.flagged[q.id]);

      if (state.reviewFilter === "incorrect" && grade.isCorrect) return;
      if (state.reviewFilter === "correct" && !grade.isCorrect) return;
      if (state.reviewFilter === "flagged" && !isFlagged) return;

      shown++;
      const card = document.createElement("article");
      const statusClass =
        grade.status === "correct"
          ? "status-correct"
          : grade.status === "partial"
          ? "status-partial"
          : "status-incorrect";
      card.className = `review-card ${statusClass}`;

      const badgeHtml =
        grade.status === "correct"
          ? `<span class="badge badge-green">Correct</span>`
          : grade.status === "partial"
          ? `<span class="badge badge-amber">Partial Credit</span>`
          : grade.status === "unanswered"
          ? `<span class="badge badge-gray">Unanswered</span>`
          : `<span class="badge badge-red">Incorrect</span>`;

      const weekLabel = q.week === 10 || q.module === "final" ? "Final Exam" : `Week ${q.week}`;

      const header = document.createElement("div");
      header.className = "question-card-header";
      header.innerHTML = `
        <div class="q-header-left">
          <span class="q-number-title">Question ${idx + 1}</span>
          ${badgeHtml}
          <span class="q-topic-pill">${escapeHtml(weekLabel)} · ${escapeHtml(q.topic)}</span>
          ${isFlagged ? `<span class="badge badge-amber">Flagged</span>` : ""}
        </div>
        <div class="q-header-right">
          <span class="q-points">${grade.earned} / ${grade.maxPoints} pts</span>
        </div>
      `;

      const body = document.createElement("div");
      body.className = "question-card-body";

      const promptDiv = document.createElement("div");
      promptDiv.className = "q-prompt";
      promptDiv.innerHTML = formatRichText(q.prompt);
      body.appendChild(promptDiv);

      if (q.r_code) {
        body.appendChild(buildCodeBlock(q.r_code, "R Code"));
      }

      body.appendChild(buildDetailedFeedback(q, attempt.answers[q.id], grade));

      card.appendChild(header);
      card.appendChild(body);
      container.appendChild(card);
    });

    if (shown === 0) {
      container.innerHTML = `<div class="card"><div class="card-body history-empty">No questions match the current review filter.</div></div>`;
    }

    renderEnhancements(container);
  }

  function buildDetailedFeedback(q, userAnswer, grade) {
    const frag = document.createDocumentFragment();

    // Choice breakdown with per-option distractor rationales
    if (Array.isArray(q.options) && q.options.length > 0) {
      const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const list = document.createElement("div");
      list.className = "options-list";

      const correctIds =
        q.type === "multiple_answers"
          ? new Set(q.correct_option_ids || [])
          : new Set([q.correct_option_id]);
      const userIds =
        q.type === "multiple_answers"
          ? new Set(Array.isArray(userAnswer) ? userAnswer : [])
          : new Set(userAnswer ? [userAnswer] : []);

      q.options.forEach((opt, i) => {
        const isCorrectOpt = correctIds.has(opt.id);
        const isUserOpt = userIds.has(opt.id);

        const row = document.createElement("div");
        row.className = "review-option";
        if (isCorrectOpt) row.classList.add("opt-correct");
        else if (isUserOpt) row.classList.add("opt-wrong-selected");

        const tags = [];
        if (isUserOpt) {
          tags.push(
            `<span class="badge ${isCorrectOpt ? "badge-green" : "badge-red"}">Your Answer</span>`
          );
        }
        if (isCorrectOpt) {
          tags.push(`<span class="badge badge-green">Correct Answer</span>`);
        }

        row.innerHTML = `
          <div class="review-option-top">
            <div class="option-label-line">
              <span class="option-letter">${letters[i] || opt.id}.</span>
              <span class="option-text">${formatRichText(opt.text)}</span>
            </div>
            <div class="review-option-tags">${tags.join("")}</div>
          </div>
          ${
            opt.rationale
              ? `<div class="option-rationale">${formatRichText(opt.rationale)}</div>`
              : ""
          }
        `;
        list.appendChild(row);
      });

      frag.appendChild(list);
    } else {
      // Numerical review box
      const tol = typeof q.tolerance === "number" ? q.tolerance : 0.01;
      const grid = document.createElement("div");
      grid.className = "numerical-review-grid";
      grid.innerHTML = `
        <div class="num-rev-box">
          <div class="num-rev-label">Your Answer</div>
          <div class="num-rev-val">${
            userAnswer !== undefined && String(userAnswer).trim() !== ""
              ? escapeHtml(String(userAnswer))
              : "<em>Unanswered</em>"
          }</div>
        </div>
        <div class="num-rev-box">
          <div class="num-rev-label">Correct Answer (±${tol})</div>
          <div class="num-rev-val">${escapeHtml(String(q.correct_answer))}${
        q.units ? ` ${escapeHtml(q.units)}` : ""
      }</div>
        </div>
      `;
      frag.appendChild(grid);
    }

    // Worked mathematical solution
    if (q.solution) {
      const solBox = document.createElement("div");
      solBox.className = "solution-box";
      solBox.innerHTML = `
        <div class="solution-box-title">Step-by-Step Solution</div>
        <div>${formatRichText(q.solution)}</div>
      `;
      frag.appendChild(solBox);
    }

    // R Verification Code
    if (q.r_solution) {
      frag.appendChild(buildCodeBlock(q.r_solution, "R Verification Code"));
    }

    // Study Guide & Reference Links
    if (Array.isArray(q.references) && q.references.length > 0) {
      const refs = document.createElement("div");
      refs.className = "references-row";
      refs.innerHTML = `<span class="ref-label">References:</span>`;
      q.references.forEach((ref) => {
        const a = document.createElement("a");
        a.className = "ref-badge";
        a.href = ref.url;
        a.target = "_blank";
        a.rel = "noopener";
        a.innerHTML = `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
          </svg>
          <span>${escapeHtml(ref.label)}</span>
        `;
        refs.appendChild(a);
      });
      frag.appendChild(refs);
    }

    return frag;
  }

  function handleRetakeMissed() {
    const attempt = state.reviewAttempt;
    if (!attempt) return;
    const missed = attempt.questions.filter((q) => !attempt.perQuestion[q.id]?.isCorrect);
    if (missed.length === 0) return;

    launchExamSession({
      title: `Missed Questions Drill (${missed.length} Qs)`,
      mode: "practice",
      layout: "single",
      timeLimitSeconds: null,
      questions: shuffleArray(missed.map((q) => prepareQuestion(q, true))),
      moduleLabels: attempt.moduleLabels,
    });
  }

  function handleRetakeSame() {
    const attempt = state.reviewAttempt;
    if (!attempt) return;
    launchExamSession({
      title: attempt.title,
      mode: attempt.mode,
      layout: "single",
      timeLimitSeconds: attempt.mode === "exam" ? Math.max(15, attempt.questions.length * 2) * 60 : null,
      questions: shuffleArray(attempt.questions.map((q) => prepareQuestion(q, true))),
      moduleLabels: attempt.moduleLabels,
    });
  }

  // =========================================================================
  // Attempt History Persistence & JSON Backup
  // =========================================================================
  function getHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAttemptToHistory(attempt) {
    const history = getHistory();
    history.unshift(attempt);
    // Keep up to 25 recent attempts to avoid localStorage bloat
    const trimmed = history.slice(0, 25);
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmed));
    } catch {
      // If quota exceeded, keep fewer attempts
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(trimmed.slice(0, 8)));
    }
  }

  function renderHistory() {
    const container = $("historyContainer");
    const history = getHistory();
    if (history.length === 0) {
      container.className = "history-empty";
      container.textContent =
        "No completed exam attempts yet. Your graded scores and review logs will appear here.";
      return;
    }

    container.className = "history-table-wrap";
    const table = document.createElement("table");
    table.className = "history-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>Date</th>
          <th>Quiz</th>
          <th>Mode</th>
          <th>Score</th>
          <th>Time</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");
    history.forEach((att, idx) => {
      const tr = document.createElement("tr");
      const badgeClass =
        att.percent >= 80 ? "badge-green" : att.percent >= 60 ? "badge-amber" : "badge-red";
      tr.innerHTML = `
        <td>${escapeHtml(
          new Date(att.submittedAt).toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })
        )}</td>
        <td><strong>${escapeHtml(att.title)}</strong></td>
        <td><span class="badge ${att.mode === "exam" ? "badge-blue" : "badge-gray"}">${
        att.mode === "exam" ? "Exam" : "Practice"
      }</span></td>
        <td><span class="badge ${badgeClass}">${att.percent}%</span> (${att.correctCount}/${
        att.totalQuestions
      })</td>
        <td>${formatDuration(att.elapsedSeconds || 0)}</td>
        <td><button type="button" class="btn btn-sm btn-secondary" data-review-idx="${idx}">Review</button></td>
      `;
      tr.querySelector("button").addEventListener("click", () => openReviewScreen(att));
      tbody.appendChild(tr);
    });

    container.innerHTML = "";
    container.appendChild(table);
  }

  function exportHistoryJSON() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "CumulativeStudyGuide Practice Exam",
      activeAttempt: (() => {
        try {
          return JSON.parse(localStorage.getItem(STORAGE_KEYS.ACTIVE) || "null");
        } catch {
          return null;
        }
      })(),
      history: getHistory(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `msds401_practice_exam_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importHistoryJSON(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (Array.isArray(data.history)) {
          localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(data.history.slice(0, 25)));
        }
        if (data.activeAttempt && Array.isArray(data.activeAttempt.questions)) {
          localStorage.setItem(STORAGE_KEYS.ACTIVE, JSON.stringify(data.activeAttempt));
        }
        renderHistory();
        checkResumableAttempt();
        clearGlobalAlert();
      } catch (err) {
        showGlobalAlert(`Invalid JSON backup file: ${err.message}`);
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  }

  // =========================================================================
  // Rich Text, Code Block, KaTeX & Highlight.js Utilities
  // =========================================================================
  function buildCodeBlock(code, label) {
    const wrap = document.createElement("div");
    wrap.className = "code-block-wrap";

    const header = document.createElement("div");
    header.className = "code-block-header";
    header.innerHTML = `<span>${escapeHtml(label)}</span>`;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "copy-code-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(code);
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1500);
      } catch {
        copyBtn.textContent = "Copy failed";
      }
    });
    header.appendChild(copyBtn);

    const pre = document.createElement("pre");
    const codeEl = document.createElement("code");
    codeEl.className = "language-r";
    codeEl.textContent = code;
    pre.appendChild(codeEl);

    wrap.appendChild(header);
    wrap.appendChild(pre);
    return wrap;
  }

  function formatRichText(input) {
    if (input === null || input === undefined) return "";
    let text = String(input);

    // Protect LaTeX display & inline math from markdown formatting
    const mathTokens = [];
    text = text.replace(/\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\n])+?\$/g, (match) => {
      const idx = mathTokens.length;
      mathTokens.push(match);
      return `@@MATH_${idx}@@`;
    });

    // Protect inline code spans
    const codeTokens = [];
    text = text.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml(code)}</code>`);
      return `@@CODE_${idx}@@`;
    });

    // Convert simple markdown tables into HTML tables
    text = convertMarkdownTables(text);

    // Bold & italic
    text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");

    // Line breaks (preserving existing HTML tags like <br> or <table>)
    text = text.replace(/\n{2,}/g, "<br><br>").replace(/\n/g, "<br>");

    // Restore code & math tokens
    text = text.replace(/@@CODE_(\d+)@@/g, (_, i) => codeTokens[Number(i)]);
    text = text.replace(/@@MATH_(\d+)@@/g, (_, i) => mathTokens[Number(i)]);

    return text;
  }

  function convertMarkdownTables(text) {
    const lines = text.split("\n");
    const out = [];
    let i = 0;

    while (i < lines.length) {
      if (
        lines[i].trim().startsWith("|") &&
        i + 1 < lines.length &&
        /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())
      ) {
        const headerCells = splitTableRow(lines[i]);
        i += 2;
        const bodyRows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          bodyRows.push(splitTableRow(lines[i]));
          i++;
        }
        let html = `<table class="q-table"><thead><tr>`;
        headerCells.forEach((c) => {
          html += `<th>${c}</th>`;
        });
        html += `</tr></thead><tbody>`;
        bodyRows.forEach((row) => {
          html += `<tr>`;
          row.forEach((c) => {
            html += `<td>${c}</td>`;
          });
          html += `</tr>`;
        });
        html += `</tbody></table>`;
        out.push(html);
      } else {
        out.push(lines[i]);
        i++;
      }
    }
    return out.join("\n");
  }

  function splitTableRow(line) {
    return line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());
  }

  function renderEnhancements(rootEl) {
    // KaTeX auto-render
    const runMath = () => {
      if (typeof window.renderMathInElement === "function") {
        window.renderMathInElement(rootEl, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
            { left: "\\(", right: "\\)", display: false },
            { left: "\\[", right: "\\]", display: true },
          ],
          throwOnError: false,
        });
      }
    };

    const runCode = () => {
      if (window.hljs && typeof window.hljs.highlightElement === "function") {
        rootEl.querySelectorAll("pre code.language-r").forEach((block) => {
          if (!block.dataset.highlighted) {
            window.hljs.highlightElement(block);
          }
        });
      }
    };

    runMath();
    runCode();

    // Retry briefly in case CDN defer scripts finish right after DOMContentLoaded
    if (typeof window.renderMathInElement !== "function" || !window.hljs) {
      setTimeout(() => {
        runMath();
        runCode();
      }, 350);
    }
  }

  function formatDuration(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
})();
