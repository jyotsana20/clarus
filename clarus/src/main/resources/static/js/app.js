(() => {
  'use strict';

  const API = '/api/decisions';
  const LABEL = { PENDING: 'Thinking', DECIDED: 'Decided', REVIEWED: 'Reviewed', REVERSED: 'Reversed' };
  const RATING_TEXT = ['', 'Poor', 'Not great', 'Okay', 'Good', 'Great'];

  const state = { page: 0, size: 9, status: '', category: '', keyword: '' };
  const cache = new Map();          // id -> decision (current page)
  const categories = new Set();
  let editingId = null;
  let reviewId = null;
  let deleteId = null;
  let detailId = null;
  let rating = 0;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* ---------- helpers ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const todayIso = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local time

  function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function toast(msg, isError = false) {
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' error' : '');
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  async function api(path = '', options = {}) {
    const res = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (res.status === 204) return null;
    let body = null;
    try { body = await res.json(); } catch (_) { /* no body */ }
    if (!res.ok) {
      const err = new Error((body && body.message) || 'Request failed');
      err.status = res.status;
      err.details = body && body.details;
      throw err;
    }
    return body;
  }

  function showErrors(box, err) {
    box.hidden = false;
    if (err.details && typeof err.details === 'object') {
      box.innerHTML = '<b>Please fix:</b><ul>' +
        Object.values(err.details).map((m) => `<li>${esc(m)}</li>`).join('') + '</ul>';
    } else if (err.status === undefined) {
      box.textContent = 'Cannot reach the server. Is Clarus running?';
    } else {
      box.textContent = err.message;
    }
  }

  const clean = (v) => { const t = (v || '').trim(); return t === '' ? null : t; };

  /* ---------- stats ---------- */
  async function loadStats() {
    try {
      const s = await api('/stats');
      $('#stats').innerHTML = `
        <div class="stat total"><b>${s.TOTAL}</b><span>Total decisions</span></div>
        <div class="stat"><b>${s.PENDING}</b><span>Still thinking</span></div>
        <div class="stat"><b>${s.DECIDED}</b><span>Decided – awaiting outcome</span></div>
        <div class="stat"><b>${s.REVIEWED}</b><span>Reviewed</span></div>
        <div class="stat"><b>${s.REVERSED}</b><span>Reversed</span></div>`;
    } catch (e) { /* non-critical */ }
  }

  /* ---------- list ---------- */
  async function loadDecisions() {
    const params = new URLSearchParams({ page: state.page, size: state.size, sort: 'createdAt,desc' });
    if (state.status) params.set('status', state.status);
    if (state.category) params.set('category', state.category);
    if (state.keyword) params.set('keyword', state.keyword);

    try {
      const data = await api('?' + params.toString());
      cache.clear();
      data.content.forEach((d) => { cache.set(d.id, d); if (d.category) categories.add(d.category); });
      refreshCategoryList();
      renderList(data);
    } catch (e) {
      $('#list').innerHTML = `<div class="empty"><div class="big">⚠️</div><h3>Couldn't load decisions</h3>
        <p>${esc(e.status === undefined ? 'Cannot reach the server.' : e.message)}</p></div>`;
      $('#pager').innerHTML = '';
    }
  }

  function refreshCategoryList() {
    $('#categoryList').innerHTML = [...categories].sort().map((c) => `<option value="${esc(c)}">`).join('');
  }

  function stars(n) {
    return `<span class="stars-view">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;
  }

  function isDue(d) {
    return d.status === 'DECIDED' && d.reviewDate && d.reviewDate <= todayIso();
  }

  function card(d) {
    const canReview = d.status !== 'REVIEWED';
    return `
      <article class="card" data-id="${d.id}" data-action="view">
        <div class="card-top">
          <span class="badge ${d.status}">${LABEL[d.status]}</span>
          ${isDue(d) ? '<span class="due">⏰ Review due</span>' : (d.category ? `<span class="chip">${esc(d.category)}</span>` : '')}
        </div>
        <h3>${esc(d.title)}</h3>
        ${d.chosenOption ? `<div class="chosen">Chose: <b>${esc(d.chosenOption)}</b></div>` : '<div class="chosen">No choice recorded yet</div>'}
        ${d.confidenceLevel ? `<div class="meter"><span>Confidence</span><div class="bar"><i style="width:${d.confidenceLevel * 10}%"></i></div><span>${d.confidenceLevel}/10</span></div>` : ''}
        ${d.status === 'REVIEWED' && d.outcomeRating ? `<div class="meter"><span>Outcome</span> ${stars(d.outcomeRating)}</div>` : ''}
        <div class="meta">
          ${d.decisionDate ? `<span>📅 ${fmtDate(d.decisionDate)}</span>` : ''}
          ${d.reviewDate && d.status !== 'REVIEWED' ? `<span>🔔 Review ${fmtDate(d.reviewDate)}</span>` : ''}
        </div>
        <div class="card-actions">
          ${canReview ? `<button class="btn small primary" data-action="review" data-id="${d.id}">Record outcome</button>` : ''}
          <button class="btn small" data-action="edit" data-id="${d.id}">Edit</button>
          <button class="btn small" data-action="delete" data-id="${d.id}">Delete</button>
        </div>
      </article>`;
  }

  function renderList(data) {
    const list = $('#list');
    if (data.content.length === 0) {
      const filtered = state.status || state.category || state.keyword;
      list.innerHTML = `<div class="empty">
          <div class="big">${filtered ? '🔎' : '📝'}</div>
          <h3>${filtered ? 'No decisions match your filters' : 'No decisions yet'}</h3>
          <p>${filtered ? 'Try clearing the search or filters.' : 'Write down your first decision – future you will thank you.'}</p>
          ${filtered ? '' : '<button class="btn primary" data-action="new">＋ Add your first decision</button>'}
        </div>`;
      $('#pager').innerHTML = '';
      return;
    }
    list.innerHTML = data.content.map(card).join('');

    const from = data.number * data.size + 1;
    const to = from + data.numberOfElements - 1;
    $('#pager').innerHTML = data.totalPages > 1 ? `
      <button class="btn small" id="prevPage" ${data.first ? 'disabled' : ''}>← Previous</button>
      <span>${from}–${to} of ${data.totalElements}</span>
      <button class="btn small" id="nextPage" ${data.last ? 'disabled' : ''}>Next →</button>` :
      `<span>${data.totalElements} decision${data.totalElements === 1 ? '' : 's'}</span>`;
  }

  function refreshAll() { loadStats(); return loadDecisions(); }

  /* ---------- add / edit ---------- */
  function openForm(d) {
    editingId = d ? d.id : null;
    $('#formTitle').textContent = d ? 'Edit decision' : 'New decision';
    $('#formErrors').hidden = true;
    $('#f_title').value = d?.title || '';
    $('#f_category').value = d?.category || '';
    $('#f_status').value = d?.status || 'PENDING';
    $('#f_description').value = d?.description || '';
    $('#f_options').value = d?.optionsConsidered || '';
    $('#f_chosen').value = d?.chosenOption || '';
    $('#f_rationale').value = d?.rationale || '';
    $('#f_expected').value = d?.expectedOutcome || '';
    $('#f_conf').value = d?.confidenceLevel || 0;
    $('#f_date').value = d?.decisionDate || (d ? '' : todayIso());
    $('#f_review').value = d?.reviewDate || '';
    updateConfLabel();
    $('#formDialog').showModal();
    $('#f_title').focus();
  }

  function updateConfLabel() {
    const v = Number($('#f_conf').value);
    $('#confLabel').textContent = v === 0 ? 'not set' : `${v}/10`;
  }

  async function submitForm(e) {
    e.preventDefault();
    const title = $('#f_title').value.trim();
    const box = $('#formErrors');
    if (!title) { showErrors(box, { details: { title: 'Please enter what you are deciding' } }); return; }

    const conf = Number($('#f_conf').value);
    const payload = {
      title,
      category: clean($('#f_category').value),
      status: $('#f_status').value,
      description: clean($('#f_description').value),
      optionsConsidered: clean($('#f_options').value),
      chosenOption: clean($('#f_chosen').value),
      rationale: clean($('#f_rationale').value),
      expectedOutcome: clean($('#f_expected').value),
      confidenceLevel: conf === 0 ? null : conf,
      decisionDate: $('#f_date').value || null,
      reviewDate: $('#f_review').value || null,
    };

    const btn = $('#saveBtn');
    btn.disabled = true;
    try {
      if (editingId) await api('/' + editingId, { method: 'PUT', body: JSON.stringify(payload) });
      else await api('', { method: 'POST', body: JSON.stringify(payload) });
      $('#formDialog').close();
      toast(editingId ? 'Decision updated' : 'Decision saved');
      await refreshAll();
    } catch (err) {
      showErrors(box, err);
    } finally {
      btn.disabled = false;
    }
  }

  /* ---------- review ---------- */
  function setRating(v) {
    rating = v;
    $$('#stars button').forEach((b) => b.classList.toggle('on', Number(b.dataset.v) <= v));
    $('#starLabel').textContent = v ? `${v}/5 – ${RATING_TEXT[v]}` : 'Pick a rating';
  }

  function openReview(d) {
    reviewId = d.id;
    $('#reviewErrors').hidden = true;
    $('#reviewReminder').innerHTML = `<b>${esc(d.title)}</b>` +
      (d.expectedOutcome ? `<br><span class="muted">You expected:</span> ${esc(d.expectedOutcome)}` : '');
    $('#r_actual').value = d.actualOutcome || '';
    $('#r_lessons').value = d.lessonsLearned || '';
    setRating(d.outcomeRating || 0);
    $('#reviewDialog').showModal();
    $('#r_actual').focus();
  }

  async function submitReview(e) {
    e.preventDefault();
    const box = $('#reviewErrors');
    const actual = $('#r_actual').value.trim();
    const problems = {};
    if (!actual) problems.actualOutcome = 'Please describe what actually happened';
    if (!rating) problems.outcomeRating = 'Please pick a rating';
    if (Object.keys(problems).length) { showErrors(box, { details: problems }); return; }

    try {
      await api(`/${reviewId}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ actualOutcome: actual, lessonsLearned: clean($('#r_lessons').value), outcomeRating: rating }),
      });
      $('#reviewDialog').close();
      if ($('#detailDialog').open) $('#detailDialog').close();
      toast('Outcome saved 🎉');
      await refreshAll();
    } catch (err) {
      showErrors(box, err);
    }
  }

  /* ---------- detail ---------- */
  const kv = (label, val) => val ? `<div class="kv"><label>${label}</label><div>${esc(val)}</div></div>` : '';

  function openDetail(d) {
    detailId = d.id;
    $('#d_title').textContent = d.title;

    const outcome = d.status === 'REVIEWED' || d.actualOutcome
      ? `<div class="box act"><h4>✅ What actually happened</h4><div>${esc(d.actualOutcome || '')}</div>
           ${d.outcomeRating ? `<div style="margin-top:6px">${stars(d.outcomeRating)} <span class="muted">${RATING_TEXT[d.outcomeRating]}</span></div>` : ''}</div>`
      : `<div class="box none"><h4>Outcome not recorded yet</h4><div>${d.reviewDate ? 'Planned review: ' + fmtDate(d.reviewDate) : 'Record it when you know how things turned out.'}</div></div>`;

    $('#d_body').innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
        <span class="badge ${d.status}">${LABEL[d.status]}</span>
        ${d.category ? `<span class="chip">${esc(d.category)}</span>` : ''}
        ${isDue(d) ? '<span class="due">⏰ Review due</span>' : ''}
      </div>
      ${kv('Background', d.description)}
      ${kv('Options considered', d.optionsConsidered)}
      ${kv('Your choice', d.chosenOption)}
      ${kv('Why', d.rationale)}
      ${d.confidenceLevel ? `<div class="kv"><label>Confidence</label><div>${d.confidenceLevel}/10</div></div>` : ''}
      ${d.decisionDate ? `<div class="kv"><label>Decided on</label><div>${fmtDate(d.decisionDate)}</div></div>` : ''}

      <div class="section-title">Expectation vs. reality</div>
      <div class="compare">
        <div class="box exp"><h4>🎯 What you expected</h4><div>${esc(d.expectedOutcome || '—')}</div></div>
        ${outcome}
      </div>
      ${kv('Lessons learned', d.lessonsLearned)}`;

    $('#d_foot').innerHTML = `
      <button class="btn danger" data-detail="delete">Delete</button>
      <button class="btn" data-detail="edit">Edit</button>
      <button class="btn primary" data-detail="review">${d.status === 'REVIEWED' ? 'Edit outcome' : 'Record outcome'}</button>`;
    $('#detailDialog').showModal();
  }

  /* ---------- delete ---------- */
  function openDelete(d) {
    deleteId = d.id;
    $('#deleteText').textContent = `“${d.title}” will be permanently removed.`;
    $('#deleteDialog').showModal();
  }

  async function confirmDelete() {
    try {
      await api('/' + deleteId, { method: 'DELETE' });
      $('#deleteDialog').close();
      if ($('#detailDialog').open) $('#detailDialog').close();
      toast('Decision deleted');
      if (cache.size === 1 && state.page > 0) state.page--;
      await refreshAll();
    } catch (err) {
      toast(err.message, true);
    }
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    // close buttons for any dialog
    if (e.target.closest('[data-close]')) { e.target.closest('dialog').close(); return; }
    // click on backdrop closes dialog
    if (e.target.tagName === 'DIALOG') { e.target.close(); return; }
  });

  $('#newBtn').addEventListener('click', () => openForm(null));

  $('#list').addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'new') { openForm(null); return; }
    const id = Number(target.dataset.id || target.closest('.card')?.dataset.id);
    const d = cache.get(id);
    if (!d) return;
    e.stopPropagation();
    if (action === 'edit') openForm(d);
    else if (action === 'review') openReview(d);
    else if (action === 'delete') openDelete(d);
    else if (action === 'view') openDetail(d);
  });

  $('#d_foot').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-detail]');
    const d = cache.get(detailId);
    if (!btn || !d) return;
    const what = btn.dataset.detail;
    if (what === 'edit') { $('#detailDialog').close(); openForm(d); }
    else if (what === 'review') { openReview(d); }
    else if (what === 'delete') { openDelete(d); }
  });

  $('#statusTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    $$('#statusTabs .tab').forEach((t) => t.classList.toggle('active', t === tab));
    state.status = tab.dataset.status;
    state.page = 0;
    loadDecisions();
  });

  let searchTimer;
  $('#search').addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.keyword = e.target.value.trim(); state.page = 0; loadDecisions(); }, 300);
  });

  let catTimer;
  $('#categoryFilter').addEventListener('input', (e) => {
    clearTimeout(catTimer);
    catTimer = setTimeout(() => { state.category = e.target.value.trim(); state.page = 0; loadDecisions(); }, 300);
  });

  $('#pager').addEventListener('click', (e) => {
    if (e.target.id === 'prevPage' && state.page > 0) { state.page--; loadDecisions(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    if (e.target.id === 'nextPage') { state.page++; loadDecisions(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });

  $('#decisionForm').addEventListener('submit', submitForm);
  $('#f_conf').addEventListener('input', updateConfLabel);
  $('#reviewForm').addEventListener('submit', submitReview);
  $('#stars').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]');
    if (b) setRating(Number(b.dataset.v));
  });
  $('#confirmDelete').addEventListener('click', confirmDelete);

  /* ---------- start ---------- */
  refreshAll();
})();
