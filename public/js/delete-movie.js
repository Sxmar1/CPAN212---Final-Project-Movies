document.querySelectorAll('.delete-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    if (!confirm('Delete this movie? This cannot be undone.')) {
      e.preventDefault();
    }
  });
});
