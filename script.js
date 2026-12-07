const API_URL = 'https://open.er-api.com/v6/latest/';
const $ = id => document.getElementById(id);

let rates = null;
let ratesBase = null;

function flagUrl(code) {
  const country = code === 'EUR' ? 'eu' : code.slice(0, 2).toLowerCase();
  return `https://flagcdn.com/w80/${country}.png`;
}
function updateFlags() {
  for (const id of ['from', 'to']) {
    const img = $(id + 'Flag');
    img.hidden = false;
    img.src = flagUrl($(id).value);
    img.onerror = () => { img.hidden = true; };
  }
}

function fmt(n) {
  const digits = n >= 1 ? 2 : 6;
  return n.toLocaleString('en-US', { maximumFractionDigits: digits });
}

async function loadRates(base) {
  if (ratesBase === base && rates) return true;
  $('rate').textContent = 'Loading...';
  try {
    const res = await fetch(API_URL + base);
    const data = await res.json();
    if (data.result !== 'success') throw new Error('API error');
    rates = data.rates;
    ratesBase = base;
    return true;
  } catch (e) {
    $('rate').textContent = 'Error: check your internet connection';
    return false;
  }
}

async function getRate() {
  const from = $('from').value;
  const to = $('to').value;
  const amount = parseFloat($('amount').value);

  $('getBtn').disabled = true;
  if (await loadRates(from)) {
    const rate = rates[to];
    if (!isNaN(amount) && amount > 0) {
      $('rate').textContent = `${fmt(amount)} ${from} = ${fmt(amount * rate)} ${to}`;
    } else {
      $('rate').textContent = `1 ${from} = ${fmt(rate)} ${to}`;
    }
  }
  $('getBtn').disabled = false;
}

function swap() {
  const from = $('from').value;
  $('from').value = $('to').value;
  $('to').value = from;
  $('swapBtn').classList.toggle('spin');
  updateFlags();
  getRate();
}

async function init() {
  if (!(await loadRates('USD'))) return;
  const options = Object.keys(rates).sort().map(c => `<option value="${c}">${c}</option>`).join('');
  $('from').innerHTML = options;
  $('to').innerHTML = options;
  $('from').value = 'USD';
  $('to').value = 'KGS';
  updateFlags();
  getRate();
}

$('getBtn').addEventListener('click', getRate);
$('swapBtn').addEventListener('click', swap);
$('from').addEventListener('change', () => { updateFlags(); getRate(); });
$('to').addEventListener('change', () => { updateFlags(); getRate(); });
$('amount').addEventListener('keydown', e => e.key === 'Enter' && getRate());

init();
