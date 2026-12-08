// This part is where we wait for the page to load before running our code.
$(document).ready(function () {
  // This part is where we delete a movie when the Delete button is clicked.
  $('.delete-movie').on('click', function (e) {
    e.preventDefault();

    // This part is where we ask "Are you sure?" first.
    if (!confirm('Delete this movie? This cannot be undone.')) {
      return;
    }

    // This part is where we get the movie id from the button and send a DELETE request to the server.
    let $target = $(e.target);
    const id = $target.attr('data-id');

    $.ajax({
      type: 'DELETE',
      url: '/movies/' + id,
      success: function (response) {
        window.location.href = '/movies';
      },
      error: function (err) {
        alert(err.responseText);
      }
    });
  });
});
