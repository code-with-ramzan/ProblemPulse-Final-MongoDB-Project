(function () {
  const api = window.ProblemPulseApi;
  const esc = api.escapeHtml;

  function reportCard(report) {
    const history = (report.statusHistory || []).map(function (item) {
      return '<span>' + esc(api.statusLabel(item.status)) + ' · ' + esc(new Date(item.changedAt).toLocaleDateString()) + '</span>';
    }).join('');
    const photo = report.photoUrl ? '<img class="report-photo" src="' + esc(report.photoUrl) + '" alt="Report photo">' : '';
    const note = report.adminNote ? '<p><strong>Admin note:</strong> ' + esc(report.adminNote) + '</p>' : '';
    return '<article class="report-card">' +
      '<div class="report-head"><div><h3>' + esc(report.type) + ' — ' + esc(report.area) + '</h3>' +
      '<div class="report-meta">Report ID: <strong>' + esc(report.reportId) + '</strong><br>' +
      esc(report.city) + (report.landmark ? ' · ' + esc(report.landmark) : '') + '<br>' +
      'Date: ' + esc(new Date(report.createdAt).toLocaleString()) + '</div></div>' +
      '<span class="status-badge status-' + esc(report.status) + '">' + esc(api.statusLabel(report.status)) + '</span></div>' +
      '<p>' + esc(report.message) + '</p>' + note + photo +
      '<div class="timeline">' + history + '</div></article>';
  }

  async function load() {
    const list = document.getElementById('reportList');
    const welcome = document.getElementById('welcomeText');
    try {
      const me = await api.request('/api/auth/me');
      welcome.textContent = 'Welcome, ' + me.user.name + '. Only your reports and their statuses are shown here.';
      const data = await api.request('/api/reports/mine');
      if (!data.reports.length) {
        list.innerHTML = '<div class="app-card empty-state"><h2>No reports yet</h2><p class="app-small">Submit your first report and it will appear here with Pending status.</p><a class="app-button" href="/#report">Report a Problem</a></div>';
        return;
      }
      list.innerHTML = data.reports.map(reportCard).join('');
    } catch (error) {
      if (error.status === 401) {
        window.location.href = '/login.html?next=' + encodeURIComponent('/dashboard.html');
        return;
      }
      list.innerHTML = '<div class="app-card"><p class="app-message show error">' + esc(error.message) + '</p></div>';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    const logout = document.getElementById('logoutBtn');
    if (logout) logout.addEventListener('click', async function () {
      await api.request('/api/auth/logout', { method: 'POST', body: '{}' });
      window.location.href = '/';
    });
    load();
  });
})();
