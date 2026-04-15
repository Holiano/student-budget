const STORAGE_KEY = 'student_budget_entries';

function getEntries() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function fmt(amount) {
  return amount.toFixed(2) + ' kr';
}

function updateBalance(entries) {
  const income = entries
    .filter(e => e.type === 'income')
    .reduce((sum, e) => sum + e.amount, 0);
  const expense = entries
    .filter(e => e.type === 'expense')
    .reduce((sum, e) => sum + e.amount, 0);
  const balance = income - expense;

  const balanceEl = document.getElementById('balance');
  balanceEl.textContent = fmt(balance);
  balanceEl.className = 'balance-amount ' + (balance >= 0 ? 'positive' : 'negative');

  document.getElementById('totalIncome').textContent = '+ ' + fmt(income);
  document.getElementById('totalExpense').textContent = '- ' + fmt(expense);
}

function renderList(entries) {
  const list = document.getElementById('transactionList');

  if (entries.length === 0) {
    list.innerHTML = '<li class="empty-state">No transactions yet. Add your first entry!</li>';
    return;
  }

  const sorted = [...entries].sort((a, b) => b.id - a.id);

  list.innerHTML = sorted.map(e => `
    <li class="transaction-item">
      <div class="transaction-dot ${e.type}"></div>
      <div class="transaction-info">
        <div class="transaction-desc">${e.description}</div>
        <div class="transaction-meta">${e.category} · ${e.date}</div>
      </div>
      <div class="transaction-amount ${e.type}">
        ${e.type === 'income' ? '+' : '-'} ${fmt(e.amount)}
      </div>
      <button class="btn-delete" data-id="${e.id}">✕</button>
    </li>
  `).join('');

  list.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => deleteEntry(btn.dataset.id));
  });
}

function deleteEntry(id) {
  const entries = getEntries().filter(e => e.id.toString() !== id);
  saveEntries(entries);
  updateBalance(entries);
  renderList(entries);
}

document.getElementById('entryForm').addEventListener('submit', function (e) {
  e.preventDefault();

  const type = document.querySelector('input[name="type"]:checked').value;
  const entry = {
    id: Date.now(),
    description: document.getElementById('description').value.trim(),
    amount: parseFloat(document.getElementById('amount').value),
    category: document.getElementById('category').value,
    type,
    date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  };

  const entries = getEntries();
  entries.push(entry);
  saveEntries(entries);
  updateBalance(entries);
  renderList(entries);
  this.reset();
  document.querySelector('input[name="type"][value="expense"]').checked = true;
});

document.getElementById('clearAll').addEventListener('click', () => {
  if (confirm('Clear all transactions?')) {
    saveEntries([]);
    updateBalance([]);
    renderList([]);
  }
});

// Init
const initial = getEntries();
updateBalance(initial);
renderList(initial);
