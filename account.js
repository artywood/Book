// Учебный пример: данные доступны только в этом браузере.
const accountDialog = document.getElementById('accountDialog');
const accountButton = document.getElementById('accountButton');
const authForm = document.getElementById('authForm');
const authError = document.getElementById('authError');
let registration = false;
let currentEmail = sessionStorage.getItem('bookUser') || '';

function readUsers() {
  try { return JSON.parse(localStorage.getItem('bookUsers') || '[]'); }
  catch (error) { return []; }
}
function updateAccount() {
  const user = readUsers().find(item => item.email === currentEmail);
  if (!user) currentEmail = '';
  document.getElementById('authView').hidden = !!user;
  document.getElementById('profileView').hidden = !user;
  accountButton.textContent = user ? 'Профиль' : 'Войти';
  if (user) {
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileEmail').textContent = user.email;
  }
}
accountButton.onclick = () => { updateAccount(); accountDialog.showModal(); };
document.getElementById('closeAccount').onclick = () => accountDialog.close();
document.getElementById('toggleAuth').onclick = () => {
  registration = !registration;
  document.getElementById('nameLabel').hidden = !registration;
  authForm.elements.name.required = registration;
  document.getElementById('authTitle').textContent = registration ? 'Регистрация' : 'Вход';
  document.getElementById('authSubmit').textContent = registration ? 'Создать профиль' : 'Войти';
  document.getElementById('toggleAuth').textContent = registration ? 'Уже есть профиль' : 'Регистрация';
  authError.textContent = '';
};
authForm.onsubmit = async event => {
  event.preventDefault();
  const name = authForm.elements.name.value.trim();
  const email = authForm.elements.email.value.trim().toLowerCase();
  const password = authForm.elements.password.value;
  if (registration && !name) { authError.textContent = 'Введите имя.'; return; }
  if (!window.crypto || !crypto.subtle) {
    authError.textContent = 'В этом браузере недоступно создание и проверка пароля.';
    return;
  }
  try {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const passwordHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    const users = readUsers();
    if (registration) {
      if (users.some(user => user.email === email)) {
        authError.textContent = 'Профиль с такой почтой уже есть.'; return;
      }
      users.push({name, email, passwordHash});
      localStorage.setItem('bookUsers', JSON.stringify(users));
    } else if (!users.some(user => user.email === email && user.passwordHash === passwordHash)) {
      authError.textContent = 'Неверная почта или пароль.'; return;
    }
    sessionStorage.setItem('bookUser', email);
    currentEmail = email;
    authForm.reset();
    authError.textContent = '';
    updateAccount();
  } catch (error) {
    authError.textContent = 'Не удалось сохранить или проверить профиль в браузере.';
  }
};
document.getElementById('logout').onclick = () => {
  sessionStorage.removeItem('bookUser');
  currentEmail = '';
  updateAccount();
};
updateAccount();
