'use strict';

const form = document.querySelector('#comment-form');
const comments = document.querySelector('#comments');
const total = document.querySelector('#comment-total');
const emptyState = document.querySelector('#empty-state');

const fields = {
  author: {
    input: document.querySelector('#author'),
    counter: document.querySelector('#author-count'),
    error: document.querySelector('#author-error'),
    min: 2,
    max: 30,
    tooShort: 'Введите имя из 2 символов или больше.',
    tooLong: 'Сократите имя до 30 символов.',
  },
  message: {
    input: document.querySelector('#message'),
    counter: document.querySelector('#message-count'),
    error: document.querySelector('#message-error'),
    min: 1,
    max: 200,
    tooShort: 'Введите комментарий.',
    tooLong: 'Сократите комментарий до 200 символов.',
  },
};

const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
});

function textLength(text) {
  return [...text].length;
}

function validationMessage(field, value) {
  const length = textLength(value);
  if (length < field.min) return field.tooShort;
  if (length > field.max) return field.tooLong;
  return '';
}

function showError(field, error) {
  field.error.textContent = error;
  field.error.hidden = error === '';
  if (error) {
    field.input.setAttribute('aria-invalid', 'true');
  } else {
    field.input.removeAttribute('aria-invalid');
  }
}

function updateCounter(field, value) {
  const length = textLength(value);
  field.counter.textContent = length + ' / ' + field.max;
  field.counter.classList.toggle('over-limit', length > field.max);
}

function createComment(author, message) {
  const item = document.createElement('li');
  item.className = 'comment';

  const header = document.createElement('div');
  header.className = 'comment-header';

  const name = document.createElement('h3');
  name.textContent = author;

  const time = document.createElement('time');
  const now = new Date();
  time.dateTime = now.toISOString();
  time.textContent = timeFormatter.format(now);

  const text = document.createElement('p');
  text.className = 'comment-message';
  text.textContent = message;

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove-button';
  remove.textContent = 'Удалить';
  remove.setAttribute('aria-label', 'Удалить комментарий пользователя ' + author);

  header.append(name, time);
  item.append(header, text, remove);
  return item;
}

function updateListState() {
  const count = comments.childElementCount;
  total.textContent = 'Всего ' + count;
  emptyState.hidden = count > 0;
  comments.hidden = count === 0;
}

function handleSubmit(event) {
  event.preventDefault();

  const author = fields.author.input.value.trim();
  const message = fields.message.input.value.trim();
  const authorError = validationMessage(fields.author, author);
  const messageError = validationMessage(fields.message, message);

  showError(fields.author, authorError);
  showError(fields.message, messageError);
  if (authorError || messageError) {
    const invalidField = authorError ? fields.author : fields.message;
    invalidField.input.focus();
    return;
  }

  comments.prepend(createComment(author, message));
  updateListState();
  form.reset();
  for (const field of Object.values(fields)) {
    updateCounter(field, '');
  }
  fields.author.input.focus();
}

form.addEventListener('submit', handleSubmit);

for (const field of Object.values(fields)) {
  field.input.addEventListener('input', () => {
    const value = field.input.value.trim();
    updateCounter(field, value);
    if (!field.error.hidden) {
      showError(field, validationMessage(field, value));
    }
  });
}

comments.addEventListener('click', event => {
  const button = event.target.closest('.remove-button');
  if (!button) return;

  const item = button.closest('.comment');
  const focusItem = item.nextElementSibling || item.previousElementSibling;
  item.remove();
  updateListState();

  if (focusItem) {
    focusItem.querySelector('.remove-button').focus();
  } else {
    fields.author.input.focus();
  }
});
