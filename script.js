const examples = [
  {title:'Мастер и Маргарита', author:'Михаил Булгаков', genre:'Классика', city:'Астрахань'},
  {title:'Маленький принц', author:'Антуан де Сент-Экзюпери', genre:'Приключения', city:'Москва'},
  {title:'Гордость и предубеждение', author:'Джейн Остин', genre:'Роман', city:'Казань'},
  {title:'451° по Фаренгейту', author:'Рэй Брэдбери', genre:'Фантастика', city:'Санкт-Петербург'}
];
let saved = [];
try {
  saved = JSON.parse(localStorage.getItem('bookExchange') || '[]');
  if (!Array.isArray(saved)) saved = [];
} catch (error) { saved = []; }

const books = document.getElementById('books');
const search = document.getElementById('search');
const genre = document.getElementById('genre');
const empty = document.getElementById('empty');

function render() {
  books.replaceChildren();
  const query = search.value.trim().toLowerCase();
  const list = [...saved, ...examples].filter(book =>
    (book.title + ' ' + book.author).toLowerCase().includes(query) &&
    (!genre.value || book.genre === genre.value)
  );
  empty.hidden = list.length > 0;
  list.forEach((book, index) => {
    const card = document.createElement('article');
    card.className = 'card';
    const cover = document.createElement('div');
    cover.className = 'cover';
    cover.style.background = ['#e8aac7', '#e6d48e', '#bcb0e1', '#a9cdd2'][index % 4];
    cover.textContent = book.title;
    const content = document.createElement('div');
    content.className = 'card-content';
    const title = document.createElement('h3');
    title.textContent = book.title;
    const author = document.createElement('p');
    author.className = 'author';
    author.textContent = book.author;
    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = book.genre + ' • ' + book.city;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Предложить обмен';
    button.onclick = () => {
      document.getElementById('contactText').textContent = book.contact
        ? 'Контакт владельца: ' + book.contact
        : 'Это пример объявления. Контакт владельца не указан.';
      document.getElementById('contactDialog').showModal();
    };
    content.append(title, author, meta, button);
    card.append(cover, content);
    books.append(card);
  });
}
search.addEventListener('input', render);
genre.addEventListener('change', render);
document.getElementById('randomBook').onclick = () => {
  const all = [...saved, ...examples];
  const book = all[Math.floor(Math.random() * all.length)];
  document.getElementById('randomResult').textContent = '«' + book.title + '» — ' + book.author;
  const link = document.getElementById('randomLink');
  link.hidden = false;
  link.onclick = () => { search.value = book.title; genre.value = ''; render(); };
};
const dialog = document.getElementById('addDialog');
document.getElementById('addBook').onclick = () => dialog.showModal();
document.getElementById('navAdd').onclick = event => { event.preventDefault(); dialog.showModal(); };
document.getElementById('closeAdd').onclick = () => dialog.close();
document.getElementById('closeContact').onclick = () => document.getElementById('contactDialog').close();
document.getElementById('bookForm').onsubmit = event => {
  event.preventDefault();
  const book = Object.fromEntries(new FormData(event.currentTarget).entries());
  const next = [book, ...saved];
  try { localStorage.setItem('bookExchange', JSON.stringify(next)); }
  catch (error) { alert('Не удалось сохранить книгу в браузере.'); return; }
  saved = next;
  search.value = '';
  genre.value = '';
  render();
  event.currentTarget.reset();
  dialog.close();
  document.getElementById('catalog').scrollIntoView();
};
render();
