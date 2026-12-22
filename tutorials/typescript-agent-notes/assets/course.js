(() => {
  'use strict';
  const config = JSON.parse(document.getElementById('course-data').textContent);
  const root = document.documentElement;
  const units = new Map(config.units.map((unit) => [unit.id, unit]));
  const learning = config.units.filter((unit) => unit.learning);
  const storageKey = 'html-course:' + config.id + ':v1';
  const reloadKey = storageKey + ':reload';
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const pages = $$('[data-page]');
  const pageById = new Map(pages.map((page) => [page.dataset.page, page]));
  const quizzes = $$('form[data-quiz]');
  const quizIds = new Set(quizzes.map((quiz) => quiz.dataset.quizId));
  const modes = config.languages.length > 1 ? [...config.languages, 'parallel'] : config.languages;
  const validPlace = (value) => typeof value?.anchor === 'string' && Number.isFinite(value.offset) ? value : null;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch { /* Storage is optional. */ }
  let reloadPlace = null;
  try { reloadPlace = validPlace(JSON.parse(sessionStorage.getItem(reloadKey) || 'null')); } catch { /* Storage is optional. */ }
  const state = {
    language: modes.includes(saved.language) ? saved.language : config.defaultLanguage,
    theme: ['system', 'light', 'dark'].includes(saved.theme) ? saved.theme : 'system',
    last: learning.some((unit) => unit.id === saved.last) ? saved.last : null,
    place: validPlace(saved.place),
    completed: Array.isArray(saved.completed) ? [...new Set(saved.completed.filter((id) => learning.some((unit) => unit.id === id)))] : [],
    scores: Object.fromEntries(Object.entries(saved.scores ?? {}).filter(([id, entry]) => quizIds.has(id) &&
      Number.isInteger(entry?.correct) && Number.isInteger(entry?.total) && entry.total > 0 && entry.correct >= 0 && entry.correct <= entry.total)),
  };
  let activePage = null;
  const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* Keep the current in-memory session usable. */ } };
  const saveReloadPlace = () => {
    try {
      if (reloadPlace) sessionStorage.setItem(reloadKey, JSON.stringify(reloadPlace));
      else sessionStorage.removeItem(reloadKey);
    } catch { /* Keep the current in-memory session usable. */ }
  };
  const locale = () => state.language === 'parallel' ? config.defaultLanguage : state.language;
  const word = (key) => config.words[locale()][key];
  const title = (value) => value?.[locale()] ?? value?.[config.defaultLanguage] ?? Object.values(value ?? {})[0] ?? '';
  const unitTitle = (unit) => {
    if (!unit.number) return title(unit.title);
    const lesson = locale() === 'zh' ? '第 ' + unit.number + ' 课' : word('lesson') + ' ' + unit.number;
    return lesson + ' · ' + title(unit.title);
  };
  const pageTitle = (page) => page.dataset['title' + (locale() === 'en' ? 'En' : 'Zh')] ?? page.dataset.titleEn ?? page.dataset.titleZh ?? '';
  const setText = (node, text) => { if (node) node.textContent = text; };

  const outline = $('#outline');
  const outlineToggle = $('#outline-toggle');
  const narrow = matchMedia('(max-width: 900px)');
  const compactToc = matchMedia('(max-width: 1200px), (orientation: portrait)');
  const tocOpen = $('#page-toc-open');
  const tocDialog = $('#page-toc-dialog');
  const tocLinks = $('#page-toc-links');
  let tocNavigating = false;
  // Scroll just the navigation panel. Moving the document loses the reader's place.
  function revealInRail(rail, current) {
    if (!current?.getClientRects().length) return;
    const bounds = rail.getBoundingClientRect();
    const item = current.getBoundingClientRect();
    if (item.top < bounds.top) rail.scrollTop += item.top - bounds.top - 8;
    else if (item.bottom > bounds.bottom) rail.scrollTop += item.bottom - bounds.bottom + 8;
  }
  function revealLesson() {
    if (!outline.hidden) revealInRail(outline, $('[aria-current="page"]', outline));
  }
  new ResizeObserver(revealLesson).observe(outline);
  const setExpanded = (group, open) => {
    const button = $('.toc-disclosure', group);
    button.hidden = false;
    button.setAttribute('aria-expanded', String(open));
    $('.toc-children', group).hidden = !open;
  };
  for (const group of $$('.toc-group')) setExpanded(group, false);
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.toc-disclosure');
    if (button) setExpanded(button.closest('.toc-group'), button.getAttribute('aria-expanded') !== 'true');
  });
  tocOpen.addEventListener('click', () => {
    if (!activePage || !compactToc.matches) return;
    updateToc();
    tocLinks.replaceChildren(...$$('.page-toc nav > *', activePage).map((item) => item.cloneNode(true)));
    if (!tocLinks.children.length) return;
    tocDialog.showModal();
    tocOpen.setAttribute('aria-expanded', 'true');
    const link = $('[aria-current="location"]', tocLinks) ?? $$('a', tocLinks).find((item) => item.getClientRects().length);
    const group = link?.closest('.toc-group');
    if (group) setExpanded(group, true);
    link?.focus({ preventScroll: true });
    revealInRail(tocLinks, link);
  });
  $('#page-toc-close').addEventListener('click', () => tocDialog.close());
  tocDialog.addEventListener('close', () => {
    tocOpen.setAttribute('aria-expanded', 'false');
    if (!tocNavigating && !$('#search-dialog').open) {
      if (compactToc.matches && !tocOpen.hidden) tocOpen.focus({ preventScroll: true });
      else if (activePage) {
        const rail = $('.page-toc details', activePage);
        if (rail) rail.open = true;
        ($('.page-toc [aria-current="location"]', activePage) ?? $('.page-toc a', activePage))?.focus({ preventScroll: true });
      }
    }
    tocNavigating = false;
  });
  tocDialog.addEventListener('click', (event) => {
    if (event.target.closest('a[href^="#"]') && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      tocNavigating = true;
      tocDialog.close();
    } else if (event.target === tocDialog) {
      const bounds = tocDialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) tocDialog.close();
    }
  });
  compactToc.addEventListener('change', () => {
    if (!compactToc.matches && tocDialog.open) tocDialog.close();
  });
  function showOutline(open) {
    outline.hidden = !open;
    outlineToggle.setAttribute('aria-expanded', String(open));
    root.dataset.outline = open ? 'open' : 'closed';
  }
  showOutline(!narrow.matches);
  outlineToggle.addEventListener('click', () => showOutline(outline.hidden));
  narrow.addEventListener('change', () => showOutline(!narrow.matches));
  const appbar = $('.app-bar');
  new ResizeObserver(() => root.style.setProperty('--appbar-height', appbar.offsetHeight + 'px')).observe(appbar);

  const copyButtons = [];
  const codeRoles = { read: 'codeRead', example: 'codeExample', practice: 'codePractice', solution: 'codeSolution' };
  const codeActions = { append: 'codeAppend', create: 'codeCreate', 'replace-file': 'codeReplaceFile', 'replace-part': 'codeReplacePart' };
  function uiWord(key) {
    const element = document.createElement('span');
    for (const lang of ['en', 'zh']) {
      const span = document.createElement('span');
      span.dataset.uiText = lang;
      span.lang = lang === 'zh' ? 'zh-CN' : 'en';
      span.textContent = config.words[lang][key];
      element.append(span);
    }
    return element;
  }
  function updateCopyLabel(button) {
    button.setAttribute('aria-label', word('copy'));
    button.title = word(button.dataset.copyState);
  }
  function setCopyState(button, state) {
    button.dataset.copyState = state;
    button.innerHTML = config.copyIcons[state === 'copied' ? 'copied' : 'copy'];
    updateCopyLabel(button);
  }
  function bindCopy(button, code, frame, status) {
    copyButtons.push(button);
    setCopyState(button, 'copy');
    button.hidden = false;
    let timer;
    button.addEventListener('click', async () => {
      let success = false;
      const text = button.dataset.copyText ?? code.textContent;
      try { await navigator.clipboard.writeText(text); success = true; }
      catch {
        const previous = document.activeElement;
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('readonly', '');
        field.className = 'clipboard-fallback';
        frame.append(field);
        field.select();
        try { success = document.execCommand('copy'); } catch { /* Manual selection stays available. */ }
        field.remove();
        previous?.focus({ preventScroll: true });
      }
      clearTimeout(timer);
      setCopyState(button, success ? 'copied' : 'copyFailed');
      status.textContent = word(success ? 'copied' : 'copyFailed');
      if (!success) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      timer = setTimeout(() => setCopyState(button, 'copy'), 1800);
    });
  }
  for (const pre of $$('.reading-body pre')) {
    const code = pre.querySelector('code');
    if (!code) continue;
    const role = code.dataset.codeRole || 'read';
    const frame = document.createElement('div');
    frame.className = 'code-frame';
    frame.dataset.codeRole = role;
    if (pre.id) {
      frame.id = pre.id;
      pre.removeAttribute('id');
    }
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const meta = document.createElement('div');
    meta.className = 'code-meta';
    const intent = document.createElement('span');
    intent.className = 'code-intent';
    intent.append(uiWord(role === 'command' ? (code.dataset.commandLocation === 'exercise' ? 'exerciseTerminal' : 'courseTerminal') : codeRoles[role]));
    if (code.dataset.practiceFile) {
      const action = document.createElement('span');
      action.className = 'code-action';
      action.append(uiWord(codeActions[code.dataset.codeAction]));
      intent.append(action);
      const target = document.createElement('span');
      target.className = 'code-target';
      target.textContent = code.dataset.practiceFile;
      if (code.dataset.codeAction === 'replace-part' && code.dataset.part) {
        const previous = code.dataset.previousPart;
        const part = document.createElement(previous ? 'a' : 'span');
        part.className = 'code-part';
        part.textContent = code.dataset.previousLabel || code.dataset.partLabel || code.dataset.part;
        if (previous) {
          part.href = '#' + previous;
          for (const lang of ['en', 'zh']) {
            part.setAttribute('data-label-' + lang, config.words[lang].previousPart + ' · ' + part.textContent);
          }
        }
        target.append(part);
      }
      meta.append(intent, target);
    } else {
      meta.append(intent);
      const language = [...code.classList].find((name) => name.startsWith('language-'))?.slice(9) ?? pre.dataset.language;
      if (language && role !== 'command') {
        const lang = document.createElement('span');
        lang.className = 'code-language';
        lang.textContent = language;
        meta.append(lang);
      }
    }
    toolbar.append(meta);
    pre.before(frame);
    frame.append(toolbar, pre);
    if (['practice', 'example', 'command'].includes(role)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'copy-button';
      const status = document.createElement('span');
      status.className = 'sr-only';
      status.setAttribute('role', 'status');
      toolbar.append(button, status);
      bindCopy(button, code, frame, status);
    }
  }
  for (const button of $$('[data-copy-text]')) {
    const row = button.closest('.check-row');
    bindCopy(button, $('code', row), row, $('[role=status]', row));
  }

  for (const table of $$('.reading-body table')) {
    const wrapper = document.createElement('div');
    wrapper.className = 'table-wrap';
    wrapper.tabIndex = 0;
    wrapper.setAttribute('role', 'region');
    wrapper.dataset.labelEn = config.words.en.scrollTable;
    wrapper.dataset.labelZh = config.words.zh.scrollTable;
    table.before(wrapper);
    wrapper.append(table);
  }

  for (const example of $$('.language-example')) {
    const controls = $('.language-controls', example);
    const buttons = $$('[data-language]', controls ?? example);
    const panels = $$('[data-code-language]', example);
    if (!controls || !buttons.length || !panels.length) continue;
    function selectCode(language) {
      for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.language === language));
      for (const panel of panels) panel.hidden = panel.dataset.codeLanguage !== language;
    }
    for (const button of buttons) button.addEventListener('click', () => selectCode(button.dataset.language));
    controls.hidden = false;
    selectCode(buttons[0].dataset.language);
  }

  for (const quiz of quizzes) {
    const controls = document.createElement('div');
    controls.className = 'quiz-controls';
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'button button-tonal';
    submit.dataset.quizSubmit = '';
    const feedback = document.createElement('output');
    feedback.className = 'quiz-result';
    feedback.dataset.quizResult = '';
    feedback.setAttribute('aria-live', 'polite');
    const previous = document.createElement('p');
    previous.className = 'quiz-previous';
    previous.dataset.quizPrevious = '';
    controls.append(submit, feedback);
    quiz.append(controls, previous);
    for (const question of $$('fieldset[data-question]', quiz)) {
      const result = document.createElement('p');
      result.className = 'question-result';
      result.hidden = true;
      question.append(result);
    }
    quiz.addEventListener('submit', (event) => {
      event.preventDefault();
      const questions = $$('fieldset[data-question]', quiz);
      const selected = questions.map((question) => $('input[type=radio]:checked', question));
      if (selected.some((option) => !option)) {
        feedback.textContent = word('checkFirst');
        selected.indexOf(null) >= 0 && $('input[type=radio]', questions[selected.indexOf(null)]).focus();
        return;
      }
      const score = { correct: 0, total: questions.length };
      questions.forEach((question, index) => {
        const correct = selected[index].hasAttribute('data-correct');
        if (correct) score.correct++;
        question.dataset.result = correct ? 'correct' : 'incorrect';
        const result = $('.question-result', question);
        result.hidden = false;
        const explanation = question.dataset[correct ? 'correctFeedback' : 'incorrectFeedback'];
        result.textContent = word(correct ? 'correct' : 'incorrect') + (explanation ? ' · ' + explanation : '');
        for (const detail of $$('[data-explanation]', question)) detail.hidden = false;
      });
      state.scores[quiz.dataset.quizId] = score;
      feedback.textContent = `${score.correct} / ${score.total}`;
      save();
      updateQuizPrevious();
    });
    quiz.addEventListener('change', (event) => {
      if (!event.target.matches('input[type=radio]')) return;
      const question = event.target.closest('fieldset');
      delete question.dataset.result;
      $('.question-result', question).hidden = true;
      for (const detail of $$('[data-explanation]', question)) detail.hidden = true;
      feedback.textContent = '';
    });
  }

  function updateQuizPrevious() {
    for (const quiz of quizzes) {
      const score = state.scores[quiz.dataset.quizId];
      const node = $('[data-quiz-previous]', quiz);
      node.hidden = !score;
      node.textContent = score ? `${word('score')}: ${score.correct} / ${score.total}` : '';
    }
  }

  function updateProgress() {
    const completed = new Set(state.completed);
    for (const node of $$('[data-completed-count]')) node.textContent = completed.size;
    for (const progress of $$('[data-progress]')) progress.value = completed.size;
    for (const module of config.modules) {
      const count = module.units.filter((id) => completed.has(id)).length;
      for (const node of $$('[data-module-count]')) if (node.dataset.moduleCount === module.id) node.textContent = count;
    }
    for (const link of $$('[data-unit-link]')) {
      const done = completed.has(link.dataset.unitLink);
      link.dataset.completed = String(done);
      if (done) link.setAttribute('aria-label', unitTitle(units.get(link.dataset.unitLink)) + ' · ' + word('marked'));
      else link.removeAttribute('aria-label');
    }
    for (const button of $$('[data-toggle-complete]')) {
      const done = completed.has(button.dataset.toggleComplete);
      button.setAttribute('aria-pressed', String(done));
      setText($('[data-mark-label]', button), word(done ? 'marked' : 'mark'));
    }
    const next = learning.find((unit) => !completed.has(unit.id));
    const last = units.get(state.last);
    const target = (last && !completed.has(last.id) ? last : next) ?? learning[0];
    const resume = $('[data-resume]');
    const savedTarget = next && target === last && placeTarget(target.id);
    resume.href = '#' + (savedTarget?.id || 'unit-' + target.id);
    setText($('[data-resume-title]'), next ? unitTitle(target) : word('allDone'));
    setText($('[data-resume-label]'), next ? word(state.last || completed.size ? 'resume' : 'start') : word('review'));
    updateQuizPrevious();
  }

  for (const button of $$('[data-toggle-complete]')) {
    button.addEventListener('click', () => {
      const id = button.dataset.toggleComplete;
      state.completed = state.completed.includes(id) ? state.completed.filter((entry) => entry !== id) : [...state.completed, id];
      save();
      updateProgress();
    });
  }

  function updateLanguage() {
    root.dataset.language = state.language;
    root.dataset.uiLang = locale();
    root.lang = locale() === 'zh' ? 'zh-CN' : 'en';
    for (const node of $$('[data-label-en]')) {
      node.setAttribute('aria-label', node.dataset[locale() === 'en' ? 'labelEn' : 'labelZh']);
      if (node.classList.contains('code-part')) node.title = node.getAttribute('aria-label');
    }
    for (const link of $$('.toc-children a[data-href-en]')) link.setAttribute('href', link.getAttribute('data-href-' + locale()));
    for (const option of $$('option[data-text-en]')) option.textContent = option.dataset[locale() === 'en' ? 'textEn' : 'textZh'];
    const language = $('#language');
    if (language) language.value = state.language;
    $('#search-query').placeholder = word('searchPlaceholder');
    for (const button of copyButtons) updateCopyLabel(button);
    for (const button of $$('[data-quiz-submit]')) button.textContent = word('checkAnswers');
    for (const question of $$('[data-result]')) {
      const correct = question.dataset.result === 'correct';
      const explanation = question.dataset[correct ? 'correctFeedback' : 'incorrectFeedback'];
      setText($('.question-result', question), word(correct ? 'correct' : 'incorrect') + (explanation ? ' · ' + explanation : ''));
    }
    if (activePage && activePage.dataset.page !== 'overview') document.title = unitTitle(units.get(activePage.dataset.page)) + ' · ' + courseTitle();
    else document.title = courseTitle();
    updateProgress();
  }

  function courseTitle() {
    return $('.wordmark [data-ui-text="' + locale() + '"]')?.textContent || $('.wordmark').textContent.trim();
  }

  $('#language')?.addEventListener('change', (event) => {
    const link = activePage && $('.page-toc [aria-current="location"]', activePage);
    const before = linkTarget(link);
    const delta = before ? readingLine() - before.getBoundingClientRect().top : 0;
    state.language = event.target.value;
    save();
    updateLanguage();
    const after = linkTarget(link);
    if (after?.getClientRects().length && delta >= -4) {
      scrollToPosition(after, delta);
      const hashTarget = targetFromHash();
      if (hashTarget === before || !hashTarget.getClientRects().length) history.replaceState(null, '', link.hash);
    }
    revealLesson();
    updateToc(true);
  });
  const theme = $('#theme');
  theme.value = state.theme;
  root.dataset.theme = state.theme;
  theme.addEventListener('change', () => { state.theme = theme.value; root.dataset.theme = state.theme; save(); });

  function targetFromHash() {
    try {
      const id = decodeURIComponent(location.hash.slice(1));
      if (id.includes('--match-')) searchEntries();
      return document.getElementById(id) || $('#overview');
    }
    catch { return $('#overview'); }
  }

  function reveal(target) {
    if (target.closest('[data-search="exclude"], [data-explanation]')) return;
    if (target.tagName === 'DETAILS') target.open = true;
    const panel = target.closest('[data-code-language]');
    if (panel?.hidden) {
      const example = panel.closest('.language-example');
      const button = $$('[data-language]', example).find((entry) => entry.dataset.language === panel.dataset.codeLanguage);
      button?.click();
    }
    for (let parent = target.parentElement; parent; parent = parent.parentElement) {
      if (parent.tagName === 'DETAILS') parent.open = true;
    }
    const reading = target.closest('[data-reading-lang]');
    if (reading && !reading.hasAttribute('data-source-only') && state.language !== 'parallel' && reading.dataset.readingLang !== state.language) {
      state.language = reading.dataset.readingLang;
      updateLanguage(); save();
    }
  }

  function placeTarget(id, candidate = state.place) {
    const anchor = candidate?.anchor;
    const element = anchor && document.getElementById(anchor);
    if (!element || element.closest('[data-page]') !== pageById.get(id)) return null;
    if (element.closest('details, [data-search="exclude"], [data-explanation]')) return null;
    const column = element.closest('[data-reading-lang]:not([data-source-only])');
    if (column && state.language !== 'parallel' && column.dataset.readingLang !== state.language) {
      const peer = $$('.toc-children a', pageById.get(id)).find((link) =>
        link.getAttribute('data-href-' + column.dataset.readingLang) === '#' + anchor);
      return linkTarget(peer) || null;
    }
    return element;
  }

  function linkTarget(link) {
    return link && document.getElementById(decodeURIComponent(link.hash.slice(1)));
  }

  const readingLine = () => appbar.offsetHeight + 22;
  let saving;
  function rememberPosition(target) {
    if (!activePage || activePage.id === 'overview') return;
    if (targetFromHash().closest('[data-page]') !== activePage) return;
    const position = target && target.getBoundingClientRect().top;
    const usePage = !target || position > readingLine() + 4 || scrollY <= 1;
    const currentPlace = {
      anchor: usePage ? activePage.id : target.id,
      offset: Math.round(usePage ? scrollY : readingLine() - position),
      hash: location.hash,
    };
    reloadPlace = currentPlace;
    const updateLearningPlace = activePage.dataset.page === state.last;
    if (updateLearningPlace) state.place = currentPlace;
    clearTimeout(saving);
    saving = setTimeout(() => {
      saveReloadPlace();
      if (updateLearningPlace) save();
    }, 180);
  }
  function persistOnHide() {
    if (!routing && activePage && activePage.id !== 'overview') {
      scrolling = false;
      updateToc();
    }
    clearTimeout(saving);
    saveReloadPlace();
    save();
  }
  window.addEventListener('pagehide', persistOnHide);

  function scrollToPosition(target, offset = 0) {
    const page = target.matches('[data-page]');
    const top = page ? 0 : scrollY + target.getBoundingClientRect().top - readingLine();
    window.scrollTo({ top: top + offset, behavior: 'instant' });
  }

  function updateToc(recenter = false) {
    if (!activePage || activePage.id === 'overview') return;
    const rail = $('.page-toc', activePage);
    if (!rail) {
      rememberPosition(null);
      return;
    }
    const links = $$('nav a', rail);
    const limit = readingLine() + 4;
    let current, best = -Infinity;
    for (const link of links) {
      const target = linkTarget(link);
      if (!target?.getClientRects().length) continue;
      const top = target.getBoundingClientRect().top;
      current ??= link;
      if (top <= limit && top >= best) {
        current = link;
        best = top;
      }
    }
    const previous = $('[aria-current="location"]', rail);
    if (recenter || previous !== current) {
      previous?.removeAttribute('aria-current');
      current?.setAttribute('aria-current', 'location');
      const group = current?.closest('.toc-group');
      if (recenter || group !== previous?.closest('.toc-group')) {
        for (const item of $$('.toc-group', rail)) setExpanded(item, item === group);
      }
      if (!compactToc.matches) revealInRail(rail, current);
    }
    rememberPosition(linkTarget(current));
  }

  let scrolling = false;
  let routing = false;
  function onScroll() {
    if (scrolling || routing) return;
    scrolling = true;
    requestAnimationFrame(() => {
      if (!routing) updateToc();
      scrolling = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  let navigationId = 0;
  function route({ focus = false, scroll = true, resume = false, reload = false, defer = false } = {}) {
    const target = targetFromHash();
    const page = target.closest('[data-page]') ?? $('#overview');
    const changed = activePage !== page;
    const id = page.dataset.page;
    const unit = units.get(id);
    let savedPlace = null;
    if (reload) {
      if (reloadPlace?.hash === location.hash && placeTarget(id, reloadPlace)) savedPlace = reloadPlace;
      else if (id === state.last && state.place?.hash === location.hash && placeTarget(id, state.place)) savedPlace = state.place;
    } else if (resume && id === state.last && placeTarget(id, state.place)) {
      savedPlace = state.place;
    }
    const place = savedPlace ? placeTarget(id, savedPlace) : null;
    const offset = place ? savedPlace.offset : 0;
    const navigation = ++navigationId;
    routing = true;
    activePage = page;
    for (const candidate of pages) candidate.hidden = candidate !== page;
    if (!place) {
      reloadPlace = null;
      saveReloadPlace();
    }
    if (unit?.learning && changed) {
      if (state.last !== id) state.place = null;
      state.last = id;
      save();
    }
    for (const link of $$('[data-unit-link], [data-overview-link]')) {
      const current = link.dataset.unitLink === id || (id === 'overview' && link.hasAttribute('data-overview-link'));
      if (current) {
        link.setAttribute('aria-current', 'page');
        if (link.closest('#outline')) link.closest('details')?.setAttribute('open', '');
      } else link.removeAttribute('aria-current');
    }
    if (changed && narrow.matches) showOutline(false);
    tocOpen.hidden = !$('.page-toc nav', page);
    if (changed && tocDialog.open) {
      tocNavigating = true;
      tocDialog.close();
    }
    if (place && target.closest('details, [data-code-language]')) reveal(target);
    const protectedBlock = target.closest('details[data-search="exclude"], [data-explanation]');
    const destination = place || protectedBlock?.closest('details, [data-question]') || target;
    reveal(destination);
    updateLanguage();
    const finish = () => {
      if (navigation !== navigationId) return;
      if (changed) revealLesson();
      if (scroll) scrollToPosition(destination, offset);
      if (focus) {
        if (!destination.hasAttribute('tabindex')) destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
      }
      routing = false;
      updateToc(true);
    };
    if (defer) requestAnimationFrame(finish);
    else finish();
  }

  window.addEventListener('hashchange', () => route({ focus: true }));
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self') ||
      event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.hash === '#content') {
      event.preventDefault();
      $('#content').focus({ preventScroll: true });
      $('#content').scrollIntoView();
      return;
    }
    if (link.closest('#outline') && narrow.matches) showOutline(false);
    event.preventDefault();
    const origin = link.closest('.code-part')?.closest('.code-frame[id]');
    if (origin) history.replaceState(null, '', '#' + encodeURIComponent(origin.id));
    if (link.hash !== location.hash) history.pushState(null, '', link.hash);
    route({ focus: true, resume: link.hasAttribute('data-resume') });
  });

  const dialog = $('#search-dialog');
  const searchOpen = $('#search-open');
  const query = $('#search-query');
  const results = $('#search-results');
  const searchStatus = $('#search-status');
  let entries;
  let searchNavigating = false;
  const normalize = (text) => text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
  // Stable when an unrelated paragraph is added before a result.
  function textKey(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash, 31) + text.charCodeAt(i) | 0;
    return (hash >>> 0).toString(36);
  }
  const excluded = '[data-search="exclude"], [data-explanation], .quiz-controls, .quiz-previous, .question-result, .code-toolbar, [data-code-role="solution"], [data-question] label';
  function searchEntries() {
    if (entries) return entries;
    entries = [];
    for (const unit of config.units) {
      const page = pageById.get(unit.id);
      for (const [lang, text] of Object.entries(unit.title)) {
        entries.push({ unit, section: page, node: page, target: page, text: normalize(text), lang, priority: 2 });
      }
      for (const section of $$('.reading-section', page)) {
        const headings = new Map();
        for (const column of $$('.reading-column, .shared-block', section)) {
          const lang = column.dataset.readingLang || null;
          const nodes = $$('h2, h3, h4, h5, p, li, pre, td, th, dt, dd, summary, legend, label, figcaption', column);
          for (const node of nodes.length ? nodes : [column]) {
            if (node.closest(excluded) || node.querySelector(excluded)) continue;
            const text = normalize(node.textContent);
            if (!text) continue;
            if (node.matches('h2, h3')) headings.set(lang, node);
            const example = node.matches('pre') && $('code[data-example]', node)?.dataset.example;
            const target = node.closest('.code-frame') || node;
            if (!target.id) {
              const name = example ? 'example-' + example : textKey(text);
              const base = section.id + '--match-' + (lang || 'shared') + '-' + name;
              let id = base;
              for (let n = 2; document.getElementById(id); n++) id = base + '-' + n;
              target.id = id;
            }
            entries.push({ unit, section, node, target, headings: Object.fromEntries(headings), text, lang, example, priority: /^H[2-5]$/.test(node.tagName) ? 1 : 0 });
          }
        }
      }
    }
    return entries;
  }

  function runSearch() {
    results.replaceChildren();
    const terms = normalize(query.value).split(' ').filter(Boolean);
    if (!terms.length) { searchStatus.textContent = word('searchEmpty'); return; }
    const seen = new Set();
    const rank = (entry) => entry.example && normalize(entry.example) === terms[0] ? 3 : entry.priority;
    const matches = searchEntries().filter((entry) => terms.every((term) => entry.text.includes(term)))
      .sort((a, b) => rank(b) - rank(a) || (b.lang === locale()) - (a.lang === locale()))
      .filter((entry) => {
        const key = entry.section.id;
        if (seen.has(key)) return false;
        seen.add(key); return true;
      }).slice(0, 40);
    searchStatus.textContent = matches.length ? '' : word('noResults');
    for (const { unit, section, node, target, headings, text, lang } of matches) {
      const link = document.createElement('a');
      link.href = '#' + encodeURIComponent(target.id);
      link.className = 'search-result';
      const heading = document.createElement('strong');
      const context = headings?.[lang || locale()]?.textContent?.trim() || pageTitle(section);
      heading.textContent = unitTitle(unit) + (context && section !== pageById.get(unit.id) ? ' · ' + context : '');
      const excerpt = document.createElement('span');
      const source = node === section && section.dataset.page ? (unit.title[lang] ?? title(unit.title)) : node.textContent.replace(/\s+/g, ' ').trim();
      const position = Math.max(0, text.indexOf(terms[0]) - 55);
      excerpt.textContent = (position ? '…' : '') + source.slice(position, position + 180) + (source.length > position + 180 ? '…' : '');
      link.append(heading, excerpt);
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        searchNavigating = true;
        dialog.close();
        if (lang && state.language !== 'parallel' && state.language !== lang && modes.includes(lang) && !node.closest('[data-source-only]')) {
          state.language = lang; save(); updateLanguage();
        }
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        route({ focus: true });
      });
      results.append(link);
    }
  }
  function openSearch() { if (tocDialog.open) tocDialog.close(); if (!dialog.open) dialog.showModal(); runSearch(); query.focus(); }
  searchOpen.addEventListener('click', openSearch);
  $('#search-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { if (!searchNavigating) searchOpen.focus({ preventScroll: true }); searchNavigating = false; });
  query.addEventListener('input', runSearch);
  document.addEventListener('keydown', (event) => {
    if (dialog.open && event.key === 'Escape') { event.preventDefault(); dialog.close(); return; }
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
      event.preventDefault(); openSearch();
    }
  });

  root.dataset.enhanced = '';
  let printDisclosures = [];
  window.addEventListener('beforeprint', () => {
    if (printDisclosures.length) return;
    printDisclosures = activePage ? $$('details', activePage).filter((detail) => !detail.open) : [];
    for (const detail of printDisclosures) detail.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const detail of printDisclosures) detail.open = false;
    printDisclosures = [];
  });
  updateLanguage();
  const reloading = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  route({ scroll: Boolean(location.hash), reload: reloading, defer: true });
})();
