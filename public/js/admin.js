(function () {
  const api = window.ProblemPulseApi;
  const esc = api.escapeHtml;
  let reports = [];

  function setMessage(text, type) {
    const box = document.getElementById('adminMessage');
    box.textContent = text || '';
    box.className = text ? 'app-message show ' + (type || 'success') : 'app-message';
  }

  function renderStats(stats) {
    const labels = [
      ['total', 'Total'], ['pending', 'Pending'], ['accepted', 'Accepted'],
      ['in-progress', 'In Progress'], ['solved', 'Solved'], ['rejected', 'Rejected'],
    ];
    document.getElementById('statsGrid').innerHTML = labels.map(function (item) {
      return '<div class="stat-card"><strong>' + esc(stats[item[0]] || 0) + '</strong><span>' + esc(item[1]) + '</span></div>';
    }).join('');
  }

  function actionButton(report, status, label, cls) {
    return '<button type="button" class="app-button ' + (cls || '') + '" data-action="status" data-id="' + esc(report.id) + '" data-status="' + esc(status) + '">' + esc(label) + '</button>';
  }

  function reportCard(report) {
    const reporter = report.user && report.user.email
      ? report.user.name + ' (' + report.user.email + ')'
      : report.name;
    const location = [report.city, report.area, report.landmark].filter(Boolean).join(' · ');
    const coords = report.latitude != null && report.longitude != null
      ? '<br>GPS: <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(report.latitude + ',' + report.longitude) + '">' + esc(report.latitude) + ', ' + esc(report.longitude) + '</a>'
      : '';
    const photo = report.photoUrl ? '<img class="report-photo" src="' + esc(report.photoUrl) + '" alt="Report photo">' : '';
    return '<article class="report-card" data-card="' + esc(report.id) + '">' +
      '<div class="report-head"><div><h3>' + esc(report.type) + ' — ' + esc(report.area) + '</h3>' +
      '<div class="report-meta">Report ID: <strong>' + esc(report.reportId) + '</strong><br>' +
      'Reporter: ' + esc(reporter) + '<br>Phone: ' + esc(report.phone) + '<br>' +
      'Location: ' + esc(location) + coords + '<br>Date: ' + esc(new Date(report.createdAt).toLocaleString()) + '</div></div>' +
      '<span class="status-badge status-' + esc(report.status) + '">' + esc(api.statusLabel(report.status)) + '</span></div>' +
      '<p>' + esc(report.message) + '</p>' + photo +
      '<textarea class="admin-note" data-note="' + esc(report.id) + '" placeholder="Write an admin note (optional)">' + esc(report.adminNote || '') + '</textarea>' +
      '<div class="report-actions">' +
      actionButton(report, 'accepted', 'Accept') +
      actionButton(report, 'in-progress', 'In Progress', 'secondary') +
      actionButton(report, 'solved', 'Solved') +
      actionButton(report, 'pending', 'Pending', 'warning') +
      actionButton(report, 'rejected', 'Decline', 'danger') +
      '<button type="button" class="app-button danger" data-action="delete" data-id="' + esc(report.id) + '">Delete</button>' +
      '</div></article>';
  }

  function render() {
    const list = document.getElementById('adminReportList');
    if (!reports.length) {
      list.innerHTML = '<div class="app-card empty-state"><h2>No reports found</h2><p class="app-small">Change the filter or search text and try again.</p></div>';
      return;
    }
    list.innerHTML = reports.map(reportCard).join('');
  }

  async function load() {
    const status = document.getElementById('statusFilter').value;
    const search = document.getElementById('searchInput').value.trim();
    const params = new URLSearchParams({ status: status, search: search });
    try {
      const data = await api.request('/api/admin/reports?' + params.toString());
      reports = data.reports;
      renderStats(data.stats);
      render();
    } catch (error) {
      if (error.status === 401) {
        window.location.href = '/login.html?next=' + encodeURIComponent('/admin.html');
        return;
      }
      if (error.status === 403) {
        document.getElementById('adminReportList').innerHTML = '<div class="app-card empty-state"><h2>Admin access required</h2><p class="app-small">This portal is only for the admin account.</p><a class="app-button" href="/dashboard.html">My Dashboard</a></div>';
        return;
      }
      setMessage(error.message, 'error');
    }
  }

  async function handleAction(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = button.dataset.id;
    button.disabled = true;
    try {
      if (button.dataset.action === 'delete') {
        if (!window.confirm('Are you sure you want to permanently delete this report?')) {
          button.disabled = false;
          return;
        }
        const result = await api.request('/api/admin/reports/' + encodeURIComponent(id), { method: 'DELETE' });
        setMessage(result.message, 'success');
      } else {
        const noteBox = document.querySelector('[data-note="' + CSS.escape(id) + '"]');
        const result = await api.request('/api/admin/reports/' + encodeURIComponent(id) + '/status', {
          method: 'PATCH',
          body: JSON.stringify({ status: button.dataset.status, adminNote: noteBox ? noteBox.value : '' }),
        });
        setMessage(result.message + ' New status: ' + api.statusLabel(result.report.status), 'success');
      }
      await load();
    } catch (error) {
      setMessage(error.message, 'error');
      button.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('filterBtn').addEventListener('click', load);
    document.getElementById('statusFilter').addEventListener('change', load);
    document.getElementById('searchInput').addEventListener('keydown', function (event) {
      if (event.key === 'Enter') load();
    });
    document.getElementById('adminReportList').addEventListener('click', handleAction);
    const logout = document.getElementById('logoutBtn');
    if (logout) logout.addEventListener('click', async function () {
      await api.request('/api/auth/logout', { method: 'POST', body: '{}' });
      window.location.href = '/login.html';
    });
    load();
  });
})();
