const display = document.querySelector('output');
const historyLine = document.querySelector('#history');
let value = '0', left = null, op = '', fresh = true;

const records = document.querySelector('#records');
const clearAll = document.querySelector('#clear-all');

function updateCount() {
  const count = records.childElementCount;
  document.querySelector('#count').textContent = count + '件';
  clearAll.disabled = count === 0;
}

function recordCalculation(expression, result) {
  const row = document.createElement('li');
  const calculation = document.createElement('div');
  const answer = document.createElement('strong');
  const remove = document.createElement('button');
  calculation.textContent = expression;
  answer.textContent = result;
  calculation.append(answer);
  remove.textContent = '削除';
  remove.setAttribute('aria-label', expression + result + ' の履歴を削除');
  remove.addEventListener('click', () => {
    row.remove();
    updateCount();
  });
  row.append(calculation, remove);
  records.prepend(row);
  records.scrollTop = 0;
  updateCount();
}

clearAll.addEventListener('click', () => {
  if (!window.confirm('計算履歴をすべて削除しますか？')) return;
  records.replaceChildren();
  updateCount();
});

function reset() {
  value = '0';
  left = null;
  op = '';
  fresh = true;
  historyLine.textContent = '';
}

function calculate(a, b) {
  switch (op) {
    case '+': return a + b;
    case '−': return a - b;
    case '×': return a * b;
    case '÷': return a / b;
  }
}

// 電卓と同様に入力順で計算する。
function input(key) {
  if (key === 'AC') return reset();
  if (value === 'エラー') reset();

  if (/^[0-9.]$/.test(key)) {
    if (fresh) {
      if (!op) historyLine.textContent = '';
      value = '0';
      fresh = false;
    }
    if (key === '.') {
      if (!value.includes('.')) value += '.';
    } else if (value.replace('.', '').length < 15) {
      value = value === '0' ? key : value + key;
    }
    return;
  }
  if (key === '⌫') {
    if (!fresh) value = value.slice(0, -1) || '0';
    return;
  }
  if (key === '=' && (!op || fresh)) return;
  if (op && !fresh) {
    historyLine.textContent = left + ' ' + op + ' ' + value + ' =';
    const result = calculate(left, Number(value));
    op = '';
    fresh = true;
    if (!Number.isFinite(result)) {
      historyLine.textContent = '計算できません';
      value = 'エラー';
      return;
    }
    value = String(Number(result.toPrecision(15)));
    recordCalculation(historyLine.textContent, value);
  }
  if (key !== '=') {
    left = Number(value);
    op = key;
    historyLine.textContent = value + ' ' + op;
    fresh = true;
  }
}

function press(key) {
  input(key);
  display.textContent = value;
  display.classList.toggle('small', value.length > 8);
}

document.querySelector('.keys').addEventListener('click', event => {
  if (event.target.matches('button')) press(event.target.textContent);
});
const shortcuts = { '*': '×', '/': '÷', '-': '−', Enter: '=', Escape: 'AC', Backspace: '⌫' };
document.addEventListener('keydown', event => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'Enter' && event.target.closest('aside button')) return;
  const key = shortcuts[event.key] || event.key;
  if (/^[0-9.+×÷−=]$/.test(key) || key === 'AC' || key === '⌫') {
    event.preventDefault();
    press(key);
  }
});

const darkMode = document.querySelector('#dark-mode');
function applyTheme() {
  document.body.classList.toggle('dark', darkMode.checked);
}

try {
  darkMode.checked = localStorage.getItem('calculator.theme') === 'dark';
} catch {
  darkMode.checked = false;
}
applyTheme();
darkMode.addEventListener('change', () => {
  applyTheme();
  try {
    localStorage.setItem('calculator.theme', darkMode.checked ? 'dark' : 'light');
  } catch {
    // ブラウザが保存を制限している場合も、ページ内では切り替え可能。
  }
});
