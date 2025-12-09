document.addEventListener('DOMContentLoaded', function () {

  const form = document.getElementById('feedback-form');
  const results = document.getElementById('form-results');
  const popup = document.getElementById('form-popup');
  const popupClose = document.getElementById('popup-close');
  const submitBtn = form.querySelector('button[type="submit"]');

  const fields = {
    name: document.getElementById('name'),
    surname: document.getElementById('surname'),
    email: document.getElementById('email'),
    phone: document.getElementById('phone'),
    address: document.getElementById('address'),
    rating1: document.getElementById('rating1'),
    rating2: document.getElementById('rating2'),
    rating3: document.getElementById('rating3')
  };

  // ---------------- 에러 메세지 ----------------
  function setError(field, msg) {
    let small = field.parentNode.querySelector('.error-text');
    if (!small) {
      small = document.createElement('small');
      small.classList.add('error-text');
      small.style.color = 'red';
      field.parentNode.appendChild(small);
    }
    small.textContent = msg;
    field.style.borderColor = 'red';
  }

  function clearError(field) {
    let small = field.parentNode.querySelector('.error-text');
    if (small) small.textContent = '';
    field.style.borderColor = '';
  }

  // ---------------- 검증 ----------------
  function validateName(field) {
    const v = field.value.trim();
    if (v === '') return setError(field, 'Required');
    if (!/^[A-Za-z]+$/.test(v)) return setError(field, 'Letters only');
    clearError(field);
  }

  function validateEmail(field) {
    const v = field.value.trim();
    if (v === '') return setError(field, 'Required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
      return setError(field, 'Invalid email');
    clearError(field);
  }

  function validateAddress(field) {
    const v = field.value.trim();
    if (v.length < 5) return setError(field, 'Too short');
    clearError(field);
  }

  // ------------ Lithuanian phone mask: +370 XXX XX XXX ------------
  function maskPhone(field) {
    let v = field.value.replace(/\D/g, '');

    if (!v.startsWith('370')) v = '370' + v;

    let out = '+370 ';
    if (v.length > 3) out += v.substring(3, 6);
    if (v.length > 6) out += ' ' + v.substring(6, 8);
    if (v.length > 8) out += ' ' + v.substring(8, 11);

    field.value = out.trim();

    if (v.length < 11) {
      setError(field, 'Invalid LT number');
    } else {
      clearError(field);
    }
  }

  function validateRating(field) {
    const n = Number(field.value);
    if (n < 1 || n > 10) return setError(field, '1–10 only');
    clearError(field);
  }

  // ------------- 이벤트 연결 -------------
  fields.name.addEventListener('input', () => validateName(fields.name));
  fields.surname.addEventListener('input', () => validateName(fields.surname));
  fields.email.addEventListener('input', () => validateEmail(fields.email));
  fields.address.addEventListener('input', () => validateAddress(fields.address));
  fields.rating1.addEventListener('input', () => validateRating(fields.rating1));
  fields.rating2.addEventListener('input', () => validateRating(fields.rating2));
  fields.rating3.addEventListener('input', () => validateRating(fields.rating3));
  fields.phone.addEventListener('input', () => maskPhone(fields.phone));

  // ---------------- Submit 활성화 체크 ----------------
  function checkValid() {
    const errors = document.querySelectorAll('.error-text');
    const anyError = [...errors].some(e => e.textContent !== '');
    const empty = Object.values(fields).some(f => f.value.trim() === '');

    submitBtn.disabled = anyError || empty;
  }

  document.addEventListener('input', checkValid);

  // ---------------- Submit 이벤트 ----------------
  form.addEventListener('submit', function (e) {
    e.preventDefault();  // reload 방지

    const data = {
      name: fields.name.value.trim(),
      surname: fields.surname.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      address: fields.address.value.trim(),
      rating1: Number(fields.rating1.value),
      rating2: Number(fields.rating2.value),
      rating3: Number(fields.rating3.value)
    };

    const avg = ((data.rating1 + data.rating2 + data.rating3) / 3).toFixed(1);

    results.innerHTML = `
      <p>Name: ${data.name}</p>
      <p>Surname: ${data.surname}</p>
      <p>Email: ${data.email}</p>
      <p>Phone number: ${data.phone}</p>
      <p>Address: ${data.address}</p>
      <p>Rating 1: ${data.rating1}</p>
      <p>Rating 2: ${data.rating2}</p>
      <p>Rating 3: ${data.rating3}</p>
      <p><strong>Average:</strong> <span id="avg">${avg}</span></p>
      <p><strong>${data.name} ${data.surname}: ${avg}</strong></p>
    `;

    const avgEl = document.getElementById('avg');
    if (avg < 4) avgEl.style.color = 'red';
    else if (avg < 7) avgEl.style.color = 'orange';
    else avgEl.style.color = 'green';

    popup.classList.add('show');
    popup.setAttribute('aria-hidden', 'false');
  });

  // ---------------- 팝업 닫기 ----------------
  popupClose.addEventListener('click', () => {
    popup.classList.remove('show');
    popup.setAttribute('aria-hidden', 'true');
  });

});

document.addEventListener('DOMContentLoaded', function () {
  // ==== Memory Game ====

  const symbols = ['🍎','🍌','🍇','🍉','🍓','🍑','🍍','🥝','🍋','🍒','🥕','🌽'];

  const boardEl = document.getElementById('memory-board');
  const movesEl = document.getElementById('mg-moves');
  const matchesEl = document.getElementById('mg-matches');
  const difficultySelect = document.getElementById('mg-difficulty');
  const startBtn = document.getElementById('mg-start');
  const restartBtn = document.getElementById('mg-restart');
  const winMessageEl = document.getElementById('memory-win-message');
  
  const bestEl = document.getElementById('mg-best');

  if (!boardEl) return; // 섹션 없으면 그냥 종료

  let deck = [];
  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let moves = 0;
  let matches = 0;
  let totalPairs = 0;
  let gameStarted = false;

  let mgTimer = null;
  let mgSeconds = 0;

  function getPairCount() {
    const diff = difficultySelect.value;
    if (diff === 'easy') return 6;   // 4x3 = 12 cards
    if (diff === 'hard') return 12;  // 6x4 = 24 cards
    return 6;
  }

  function buildDeck() {
    const pairCount = getPairCount();
    const picked = symbols.slice(0, pairCount);
    const temp = [];

    picked.forEach((sym, index) => {
      temp.push({ id: index * 2, symbol: sym, matched: false });
      temp.push({ id: index * 2 + 1, symbol: sym, matched: false });
    });

    deck = shuffle(temp);
    totalPairs = pairCount;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderBoard() {
    boardEl.innerHTML = '';
    const diff = difficultySelect.value;
    boardEl.dataset.difficulty = diff;

    deck.forEach(card => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'memory-card';
      btn.dataset.id = card.id;
      btn.dataset.symbol = card.symbol;

      btn.innerHTML = `
        <span class="card-inner">
          <span class="card-face card-front"></span>
          <span class="card-face card-back">${card.symbol}</span>
        </span>
      `;

      btn.addEventListener('click', onCardClick);
      boardEl.appendChild(btn);
    });
  }

  function resetStats() {
    moves = 0;
    matches = 0;
    updateStats();
    winMessageEl.textContent = '';
  }

function bestKey() {
  return 'memory-best-' + difficultySelect.value;
}

function loadBest() {
  const best = localStorage.getItem(bestKey());
  bestEl.textContent = best ? best : '–';
}

function saveBestIfBetter() {
  const key = bestKey();
  const prev = localStorage.getItem(key);

  if (prev === null || moves < Number(prev)) {
    localStorage.setItem(key, moves);
    bestEl.textContent = moves;
  }
}

    function startTimer() {
    stopTimer();           // 중복 방지
    mgSeconds = 0;
    document.getElementById('mg-time').textContent = 0;

    mgTimer = setInterval(() => {
      mgSeconds++;
      document.getElementById('mg-time').textContent = mgSeconds;
    }, 1000);
  }

  function stopTimer() {
    if (mgTimer !== null) {
      clearInterval(mgTimer);
      mgTimer = null;
    }
  }


  function updateStats() {
    movesEl.textContent = moves;
    matchesEl.textContent = `${matches} / ${totalPairs}`;
  }

  function initGame() {
    gameStarted = true;
    firstCard = null;
    secondCard = null;
    lockBoard = false;

    buildDeck();
    renderBoard();
    resetStats();

    loadBest();
    startTimer();
  }

  function onCardClick(e) {
    if (!gameStarted) return;

    const cardEl = e.currentTarget;
    if (lockBoard) return;
    if (cardEl.classList.contains('flipped') ||
        cardEl.classList.contains('matched')) return;

    cardEl.classList.add('flipped');

    if (!firstCard) {
      firstCard = cardEl;
      return;
    }

    secondCard = cardEl;
    lockBoard = true;
    moves++;
    updateStats();

    const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

    if (isMatch) {
      setTimeout(() => {
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        matches++;
        updateStats();
        resetTurn();

        if (matches === totalPairs) {
          winMessageEl.textContent = 'You matched all pairs! 🎉 (' + mgSeconds + ' s)';
          
          saveBestIfBetter();
          stopTimer();

        }
      }, 300);
    } else {
      setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        resetTurn();
      }, 800); // ~1초 안에서 다시 뒤집힘
    }
  }

  function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
  }

  // 이벤트
  startBtn.addEventListener('click', initGame);
  restartBtn.addEventListener('click', initGame);

  difficultySelect.addEventListener('change', () => {
    if (gameStarted) {
      initGame(); // 난이도 바뀌면 보드 재생성 + 상태 리셋
    }
  });
});

