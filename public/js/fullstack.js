/*
  Full-stack integration:
  This file connects the professional homepage to login navigation,
  local-database report submission, and real Report ID tracking.
*/
(function () {
  const api = window.ProblemPulseApi;
  const esc = api.escapeHtml;
  let currentUser = null;

  function value(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function toast(text) {
    const box = document.getElementById('toast');
    if (!box) { window.alert(text); return; }
    box.textContent = text;
    box.classList.add('show');
    window.setTimeout(function () { box.classList.remove('show'); }, 4200);
  }

  async function loadUser() {
    try {
      const data = await api.request('/api/auth/me');
      currentUser = data.user;
    } catch (error) {
      currentUser = null;
    }
    renderNav();
    renderAuthActions();
    prefillReport();
    return currentUser;
  }

  function renderNav() {
    const nav = document.getElementById('navLinks');
    if (!nav) return;
    let item = document.getElementById('authNavItem');
    if (!item) {
      item = document.createElement('li');
      item.id = 'authNavItem';
      nav.appendChild(item);
    }
    if (!currentUser) {
      item.innerHTML = '<span class="auth-nav"><a href="login.html?next=index.html%23report">Log In</a><a href="signup.html?next=index.html%23report">Sign Up</a></span>';
      return;
    }
    const adminLink = currentUser.role === 'admin' ? '<a href="admin.html">Admin Portal</a>' : '';
    item.innerHTML = '<span class="auth-nav"><a href="dashboard.html">My Dashboard</a>' + adminLink +
      '<button type="button" class="nav-logout" id="navLogoutBtn">Log Out</button></span>';
    const logout = document.getElementById('navLogoutBtn');
    if (logout) logout.addEventListener('click', logoutUser);
  }

  function renderAuthActions() {
    document.querySelectorAll('[data-auth-actions]').forEach(function (box) {
      if (!currentUser) {
        const hero = box.dataset.authActions === 'hero';
        box.innerHTML = '<a href="signup.html?next=index.html%23report" class="btn ' + (hero ? 'btn-white' : '') + '">Sign Up to Report</a>' +
          '<a href="login.html?next=index.html%23report" class="btn ' + (hero ? 'btn-outline' : 'btn-light') + '">Log In</a>' +
          (hero ? '<a href="#dashboard" class="btn btn-outline">View Dashboard</a>' : '');
        return;
      }
      const hero = box.dataset.authActions === 'hero';
      const adminLink = currentUser.role === 'admin' ? '<a href="admin.html" class="btn ' + (hero ? 'btn-outline' : 'btn-light') + '">Admin Portal</a>' : '';
      box.innerHTML = '<a href="index.html#report" class="btn ' + (hero ? 'btn-white' : '') + '">Submit a Report</a>' +
        '<a href="dashboard.html" class="btn ' + (hero ? 'btn-outline' : 'btn-light') + '">My Dashboard</a>' + adminLink +
        '<button type="button" class="btn ' + (hero ? 'btn-outline' : 'btn-light') + '" data-home-logout>Log Out</button>';
      const button = box.querySelector('[data-home-logout]');
      if (button) button.addEventListener('click', logoutUser);
    });
    const panel = document.querySelector('[data-auth-panel]');
    if (panel) {
      const heading = panel.querySelector('h3');
      const text = panel.querySelector('p');
      if (currentUser) {
        if (heading) heading.textContent = 'Welcome, ' + (currentUser.name || 'Member') + '.';
        if (text) text.innerHTML = 'You are logged in. Submit a report from here or open your dashboard to follow its status.';
      } else {
        if (heading) heading.textContent = 'New visitor? Start here.';
        if (text) text.innerHTML = 'Create a free account or log in from this dashboard, then submit your problem report with its location. Your report will start with <strong>Pending</strong> status.';
      }
    }
  }

  async function logoutUser() {
    await api.request('/api/auth/logout', { method: 'POST', body: '{}' });
    currentUser = null;
    renderNav();
    renderAuthActions();
    toast('You have been logged out.');
  }

  function prefillReport() {
    if (!currentUser) return;
    const name = document.getElementById('reportName');
    const phone = document.getElementById('reportPhone');
    if (name && !name.value) name.value = currentUser.name || '';
    if (phone && !phone.value) phone.value = currentUser.phone || '';
  }

  function readPhoto(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve('');
      if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) {
        return reject(new Error('Photo must be JPG, PNG, or WebP.'));
      }
      if (file.size > 1300000) {
        return reject(new Error('Please choose a photo smaller than 1.3 MB, or submit without a photo.'));
      }
      const reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = function () { reject(new Error('The photo could not be read.')); };
      reader.readAsDataURL(file);
    });
  }

  async function submitReport(event) {
    event.preventDefault();
    event.stopImmediatePropagation();

    if (!currentUser) await loadUser();
    if (!currentUser) {
      toast('Please log in before submitting a report.');
      window.location.href = '/login.html?next=' + encodeURIComponent('index.html#report');
      return;
    }

    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const photoInput = document.getElementById('reportPhoto');
    const photoFile = photoInput && photoInput.files ? photoInput.files[0] : null;

    const payload = {
      name: value('reportName'),
      phone: value('reportPhone'),
      city: value('reportCity'),
      area: value('reportArea'),
      landmark: value('reportLandmark'),
      type: value('reportType'),
      message: value('reportMessage'),
      latitude: value('reportLat'),
      longitude: value('reportLng'),
      photoName: photoFile ? photoFile.name : '',
      photoUrl: '',
    };

    if (!payload.name || !payload.phone || !payload.city || !payload.area || !payload.type || payload.message.length < 10) {
      toast('Name, phone, city, area, problem type, and description are required.');
      return;
    }
    if (!payload.landmark && (!payload.latitude || !payload.longitude)) {
      toast('Please add a GPS/map pin location or a nearby landmark.');
      const box = document.getElementById('locationBox');
      if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (button) button.disabled = true;
    try {
      payload.photoUrl = await readPhoto(photoFile);
      const data = await api.request('/api/reports', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      const success = document.getElementById('reportSuccess');
      const idText = document.getElementById('reportIdText');
      if (idText) idText.textContent = data.report.reportId;
      if (success) {
        success.classList.add('show');
        success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      toast('Report saved in MongoDB. Status: Pending.');
      form.reset();
      prefillReport();
      const preview = document.getElementById('photoPreview');
      if (preview) preview.classList.remove('show');
      const status = document.getElementById('locationStatus');
      if (status) status.textContent = '';
    } catch (error) {
      if (error.status === 401) {
        window.location.href = '/login.html?next=' + encodeURIComponent('index.html#report');
        return;
      }
      toast(error.message);
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function trackReport(event) {
    if (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    const input = document.getElementById('trackInput');
    const result = document.getElementById('trackResult');
    const reportId = input ? input.value.trim().toUpperCase() : '';
    if (!reportId) { toast('Please enter your Report ID.'); return; }
    try {
      const data = await api.request('/api/reports/track/' + encodeURIComponent(reportId));
      const report = data.report;
      const history = (report.statusHistory || []).map(function (item) {
        return '<li><strong>' + esc(api.statusLabel(item.status)) + '</strong> — ' +
          esc(new Date(item.changedAt).toLocaleString()) +
          (item.note ? '<br>' + esc(item.note) : '') + '</li>';
      }).join('');
      result.innerHTML = '<h3>' + esc(report.type) + ' — ' + esc(report.area) + '</h3>' +
        '<p class="track-loc">' + esc(report.city) + ' · Report ID: ' + esc(report.reportId) + '</p>' +
        '<p><span class="status-badge status-' + esc(report.status) + '">' + esc(api.statusLabel(report.status)) + '</span></p>' +
        (report.adminNote ? '<p><strong>Admin note:</strong> ' + esc(report.adminNote) + '</p>' : '') +
        '<ul>' + history + '</ul>';
      result.classList.add('show');
    } catch (error) {
      result.innerHTML = '<h3>' + esc(reportId) + '</h3><p class="track-loc">' + esc(error.message) + '</p>';
      result.classList.add('show');
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    loadUser();

    const form = document.getElementById('reportForm');
    if (form) form.addEventListener('submit', submitReport, true);

    const trackBtn = document.getElementById('trackBtn');
    if (trackBtn) trackBtn.addEventListener('click', trackReport, true);
    const trackInput = document.getElementById('trackInput');
    if (trackInput) trackInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') trackReport(event);
    }, true);
  });
})();
