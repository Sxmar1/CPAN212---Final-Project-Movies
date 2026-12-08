// This part is where we ask the user to confirm before a movie is deleted.
document.querySelectorAll('.delete-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    if (!confirm('Delete this movie? This cannot be undone.')) {
      e.preventDefault();
    }
  });
});
