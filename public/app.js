const bookList = document.getElementById('book-list');
const bookForm = document.getElementById('book-form');
const modalOverlay = document.getElementById('modal-overlay');
const editForm = document.getElementById('edit-form');
const modalCancel = document.getElementById('modal-cancel');

let editingId = null;

async function fetchBooks() {
  const res = await fetch('/api/books');
  const books = await res.json();
  renderBooks(books);
}

function renderBooks(books) {
  bookList.innerHTML = '';
  books.forEach((book) => {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
      <h3>${escapeHtml(book.title)}</h3>
      <p><strong>Author:</strong> ${escapeHtml(book.author)}</p>
      <span class="genre-tag">${escapeHtml(book.genre)}</span>
      <div class="card-actions">
        <button class="btn-edit" data-id="${book._id}" data-title="${escapeAttr(book.title)}" data-author="${escapeAttr(book.author)}" data-genre="${escapeAttr(book.genre)}">Edit</button>
        <button class="btn-delete" data-id="${book._id}">Delete</button>
      </div>
    `;
    bookList.appendChild(card);
  });
}

// Create
bookForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const author = document.getElementById('author').value.trim();
  const genre = document.getElementById('genre').value.trim();

  const res = await fetch('/api/books', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, author, genre }),
  });

  if (res.ok) {
    bookForm.reset();
    fetchBooks();
  }
});

// Delete & open edit modal (event delegation)
bookList.addEventListener('click', async (e) => {
  if (e.target.classList.contains('btn-delete')) {
    const id = e.target.dataset.id;
    if (!confirm('Delete this book?')) return;
    const res = await fetch(`/api/books/${id}`, { method: 'DELETE' });
    if (res.ok) fetchBooks();
  }

  if (e.target.classList.contains('btn-edit')) {
    editingId = e.target.dataset.id;
    document.getElementById('edit-title').value = e.target.dataset.title;
    document.getElementById('edit-author').value = e.target.dataset.author;
    document.getElementById('edit-genre').value = e.target.dataset.genre;
    modalOverlay.classList.remove('hidden');
  }
});

// Update
editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('edit-title').value.trim();
  const author = document.getElementById('edit-author').value.trim();
  const genre = document.getElementById('edit-genre').value.trim();

  const res = await fetch(`/api/books/${editingId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, author, genre }),
  });

  if (res.ok) {
    closeModal();
    fetchBooks();
  }
});

modalCancel.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

function closeModal() {
  modalOverlay.classList.add('hidden');
  editingId = null;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return str.replace(/"/g, '&quot;');
}

fetchBooks();
