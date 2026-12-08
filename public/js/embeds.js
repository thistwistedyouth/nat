// Players load only when someone presses "Play here".
document.querySelectorAll('.embed').forEach(function (box) {
  var btn = box.querySelector('.embed-play');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var frame = document.createElement('iframe');
    frame.src = box.dataset.src;
    frame.title = box.dataset.title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.setAttribute('allowfullscreen', '');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    if (box.dataset.height) frame.style.height = box.dataset.height + 'px';
    var note = box.querySelector('.embed-note');
    if (note) note.remove();
    btn.replaceWith(frame);
    box.classList.add('is-loaded');
  });
});
