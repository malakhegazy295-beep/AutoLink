const $ = s => document.querySelector(s);
let role = sessionStorage.getItem('role');

async function api(data) {
  const res = await fetch('api.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  const json = await res.json();
  $('#msg').textContent = json.error || json.message || 'Done';
  return res.ok ? json : null;
}
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const btn = (label, data) => `<button class="btn" data-send='${JSON.stringify(data)}'>${label}</button>`;

async function load() {
  const rows = await api({ action: 'list' });
  if (!rows) return;
  $('#list').innerHTML = rows.map(r => {
    let actions = '';
    if (role === 'owner' && r.Status === 'Quoted') actions = btn(`Book for ${esc(r.Price)}`, { action: 'book', quotation: r.QuotationID });
    if (role === 'owner' && r.Status === 'Completed') actions = btn('Rate 5 stars', { action: 'review', request: r.RequestID, rating: 5 });
    if (role === 'provider' && ['Open', 'Quoted'].includes(r.Status)) actions = `<input placeholder="Price">` + btn('Send quote', { action: 'quote', request: r.RequestID });
    if (role === 'provider' && ['Booked', 'In Progress'].includes(r.Status)) actions = btn('Next status', { action: 'advance', request: r.RequestID });
    return `<div class="card">#${r.RequestID} ${esc(r.Description)} (${r.Status}) ${actions}</div>`;
  }).join('') || 'No requests yet';
}

document.addEventListener('submit', async e => {
  e.preventDefault();
  const action = e.target.dataset.action;
  const json = await api({ action, ...Object.fromEntries(new FormData(e.target)) });
  if (json && action === 'login') { role = json.role; sessionStorage.setItem('role', role); load(); }
});
$('#list').addEventListener('click', async e => {
  if (!e.target.dataset.send) return;
  const data = JSON.parse(e.target.dataset.send);
  if (data.action === 'quote') data.price = e.target.previousElementSibling.value;
  if (await api(data)) load();
});
$('#load').onclick = load;
$('#out').onclick = async () => { await api({ action: 'logout' }); $('#list').innerHTML = ''; };
