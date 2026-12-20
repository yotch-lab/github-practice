const display = document.querySelector('output');
const historyLine = document.querySelector('#history');
let value = '0', left = null, op = '', fresh = true;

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
  const key = shortcuts[event.key] || event.key;
  if (/^[0-9.+×÷−=]$/.test(key) || key === 'AC' || key === '⌫') {
    event.preventDefault();
    press(key);
  }
});
