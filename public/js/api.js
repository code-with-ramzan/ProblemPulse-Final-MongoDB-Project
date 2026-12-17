window.ProblemPulseApi = (function () {
  async function request(path, options) {
    const response = await fetch(path, Object.assign({
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
    }, options || {}));
    let data = {};
    try { data = await response.json(); } catch (error) { data = {}; }
    if (!response.ok) {
      const err = new Error(data.message || 'Request failed. Please try again.');
      err.status = response.status;
      throw err;
    }
    return data;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function statusLabel(status) {
    return {
      pending: 'Pending',
      accepted: 'Accepted',
      'in-progress': 'In Progress',
      solved: 'Solved',
      rejected: 'Rejected / Declined',
    }[status] || status;
  }

  function safeNext(defaultPath) {
    const next = new URLSearchParams(window.location.search).get('next');
    if (next && next.startsWith('/') && !next.startsWith('//')) return next;
    return defaultPath;
  }

  return { request, escapeHtml, statusLabel, safeNext };
})();
