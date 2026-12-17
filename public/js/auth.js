(function () {
  const api = window.ProblemPulseApi;

  function showMessage(text, type) {
    const box = document.getElementById('authMessage');
    if (!box) return;
    box.textContent = text;
    box.className = 'app-message show ' + (type || 'error');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const mode = form.dataset.mode;
    const button = form.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    try {
      const result = await api.request('/api/auth/' + mode, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      showMessage(result.message + ' Opening your dashboard...', 'success');
      const fallback = result.user && result.user.role === 'admin' ? '/admin.html' : '/dashboard.html';
      window.setTimeout(function () { window.location.href = api.safeNext(fallback); }, 450);
    } catch (error) {
      showMessage(error.message, 'error');
      button.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('authForm');
    if (form) form.addEventListener('submit', handleSubmit);
  });
})();
