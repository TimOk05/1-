const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');

function closeMenu(returnFocus = false) {
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  if (returnFocus) menuButton.focus();
}

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') closeMenu(true);
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});
window.matchMedia('(min-width: 601px)').addEventListener('change', () => closeMenu());

const figures = [...document.querySelectorAll('.gallery figure')];
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    figures.forEach(figure => {
      figure.hidden = button.dataset.filter !== 'all' && !figure.dataset.category.split(' ').includes(button.dataset.filter);
    });
    const count = figures.filter(figure => !figure.hidden).length;
    document.querySelector('#gallery-status').textContent = `Showing ${count} ${button.textContent.toLowerCase()} pieces`;
  });
});

const photoDialog = document.querySelector('#photo-dialog');
const draftDialog = document.querySelector('#draft-dialog');
let lastDialogTrigger;

function openDialog(dialog, trigger) {
  lastDialogTrigger = trigger;
  closeMenu();
  dialog.showModal();
  document.body.classList.add('dialog-open');
}

document.querySelectorAll('.gallery-image').forEach(button => {
  button.addEventListener('click', () => {
    const source = button.querySelector('img');
    const image = document.querySelector('#dialog-image');
    image.src = source.src;
    image.alt = source.alt;
    document.querySelector('#photo-title').textContent = button.dataset.title;
    openDialog(photoDialog, button);
  });
});

[photoDialog, draftDialog].forEach(dialog => {
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('dialog-open');
    lastDialogTrigger?.focus({ preventScroll: true });
  });
});

document.querySelectorAll('.project-choice').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelector('#size').value = link.dataset.project === 'small' ? 'Small — up to 10 cm' : 'Large — over 20 cm';
    document.querySelector('#design-type').value = 'A custom idea';
  });
});

const ideaForm = document.querySelector('#idea-form');
ideaForm.inert = false;
const ideaInput = document.querySelector('#idea');
const placementInput = document.querySelector('#placement');

function checkTrimmedLength(input, minimum, message) {
  input.setCustomValidity(input.value.trim().length < minimum ? message : '');
}
ideaInput.addEventListener('input', () => checkTrimmedLength(ideaInput, 10, 'Please describe your idea in at least 10 characters.'));
placementInput.addEventListener('input', () => checkTrimmedLength(placementInput, 2, 'Please add a placement or write “not sure”.'));

ideaForm.addEventListener('submit', event => {
  event.preventDefault();
  checkTrimmedLength(ideaInput, 10, 'Please describe your idea in at least 10 characters.');
  checkTrimmedLength(placementInput, 2, 'Please add a placement or write “not sure”.');
  if (!ideaForm.reportValidity()) return;
  const form = new FormData(ideaForm);
  const draft = `Hi Sadie! I’d like to enquire about a tattoo.\n\nStarting point: ${form.get('type')}\nMy idea: ${form.get('idea').trim()}\nApproximate size: ${form.get('size')}\nPlacement: ${form.get('placement').trim()}\nStudio: ${form.get('location')}\n\nCould you let me know what might work and the next steps? Thank you!`;
  document.querySelector('#draft-text').value = draft;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-draft').textContent = 'Copy my idea';
  openDialog(draftDialog, ideaForm.querySelector('button[type="submit"]'));
});

document.querySelector('#copy-draft').addEventListener('click', async () => {
  const draft = document.querySelector('#draft-text');
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(draft.value);
    document.querySelector('#copy-draft').textContent = 'Copied';
    status.textContent = 'Copied to your clipboard. Nothing has been sent.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'Select and copy the draft above. Nothing has been sent.';
  }
});
