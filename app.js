// ==========================================
// ЧАСТИНА 1: ФОРМА ТА ВАЛІДАЦІЯ
// ==========================================

// 1. Знаходимо елементи форми на сторінці
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');

// 2. Стан валідації (чи правильно заповнене кожне поле)
// Спочатку все false (неправильно)
const validationState = {
  name: false,
  email: false,
  phone: false,
  message: false
};

// 3. Функція Debounce (затримка перевірки)
function debounce(func, delay) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
}

// 4. Правила перевірки (валідатори) для кожного поля
const validators = {
  // Ім'я: мінімум 2 літери
  name: (value) => value.length >= 2 ? '' : 'Ім\'я має містити щонайменше 2 символи',
  
  // Email: перевірка через регулярний вираз (наявність @ та крапки)
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Введіть коректний email (наприклад: test@mail.com)',
  
  // Телефон: має починатися з +380 і містити рівно 9 цифр після
  phone: (value) => /^\+380\d{9}$/.test(value) ? '' : 'Формат телефону має бути: +380XXXXXXXXX',
  
  // Повідомлення: від 20 до 500 символів
  message: (value) => (value.length >= 20 && value.length <= 500) ? '' : `Повідомлення: ${value.length}/500 (мінімум 20)`
};

// 5. Функція оновлення прогрес-бару
function updateProgress() {
  // Рахуємо, скільки полів зараз мають статус true
  const validFieldsCount = Object.values(validationState).filter(Boolean).length;
  const totalFields = Object.keys(validationState).length; // Завжди 4
  
  // Вираховуємо відсоток (наприклад, 2 з 4 = 50%)
  const percentage = (validFieldsCount / totalFields) * 100;
  
  // Змінюємо ширину синьої смужки та текст
  progressBar.style.width = `${percentage}%`;
  progressText.textContent = Math.round(percentage);

  // Розблоковуємо кнопку "Відправити", ТІЛЬКИ якщо всі 100% заповнені правильно
  submitBtn.disabled = percentage !== 100;
}

// 6. Функція перевірки одного конкретного поля
function validateField(inputElement) {
  const fieldName = inputElement.name; // 'name', 'email', 'phone' або 'message'
  const value = inputElement.value.trim(); // Забираємо зайві пробіли по краях
  const errorDiv = document.getElementById(`${fieldName}Error`); // Знаходимо місце для тексту помилки
  
  // Викликаємо відповідне правило з нашого об'єкта validators
  const errorMessage = validators[fieldName](value);

  if (errorMessage) {
    // Якщо текст помилки є -> поле невалідне
    inputElement.classList.remove('valid');
    inputElement.classList.add('invalid');
    errorDiv.textContent = errorMessage;
    validationState[fieldName] = false;
  } else {
    // Якщо помилки немає -> поле валідне
    inputElement.classList.remove('invalid');
    inputElement.classList.add('valid');
    errorDiv.textContent = '';
    validationState[fieldName] = true;
  }

  // Після кожної перевірки оновлюємо загальний прогрес
  updateProgress();
}

// 7. СЛУХАЧ ПОДІЙ (Event Delegation)
// Вішаємо слухача на всю форму, а не на кожне поле окремо (це вимога завдання)
form.addEventListener('input', debounce((event) => {
  // Перевіряємо, чи подія сталася саме в полі вводу
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
    validateField(event.target);
  }
}, 300)); // Ті самі 300 мілісекунд затримки

// 8. Обробка натискання кнопки "Відправити"
form.addEventListener('submit', (e) => {
  e.preventDefault(); // Забороняємо сторінці перезавантажуватись
  alert('Успіх! Форма відправлена. 🎉');
  
  // Очищаємо форму після відправки
  form.reset();
  Object.keys(validationState).forEach(key => validationState[key] = false);
  updateProgress();
  document.querySelectorAll('.valid, .invalid').forEach(el => el.classList.remove('valid', 'invalid'));
});
// ==========================================
// ЧАСТИНА 2: ЖИВИЙ ПОШУК (ФІЛЬТРАЦІЯ)
// ==========================================

// 1. База даних студентів (понад 30 елементів)
const students = [
  "Олександр Іваненко", "Марія Петренко", "Іван Сидоренко", "Анна Коваленко", "Петро Бондаренко",
  "Олена Ткаченко", "Дмитро Кравченко", "Юлія Шевченко", "Максим Мельник", "Катерина Поліщук",
  "Андрій Бойко", "Вікторія Лисенко", "Сергій Романенко", "Наталія Козак", "Олег Марченко",
  "Тетяна Павленко", "Ігор Руденко", "Аліна Мороз", "Роман Савченко", "Дарина Левченко",
  "Володимир Гриценко", "Оксана Харченко", "Тарас Яковенко", "Ірина Костенко", "Микола Макаренко",
  "Христина Назаренко", "Денис Захаренко", "Софія Тарасенко", "Вадим Кузьменко", "Єлизавета Федоренко",
  "Артем Степаненко", "Анастасія Романчук", "Євген Гаврилюк"
];

// 2. Знаходимо елементи на сторінці
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');
const noResults = document.getElementById('noResults');

// 3. Функція для відображення списку (з підсвічуванням тексту)
function renderList(list, searchText = '') {
  // Очищаємо поточний список перед новим малюванням
  searchResults.innerHTML = '';

  if (list.length === 0) {
    // Якщо масив порожній (нічого не знайдено)
    searchResults.classList.add('hidden');
    noResults.classList.remove('hidden');
    return;
  }

  // Якщо результати є
  searchResults.classList.remove('hidden');
  noResults.classList.add('hidden');

  // Перебираємо знайдених студентів і створюємо для кожного <li>
  list.forEach(student => {
    const li = document.createElement('li');
    
    if (searchText) {
      // ПІДСВІЧУВАННЯ: Створюємо правило для пошуку (ігноруємо великі/малі літери)
      const regex = new RegExp(`(${searchText})`, 'gi');
      // Загортаємо знайдені літери в тег <span class="highlight"> (він робить фон жовтим у CSS)
      li.innerHTML = student.replace(regex, '<span class="highlight">$1</span>');
    } else {
      // Якщо рядок пошуку порожній, виводимо звичайний текст
      li.textContent = student;
    }
    
    searchResults.appendChild(li);
  });
}

// 4. Показуємо всіх студентів при першому завантаженні сторінки
renderList(students);

// 5. СЛУХАЧ ПОДІЙ: Реагуємо на введення тексту в пошук
// Використовуємо ту саму функцію debounce (затримка 300мс), яку ми створили для форми
searchInput.addEventListener('input', debounce((e) => {
  // Беремо те, що ввів користувач, робимо маленькими літерами і забираємо пробіли по краях
  const searchTerm = e.target.value.toLowerCase().trim();

  // Фільтруємо масив: залишаємо тільки тих, чиє ім'я містить введений текст
  const filteredStudents = students.filter(student => 
    student.toLowerCase().includes(searchTerm)
  );

  // Малюємо новий відфільтрований список і передаємо текст для підсвічування
  renderList(filteredStudents, searchTerm);
}, 300));