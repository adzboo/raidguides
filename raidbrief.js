(() => {
  const STORE_KEY = 'raidbrief-guide-v1';

  const legacySeed = {
    raidName: 'The Barrow Deeps',
    bosses: [
      { id: 'chillhowl', name: 'Chillhowl', wing: 'OUTER WING · 10 PLAYER', summary: 'Keep the boss moving, dodge the snowball, and step clear of the ice after the pull-in.', mechanics: [
        { id: 'blizzard', title: 'Blizzard', kind: 'HEALING', role: 'Everyone', timing: 'During the storm', description: 'A storm fills the room with heavy raid damage. Icy stalagmites can also erupt after the boss pulls the raid inward.', action: 'Keep moving after the pull-in. Healers pre-HoT the group and use frost resistance if available.', mediaUrl: '' },
        { id: 'snowball', title: 'Snowball', kind: 'AVOID', role: 'Everyone', timing: 'Watch the boss', description: 'Chillhowl hurls a snowball through the room. Getting clipped deals heavy damage.', action: 'Watch the boss and sidestep out of the snowball’s path.', mediaUrl: '' },
        { id: 'tank-route', title: 'Tank route', kind: 'TANK', role: 'Tank', timing: 'Throughout the fight', description: 'The group takes steadier damage when the tank moves the boss in a predictable route.', action: 'Move counter-clockwise around the room so healers can follow the path and keep line of sight.', mediaUrl: '' }
      ] },
      { id: 'tangleclaw', name: 'Elder Tangleclaw', wing: 'OUTER WING · 10 PLAYER', summary: 'Spread for Chain Lightning and pick a single totem to focus whenever a pair appears.', mechanics: [
        { id: 'totems', title: 'Totem priority', kind: 'ADD CONTROL', role: 'DPS', timing: 'When two totems spawn', description: 'Tangleclaw drops two totems at random from earth, fire, wind, and water. Each has a different effect, so the dangerous one can change with the pair.', action: 'Have one caller identify the pair and mark the first target. Switch together and finish it before damaging the second.', mediaUrl: '' },
        { id: 'chain-lightning', title: 'Chain Lightning', kind: 'POSITIONING', role: 'Everyone', timing: 'Keep spread', description: 'Tangleclaw casts Chain Lightning, which can jump between players standing close together.', action: 'Spread out while keeping healers in range. Reposition after the totem switch without clumping.', mediaUrl: '' }
      ] },
      { id: 'khalith', name: 'Khalith the Dreadspinner', wing: 'OUTER WING · 10 PLAYER', summary: 'Tank the large spider, kite the fixate through clear ground, and break cocoons immediately.', mechanics: [
        { id: 'arrax', title: 'Broodweaver Arrax', kind: 'TANK', role: 'Tank', timing: 'Throughout the fight', description: 'The large spider hits the tank hard and spits poison. The smaller spider cannot be tanked normally.', action: 'Keep Arrax faced away from the raid. Assign poison removal and call when tank damage spikes.', mediaUrl: '' },
        { id: 'fixate', title: 'Spider fixate', kind: 'POSITIONING', role: 'Assigned player', timing: 'When the spider fixates', description: 'The small spider chases a player. If it catches them, it cocoons them and pulls them to the ceiling.', action: 'The fixated player kites through open ground, away from the raid and corners. Keep a clear escape lane as webs spread.', mediaUrl: '' },
        { id: 'cocoon', title: 'Ceiling cocoon', kind: 'ADD CONTROL', role: 'DPS', timing: 'Immediately', description: 'A caught player is trapped in a cocoon overhead while the spider selects its next target.', action: 'Call the cocoon and switch damage to free the player right away.', mediaUrl: '' }
      ] },
      { id: 'sorrow', name: 'Well of Sorrow', wing: 'OUTER WING · 10 PLAYER', summary: 'Clear the slime adds together, avoid the ground effects, and be ready to move after each wave.', mechanics: [
        { id: 'slimes', title: 'Slime wave', kind: 'ADD CONTROL', role: 'DPS', timing: 'As adds appear', description: 'Slimes spawn around the well and are part of bringing the encounter into the fight. Raid reports describe an area attack after the slime wave.', action: 'Switch as a group to clear the slimes. Then spread and watch the ground before resuming damage on the boss.', mediaUrl: '' },
        { id: 'sorrow-pulse', title: 'Well pulse', kind: 'HEALING', role: 'Healer', timing: 'After slime waves', description: 'The boss follows the add sequence with area damage. Early reports mention repeat casts, so be ready for more than one pulse.', action: 'Top the raid before the add wave ends, then hold a healing cooldown if another pulse follows.', mediaUrl: '' }
      ] },
      { id: 'amethrax', name: 'Amethrax', wing: 'OUTER WING · 10 PLAYER', summary: 'Watch for the crystal giant’s cleave and phase cues; move out when it releases energy.', mechanics: [
        { id: 'amethyst-cleave', title: 'Amethyst Cleave', kind: 'AVOID', role: 'Everyone', timing: 'Watch the front of the boss', description: 'Amethrax is a crystal giant. An ability set associated with crystal giants includes a cleave and an energy expulsion.', action: 'As a safe starting position, stay out of the frontal arc and move away when the boss gathers or releases energy. Confirm the exact visuals on your first pull.', mediaUrl: '' },
        { id: 'phase-change', title: 'Phase transition', kind: 'POSITIONING', role: 'Everyone', timing: 'At phase changes', description: 'A phase transition is reported for the crystal giant ability set; detailed targeting and timing are still unclear.', action: 'Stop tunnel vision during the transition. Watch the ground and boss animation, then follow the raid caller’s movement cue.', mediaUrl: '' }
      ] }
    ]
  };
  const initial = { raids: [
    { id: 'barrow-deeps', name: 'The Barrow Deeps', bosses: legacySeed.bosses },
    { id: 'mount-hyjal', name: 'Mount Hyjal', bosses: [] },
    { id: 'onyxia', name: 'Onyxia', bosses: [] }
  ] };
  let state = readState();
  let activeRaidId = state.raids[0]?.id || null;
  let activeBossId = state.raids[0]?.bosses[0]?.id || null;
  let editingRaidId = null;
  let editingBossId = null;
  let editingMechanicId = null;
  let pendingMedia = null;
  let admin = false;
  let sorted = false;
  let roleFilter = 'All roles';
  let serverAvailable = false;
  let serverAuthConfigured = false;
  let mediaStorage = 'local';
  let blobClientUploads = false;
  let sharedStorageWarning = false;
  let saveQueue = Promise.resolve();
  let toastTimer;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const safeURL = value => { if (!value) return ''; try { const url = new URL(value, location.href); return ['https:', 'http:', 'data:'].includes(url.protocol) ? url.href : ''; } catch { return ''; } };
  function showMediaPreview(url, message, isVideo = false) {
    const preview = $('#mediaPreview'); preview.replaceChildren();
    if (url) { const media = document.createElement(isVideo ? 'video' : 'img'); media.src = url; if (isVideo) { media.controls = true; media.playsInline = true; media.muted = true; } else media.alt = 'Selected mechanic media preview'; preview.append(media); }
    const status = document.createElement('span'); status.textContent = message; preview.append(status);
  }
  function normalizeGuide(guide) {
    if (guide && Array.isArray(guide.raids)) return { raids: guide.raids.map(raid => ({ id: raid.id || uid(), name: String(raid.name || 'Untitled raid'), bosses: Array.isArray(raid.bosses) ? raid.bosses : [] })) };
    if (guide && Array.isArray(guide.bosses)) {
      const name = String(guide.raidName || 'The Barrow Deeps');
      const raids = [{ id: slug(name) || uid(), name, bosses: guide.bosses.map(boss => ({ ...boss, wing: String(boss.wing || '').replace(/^SAMPLE GUIDE\s*·\s*/i, '') })) }];
      if (slug(name) === slug('The Barrow Deeps')) raids.push({ id: 'mount-hyjal', name: 'Mount Hyjal', bosses: [] }, { id: 'onyxia', name: 'Onyxia', bosses: [] });
      return { raids };
    }
    return null;
  }
  function readState() { try { const saved = normalizeGuide(JSON.parse(localStorage.getItem(STORE_KEY))); if (saved?.raids.length) return saved; } catch {} return structuredClone(initial); }
  async function uploadToBlob(file, headers) {
    const { upload } = await import('@vercel/blob/client');
    return upload(file.name, file, { access: 'public', handleUploadUrl: '/api/media', headers });
  }
  function save() {
    if (!serverAvailable) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { $('#saveStatus').textContent = 'Storage full'; notify('Browser storage is full. Use short clips or hosted media URLs.'); }
      $('#saveStatus').textContent = 'Saved in this browser'; return;
    }
    $('#saveStatus').textContent = 'Saving shared guide…';
    saveQueue = saveQueue.then(async () => {
      const token = sessionStorage.getItem('raidbrief-admin-key');
      const headers = { 'Content-Type': 'application/json' }; if (token) headers.Authorization = `Bearer ${token}`;
      if (mediaStorage === 'blob') {
        for (const raid of state.raids) for (const boss of raid.bosses) for (const card of boss.mechanics) {
          if (!/^data:(image|video)\//i.test(card.mediaUrl || '')) continue;
          $('#saveStatus').textContent = 'Moving saved media to cloud…';
          const source = await fetch(card.mediaUrl); const media = await source.blob();
          const extension = media.type.split('/')[1]?.replace('jpeg', 'jpg') || 'bin';
          const file = new File([media], `${slug(card.title)}.${extension}`, { type: media.type });
          const stored = await uploadToBlob(file, headers); card.mediaUrl = stored.url;
        }
      }
      const response = await fetch('/api/guide', { method: 'POST', headers, body: JSON.stringify({ guide: state }) });
      if (!response.ok) throw new Error(response.status === 401 ? 'Editor access expired. Re-enter the editor key.' : 'Shared save failed.');
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
      $('#saveStatus').textContent = 'Changes saved';
    }).catch(error => { $('#saveStatus').textContent = 'Shared save failed'; notify(error.message); });
  }
  function notify(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('visible'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300); }
  function activeRaid() { return state.raids.find(raid => raid.id === activeRaidId) || state.raids[0] || null; }
  function activeBoss() { const raid = activeRaid(); return raid?.bosses.find(boss => boss.id === activeBossId) || raid?.bosses[0] || null; }
  function renderNav() {
    const raid = activeRaid();
    $('#raidSelect').innerHTML = state.raids.map(item => `<option value="${attr(item.id)}">${esc(item.name)}</option>`).join('');
    if (raid) $('#raidSelect').value = raid.id;
    const bosses = raid?.bosses || [];
    $('#bossSelect').innerHTML = bosses.length
      ? bosses.map((boss, index) => `<option value="${attr(boss.id)}">${String(index + 1).padStart(2, '0')} · ${esc(boss.name)}</option>`).join('')
      : '<option value="">No encounters yet</option>';
    $('#bossSelect').value = activeBossId || '';
    const index = bosses.findIndex(boss => boss.id === activeBossId);
    $('#bossPosition').textContent = bosses.length ? `${String(index + 1).padStart(2, '0')} / ${String(bosses.length).padStart(2, '0')}` : '— / —';
    $('#prevBossBtn').disabled = index <= 0;
    $('#nextBossBtn').disabled = index < 0 || index >= bosses.length - 1;
  }
  function stepBoss(direction) {
    const bosses = activeRaid()?.bosses || [];
    const index = bosses.findIndex(boss => boss.id === activeBossId);
    const next = bosses[index + direction];
    if (next) { activeBossId = next.id; render(); }
  }
  function render() {
    if (!state.raids.length) state.raids.push({ id: uid(), name: 'New raid', bosses: [] });
    if (!state.raids.some(raid => raid.id === activeRaidId)) activeRaidId = state.raids[0].id;
    const raid = activeRaid();
    if (!raid.bosses.some(boss => boss.id === activeBossId)) activeBossId = raid.bosses[0]?.id || null;
    const boss = activeBoss(); const index = boss ? raid.bosses.indexOf(boss) : -1;
    $('#topRaidName').textContent = raid.name.toUpperCase(); $('#crumbRaid').textContent = raid.name.toUpperCase(); $('#footerRaidName').textContent = raid.name.toUpperCase();
    $('#bossNumber').textContent = boss ? String(index + 1).padStart(2, '0') : '—';
    $('#bossTitle').textContent = boss?.name || 'No encounters yet';
    $('#bossWing').textContent = boss?.wing || (boss ? 'ENCOUNTER GUIDE' : 'ADD AN ENCOUNTER TO BEGIN');
    $('#bossSummary').textContent = boss?.summary || (boss ? 'No overview yet. Add a short summary for your raiders.' : `The ${raid.name} raid has no encounters yet. Add one to start the guide.`);
    $('#mechanicCount').textContent = String(boss?.mechanics.length || 0).padStart(2, '0');
    $('#editRaidBtn').style.display = admin ? 'inline-block' : 'none';
    $('#editBossBtn').hidden = !boss; $('#quickStratBtn').disabled = !boss;
    document.body.classList.toggle('is-admin', admin); document.body.classList.toggle('has-active-boss', Boolean(boss));
    renderNav(); renderMechanics(boss);
  }
  function renderMechanics(boss) {
    if (!boss) { $('#mechanicList').innerHTML = `<div class="empty-state"><b>No encounters in ${esc(activeRaid().name)} yet</b>Choose “Add encounter” to create the first boss guide for this raid.</div>`; return; }
    let cards = [...boss.mechanics]; if (sorted) cards.sort((a, b) => (a.timing || '').localeCompare(b.timing || ''));
    if (roleFilter !== 'All roles') cards = cards.filter(card => card.role === roleFilter || card.role === 'Everyone');
    if (!cards.length) { $('#mechanicList').innerHTML = `<div class="empty-state"><b>${boss.mechanics.length ? 'No cards for this role' : 'No mechanics added yet'}</b>${boss.mechanics.length ? 'Choose another role filter to see the rest.' : 'Switch on edit mode, then add your first mechanic card.'}</div>`; return; }
    $('#mechanicList').innerHTML = cards.map((card, index) => mechanicHTML(card, index)).join('');
    refreshWowheadLinks();
    $$('.edit-card').forEach(button => button.addEventListener('click', () => openMechanic(button.dataset.id)));
    $$('.remove-card').forEach(button => button.addEventListener('click', () => deleteMechanic(button.dataset.id)));
  }
  function refreshWowheadLinks() {
    requestAnimationFrame(() => {
      if (window.WH?.Tooltips?.refreshLinks) window.WH.Tooltips.refreshLinks();
      else if (window.$WowheadPower?.refreshLinks) window.$WowheadPower.refreshLinks();
    });
  }
  function mechanicHTML(card, index) {
    const mediaURL = safeURL(card.mediaUrl || ''); const video = mediaURL && (/^data:video\//i.test(mediaURL) || /\.(mp4|webm|ogg)(\?|#|$)/i.test(mediaURL));
    const media = mediaURL ? (video ? `<video controls playsinline preload="metadata" src="${attr(mediaURL)}"></video>` : `<img src="${attr(mediaURL)}" alt="${attr(card.title)} mechanic reference" loading="lazy" onerror="this.remove();this.parentElement.classList.add('media-load-error')">`) : `<div class="media-empty-art"><span class="empty-media-label">No media attached<br><small>Add a screenshot or clip in edit mode</small></span></div>`;
    const rawRole = card.role || 'Everyone'; const role = esc(rawRole); const roleClass = String(rawRole).toLowerCase().replaceAll(' ', '-'); const classes = String(card.kind || 'OTHER').toLowerCase().replaceAll(' ', '-');
    const spell = parseWowheadSpell(card.wowheadUrl);
    const abilityLink = spell ? `<div class="ability-reference"><span>ABILITY</span><a href="${attr(spell.href)}" data-wowhead="spell=${spell.id}&amp;domain=forever" data-wh-rename-link="false" target="_blank" rel="noopener noreferrer">${esc(spell.name)}</a></div>` : '';
    return `<article class="mechanic-card" style="--card-index:${index}"><div class="mechanic-media">${video ? `<span class="media-icon">▶ CLIP</span>` : ''}${media}<div class="media-callout"><span class="media-role role-${roleClass}">${role}</span>${card.action ? `<div class="media-action"><span>WHAT TO DO</span><b>${esc(card.action)}</b></div>` : ''}</div></div><div class="mechanic-body"><div class="mechanic-topline"><span class="kind-tag ${classes}">${esc(card.kind || 'OTHER')}</span>${card.timing ? `<span class="timing-tag">${esc(card.timing)}</span>` : '<span></span>'}</div><div class="mechanic-title-row"><h3 class="mechanic-title">${esc(card.title)}</h3></div>${abilityLink}${card.description ? `<p class="mechanic-description">${esc(card.description)}</p>` : ''}<div class="what-to-do"><span class="do-label">WHAT TO DO</span><span>${esc(card.action || 'Follow the raid lead.')}</span></div><div class="card-actions"><button class="tiny-action edit-card" data-id="${attr(card.id)}">Edit</button><button class="tiny-action remove-card" data-id="${attr(card.id)}">Remove</button></div></div></article>`;
  }
  function safeWowheadURL(value) { return parseWowheadSpell(value)?.href || ''; }
  function parseWowheadSpell(value) {
    if (!value) return null;
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || !/(^|\.)wowhead\.com$/i.test(url.hostname)) return null;
      const match = `${url.pathname}${url.search}`.match(/(?:^|\/)spell=(\d+)(?:\/([^/?#]+))?/i);
      if (!match) return null;
      const name = (match[2] || '').replace(/[-_]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase()) || 'View spell on Wowhead';
      return { id: match[1], name, href: url.href };
    } catch { return null; }
  }
  function openRaid(id = null) {
    editingRaidId = id; const form = $('#raidForm'); form.reset();
    $('#deleteRaidBtn').style.display = id ? 'inline-block' : 'none';
    $('#raidDialogTitle').textContent = id ? 'Edit raid' : 'Add a raid';
    if (id) form.elements.name.value = activeRaid().name;
    $('#raidDialog').showModal();
  }
  function saveRaid(event) {
    if (event.submitter?.value !== 'save') return;
    event.preventDefault(); const name = new FormData($('#raidForm')).get('name').trim();
    if (!name) return;
    if (editingRaidId) activeRaid().name = name;
    else { const raid = { id: uid(), name, bosses: [] }; state.raids.push(raid); activeRaidId = raid.id; activeBossId = null; }
    $('#raidDialog').close(); save(); render();
  }
  function deleteRaid() {
    if (!editingRaidId || state.raids.length < 2) { notify('Keep at least one raid in the guide.'); return; }
    const index = state.raids.findIndex(raid => raid.id === editingRaidId); const raid = state.raids[index];
    if (!confirm(`Delete ${raid.name} and all its encounters and mechanic cards?`)) return;
    state.raids.splice(index, 1); activeRaidId = state.raids[Math.max(0, index - 1)].id;
    activeBossId = activeRaid().bosses[0]?.id || null; $('#raidDialog').close(); save(); render();
  }
  function openBoss(id = null) { editingBossId = id; const form = $('#bossForm'); form.reset(); $('#deleteBossBtn').style.display = id ? 'inline-block' : 'none'; $('#bossDialogTitle').textContent = id ? 'Edit encounter' : 'Add an encounter'; if (id) { const boss = activeRaid().bosses.find(b => b.id === id); form.elements.name.value = boss.name; form.elements.wing.value = boss.wing || ''; form.elements.summary.value = boss.summary || ''; } $('#bossDialog').showModal(); }
  function openMechanic(id = null) { editingMechanicId = id; pendingMedia = null; const form = $('#mechanicForm'); form.reset(); $('#mediaPreview').replaceChildren(); $('#saveMechanicBtn').disabled = false; $('#deleteMechanicBtn').style.display = id ? 'inline-block' : ''; $('#mechanicDialogTitle').textContent = id ? 'Edit mechanic' : 'Add a mechanic'; if (id) { const card = activeBoss().mechanics.find(item => item.id === id); for (const field of ['title', 'kind', 'role', 'description', 'action', 'timing', 'mediaUrl', 'wowheadUrl']) form.elements[field].value = card[field] || ''; if (card.mediaUrl) { const isVideo = /^data:video\//i.test(card.mediaUrl) || /\.(mp4|webm|ogg)(\?|#|$)/i.test(card.mediaUrl); showMediaPreview(card.mediaUrl, 'Current attachment. Save mechanic to keep your changes.', isVideo); } } $('#mechanicDialog').showModal(); }
  function saveBoss(event) { if (event.submitter?.value !== 'save') return; event.preventDefault(); const data = new FormData($('#bossForm')); const values = { name: data.get('name').trim(), wing: data.get('wing').trim().toUpperCase() || 'ENCOUNTER GUIDE', summary: data.get('summary').trim() }; if (editingBossId) Object.assign(activeRaid().bosses.find(b => b.id === editingBossId), values); else { const boss = { id: uid(), ...values, mechanics: [] }; activeRaid().bosses.push(boss); activeBossId = boss.id; } $('#bossDialog').close(); save(); render(); }
  function saveMechanic(event) { if (event.submitter?.value !== 'save') return; event.preventDefault(); const data = new FormData($('#mechanicForm')); const mediaUrl = safeURL(data.get('mediaUrl').trim()); const wowheadUrl = safeWowheadURL(data.get('wowheadUrl').trim()); const values = { title: data.get('title').trim(), kind: data.get('kind'), role: data.get('role'), description: data.get('description').trim(), action: data.get('action').trim(), timing: data.get('timing').trim(), wowheadUrl, mediaUrl: pendingMedia || mediaUrl || (editingMechanicId ? activeBoss().mechanics.find(item => item.id === editingMechanicId)?.mediaUrl || '' : '') }; if (editingMechanicId) Object.assign(activeBoss().mechanics.find(item => item.id === editingMechanicId), values); else activeBoss().mechanics.push({ id: uid(), ...values }); $('#mechanicDialog').close(); save(); render(); }
  function deleteBoss() { if (!editingBossId) return; const bosses = activeRaid().bosses; const index = bosses.findIndex(b => b.id === editingBossId); if (!confirm(`Delete ${bosses[index].name} and all its mechanic cards?`)) return; bosses.splice(index, 1); activeBossId = bosses[Math.max(0, index - 1)]?.id || null; $('#bossDialog').close(); save(); render(); }
  function deleteMechanic(id) { const card = activeBoss().mechanics.find(item => item.id === id); if (!confirm(`Remove the “${card.title}” mechanic card?`)) return; activeBoss().mechanics = activeBoss().mechanics.filter(item => item.id !== id); save(); render(); }
  function deleteCurrentMechanic() { if (!editingMechanicId) return; deleteMechanic(editingMechanicId); $('#mechanicDialog').close(); }
  function quickStrat() { const boss = activeBoss(); $('#quickBossName').textContent = boss.summary || boss.name; $('#quickList').innerHTML = boss.mechanics.map(card => `<li><b>${esc(card.title)}:</b> ${esc(card.action || card.description || 'Follow the raid lead.')}</li>`).join('') || '<li>No mechanics added to this encounter yet.</li>'; $('#quickDialog').showModal(); }
  function exportGuide() { const data = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = `${slug(activeRaid().name)}-raid-guide.json`; a.click(); URL.revokeObjectURL(a.href); notify('Guide exported as JSON.'); }
  function uid() { return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`; }
  function slug(s) { return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g) || 'raid-guide'; }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]); }
  function attr(value) { return esc(value).replace(/`/g, '&#96;'); }
  $('#adminBtn').addEventListener('click', () => {
    if (admin) {
      admin = false; sessionStorage.removeItem('raidbrief-admin-key');
      $('#adminBtnLabel').textContent = 'Log in'; $('#adminBtn').classList.remove('active'); render(); return;
    }
    const hosted = !['localhost', '127.0.0.1'].includes(location.hostname);
    if (serverAvailable || hosted) {
      if (!serverAvailable) { notify('Shared login is unavailable. Check the Vercel deployment and storage setup.'); return; }
      if (!serverAuthConfigured) { notify('Editing is locked. Set RAIDBRIEF_ADMIN_KEY in Vercel and redeploy.'); return; }
      const form = $('#loginForm'); form.reset(); form.elements.key.value = sessionStorage.getItem('raidbrief-admin-key') || '';
      $('#loginError').textContent = ''; $('#loginDialog').showModal(); return;
    }
    admin = true; $('#adminBtnLabel').textContent = 'Log out'; $('#adminBtn').classList.add('active'); render();
  });
  $('#loginForm').addEventListener('submit', async event => {
    if (event.submitter?.value !== 'login') return;
    event.preventDefault(); const key = $('#loginForm').elements.key.value;
    try {
      const response = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
      if (!response.ok) { $('#loginError').textContent = response.status === 503 ? 'Editor login is not configured on the server.' : 'That password was not accepted.'; return; }
      sessionStorage.setItem('raidbrief-admin-key', key); $('#loginForm').reset(); $('#loginDialog').close();
      admin = true; $('#adminBtnLabel').textContent = 'Log out'; $('#adminBtn').classList.add('active'); save(); render();
    } catch { $('#loginError').textContent = 'Could not reach the login service. Try again.'; }
  });
  $('#addBossBtn').addEventListener('click', () => openBoss()); $('#editBossBtn').addEventListener('click', () => { if (activeBoss()) openBoss(activeBossId); }); $('#addMechanicBtn').addEventListener('click', () => openMechanic());
  $('#bossForm').addEventListener('submit', saveBoss); $('#mechanicForm').addEventListener('submit', saveMechanic); $('#deleteBossBtn').addEventListener('click', deleteBoss); $('#deleteMechanicBtn').addEventListener('click', deleteCurrentMechanic);
  $('#raidSelect').addEventListener('change', event => { activeRaidId = event.target.value; activeBossId = activeRaid().bosses[0]?.id || null; render(); });
  $('#bossSelect').addEventListener('change', event => { activeBossId = event.target.value || null; render(); });
  $('#prevBossBtn').addEventListener('click', () => stepBoss(-1)); $('#nextBossBtn').addEventListener('click', () => stepBoss(1));
  $('#addRaidBtn').addEventListener('click', () => openRaid()); $('#editRaidBtn').addEventListener('click', () => openRaid(activeRaidId));
  $('#raidForm').addEventListener('submit', saveRaid); $('#deleteRaidBtn').addEventListener('click', deleteRaid);
  $('#mechanicForm').elements.mediaFile.addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    const maxBytes = serverAvailable ? (mediaStorage === 'blob' && !blobClientUploads ? 3 * 1024 * 1024 : 24 * 1024 * 1024) : 5 * 1024 * 1024;
    if (file.size > maxBytes) { event.target.value = ''; showMediaPreview('', serverAvailable && mediaStorage === 'blob' && !blobClientUploads ? 'File is too large. This Blob connection accepts files up to 3 MB.' : serverAvailable ? 'File is too large. Choose a file under 24 MB.' : 'For files over 5 MB, add a hosted media URL or run the Raidbrief server.'); notify(serverAvailable && mediaStorage === 'blob' && !blobClientUploads ? 'Images must be 3 MB or smaller with the current Blob connection.' : serverAvailable ? 'Media must be under 24 MB.' : 'For files over 5 MB, add a hosted media URL or run the Raidbrief server.'); return; }
    const saveButton = $('#saveMechanicBtn'); saveButton.disabled = true; pendingMedia = null;
    if (serverAvailable && mediaStorage === 'blob' && blobClientUploads) {
      showMediaPreview('', 'Uploading to shared storage…');
      try {
        const headers = {}; const token = sessionStorage.getItem('raidbrief-admin-key'); if (token) headers.Authorization = `Bearer ${token}`;
        const stored = await uploadToBlob(file, headers); pendingMedia = stored.url; showMediaPreview(pendingMedia, `${file.name} uploaded. Press Save mechanic to attach it.`, file.type.startsWith('video/'));
      } catch (error) { pendingMedia = null; showMediaPreview('', `Upload failed: ${error.message || 'please try again.'}`); notify(error.message || 'Media upload failed.'); }
      finally { saveButton.disabled = false; }
      return;
    }
    const reader = new FileReader(); reader.onload = async () => {
      if (serverAvailable) {
        showMediaPreview('', 'Uploading to shared storage…');
        try { const headers = { 'Content-Type': 'application/json' }; const token = sessionStorage.getItem('raidbrief-admin-key'); if (token) headers.Authorization = `Bearer ${token}`; const response = await fetch('/api/media', { method: 'POST', headers, body: JSON.stringify({ data: reader.result, filename: file.name }) }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Upload failed'); pendingMedia = result.url; showMediaPreview(pendingMedia, `${file.name} uploaded. Press Save mechanic to attach it.`, file.type.startsWith('video/')); }
        catch (error) { pendingMedia = null; showMediaPreview('', `Upload failed: ${error.message || 'please try again.'}`); notify(error.message); }
      } else { pendingMedia = reader.result; showMediaPreview(pendingMedia, `${file.name} ready. Press Save mechanic to attach it.`, file.type.startsWith('video/')); }
      saveButton.disabled = false;
    }; reader.onerror = () => { pendingMedia = null; showMediaPreview('', 'Could not read this file. Choose it again.'); saveButton.disabled = false; }; reader.readAsDataURL(file);
  });
  $('#sortBtn').addEventListener('click', () => { sorted = !sorted; $('#sortBtn').innerHTML = `⇅ <span>${sorted ? 'A–Z timing' : 'Timeline order'}</span>`; renderMechanics(activeBoss()); });
  $$('.role-filter').forEach(button => button.addEventListener('click', () => { roleFilter = button.dataset.role; $$('.role-filter').forEach(item => item.classList.toggle('active', item === button)); renderMechanics(activeBoss()); }));
  $('#presentationBtn').addEventListener('click', () => { document.body.classList.toggle('presentation-mode'); $('#presentationBtn').textContent = document.body.classList.contains('presentation-mode') ? 'Exit presentation' : 'Presentation mode'; });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && document.body.classList.contains('presentation-mode')) { document.body.classList.remove('presentation-mode'); $('#presentationBtn').textContent = 'Presentation mode'; } });
  $('#quickStratBtn').addEventListener('click', quickStrat); $('#quickClose').addEventListener('click', () => $('#quickDialog').close()); $('#quickDone').addEventListener('click', () => $('#quickDialog').close()); $('#exportBtn').addEventListener('click', exportGuide);
  $('#shareBtn').addEventListener('click', async () => { const shareURL = new URL(location.href); shareURL.hash = `guide=${encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(state)))))}&raid=${encodeURIComponent(activeRaidId)}&boss=${encodeURIComponent(activeBossId || '')}`; try { await navigator.clipboard.writeText(shareURL.href); notify('Share link copied. It includes your current guide.'); } catch { prompt('Copy this guide link:', shareURL.href); } });
  async function initialize() {
    try {
      const response = await fetch('/api/guide', { cache: 'no-store' });
      if (response.ok) { const data = await response.json(); serverAvailable = true; serverAuthConfigured = Boolean(data.loginConfigured ?? data.protected); mediaStorage = data.storage || 'filesystem'; blobClientUploads = Boolean(data.blobClientUploads); const remoteGuide = normalizeGuide(data.guide); if (remoteGuide?.raids.length) state = remoteGuide; }
      else if (!['localhost', '127.0.0.1'].includes(location.hostname)) sharedStorageWarning = true;
    } catch { if (!['localhost', '127.0.0.1'].includes(location.hostname)) sharedStorageWarning = true; }
    const params = new URLSearchParams(location.hash.slice(1));
    if (params.has('guide')) { try { const shared = JSON.parse(decodeURIComponent(escape(atob(params.get('guide'))))); const normalized = normalizeGuide(shared); if (normalized?.raids.length) state = normalized; if (params.has('raid')) activeRaidId = params.get('raid'); if (params.has('boss')) activeBossId = params.get('boss') || null; } catch { /* keep the saved copy if link data is invalid */ } }
    state.raids.forEach(raid => raid.bosses.forEach(boss => boss.mechanics.forEach(card => { if (String(card.mediaUrl || '').startsWith('data:image/svg+xml,')) card.mediaUrl = ''; })));
    if (!serverAvailable) { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {} }
    render();
    if (sharedStorageWarning) notify('Shared storage is unavailable. Changes on this device will not reach your raiders.');
  }
  initialize();
})();
