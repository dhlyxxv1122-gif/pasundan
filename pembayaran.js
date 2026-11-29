const formatRupiah = (amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
const result = document.querySelector('#result');
const historyList = document.querySelector('#history-list');
const applicantCard = document.querySelector('#student-card');
const applicantKey = 'pasundan-ppdb-demo-applicant-v1';
const historyKey = 'pasundan-ppdb-demo-payment-history-v1';
const admissionWaves = [
  { name: 'Gelombang I', start: '2026-10-01', end: '2027-01-31', endLabel: '31 Januari 2027' },
  { name: 'Gelombang II', start: '2027-02-01', end: '2027-04-30', endLabel: '30 April 2027' },
  { name: 'Gelombang III', start: '2027-05-01', end: '2027-07-17', endLabel: '17 Juli 2027' }
];

function configureCurrentWave() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(new Date());
  const dateParts = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const today = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
  const activeWave = admissionWaves.find((wave) => today >= wave.start && today <= wave.end);
  const selector = document.querySelector('#applicant-wave');
  const submitButton = document.querySelector('#applicant-form button[type="submit"]');
  const todayLabel = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(new Date());

  admissionWaves.forEach((wave) => {
    const option = [...selector.options].find((item) => item.value === wave.name);
    const card = document.querySelector(`[data-wave-card="${wave.name}"]`);
    const state = card.querySelector('small');
    const isOpen = wave === activeWave;
    const hasPassed = today > wave.end;
    option.disabled = !isOpen;
    option.textContent = `${wave.name} · ${option.textContent.split(' · ')[1]} · ${isOpen ? 'Sedang dibuka' : hasPassed ? 'Ditutup' : 'Belum dibuka'}`;
    card.classList.toggle('is-current', isOpen);
    state.textContent = isOpen ? 'Sedang dibuka' : hasPassed ? 'Sudah ditutup' : 'Belum dibuka';
  });

  if (activeWave) {
    selector.value = activeWave.name;
    document.querySelector('#ppdb-current-wave').textContent = `Tanggal Jakarta: ${todayLabel} · ${activeWave.name} sedang dibuka hingga ${activeWave.endLabel}.`;
    submitButton.disabled = false;
  } else {
    selector.value = '';
    selector.disabled = true;
    submitButton.disabled = true;
    document.querySelector('#ppdb-current-wave').textContent = `Tanggal Jakarta: ${todayLabel} · Pendaftaran PPDB 2027–2028 sedang tidak dibuka.`;
  }
}

function readLocal(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}

function applicantMarkup(applicant) {
  applicantCard.replaceChildren();
  const avatar = document.createElement('div');
  avatar.className = 'payment-avatar';
  avatar.textContent = applicant ? applicant.name.trim().slice(0, 2).toUpperCase() : '01';
  const details = document.createElement('div');
  const label = document.createElement('span');
  label.textContent = applicant ? `PENDAFTAR DEMO · ${applicant.code}` : 'LANGKAH PENDAFTARAN';
  const name = document.createElement('strong');
  name.textContent = applicant ? applicant.name : 'Lengkapi formulir calon murid';
  const extra = document.createElement('small');
  extra.textContent = applicant ? `${applicant.wave} · ${applicant.major}` : 'Data tersimpan hanya di browser ini.';
  details.append(label, name, extra);
  applicantCard.append(avatar, details);
  if (applicant) {
    const check = document.createElement('b');
    check.textContent = '✓';
    applicantCard.append(check);
  }
}

function renderHistory() {
  const records = readLocal(historyKey, []);
  if (!records.length) {
    historyList.innerHTML = '<p class="payment-empty">Belum ada pengajuan konfirmasi.</p>';
    return;
  }
  historyList.replaceChildren(...records.map((record) => {
    const row = document.createElement('div');
    row.className = 'history-row';
    const details = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = `${record.applicant} · ${formatRupiah(record.amount)}`;
    const meta = document.createElement('small');
    meta.textContent = `${record.date} · ${record.method} · Ref: ${record.reference}`;
    details.append(title, meta);
    const status = document.createElement('span');
    status.className = 'status';
    status.textContent = 'Menunggu verifikasi';
    row.append(details, status);
    return row;
  }));
}

function showResult(title, message, isError = false) {
  result.hidden = false;
  result.className = `result payment-result${isError ? ' error' : ''}`;
  result.replaceChildren();
  const heading = document.createElement('strong');
  heading.textContent = title;
  const description = document.createElement('span');
  description.textContent = message;
  result.append(heading, description);
}

configureCurrentWave();

document.querySelector('#applicant-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const applicant = {
    code: `PPDB-27-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    name: String(form.get('name')).trim(),
    phone: String(form.get('phone')).trim(),
    wave: String(form.get('wave')),
    major: String(form.get('major'))
  };
  localStorage.setItem(applicantKey, JSON.stringify(applicant));
  applicantMarkup(applicant);
  showResult('Data pendaftaran tersimpan di perangkat ini', `Nomor demo ${applicant.code}. Data belum dikirim ke panitia; hubungi panitia untuk melanjutkan proses pendaftaran.`);
});

document.querySelector('#payment-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const applicant = readLocal(applicantKey, null);
  if (!applicant) {
    showResult('Lengkapi data calon murid dahulu', 'Simpan formulir pendaftaran sebelum mengirim konfirmasi biaya PPDB.', true);
    return;
  }
  const form = new FormData(event.currentTarget);
  const amount = Number(form.get('amount'));
  const reference = String(form.get('reference')).trim();
  if (!Number.isSafeInteger(amount) || amount < 1 || !reference) {
    showResult('Periksa data pembayaran', 'Isi nominal yang telah dikonfirmasi panitia dan nomor referensi atau catatan pembayaran.', true);
    return;
  }
  const record = {
    applicant: applicant.name,
    amount,
    method: String(form.get('method')),
    reference,
    date: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date())
  };
  const records = readLocal(historyKey, []);
  records.unshift(record);
  localStorage.setItem(historyKey, JSON.stringify(records.slice(0, 20)));
  showResult('Konfirmasi tersimpan di perangkat ini', `Pengajuan ${formatRupiah(amount)} atas nama ${applicant.name} menunggu verifikasi. Ini bukan bukti pembayaran dan belum dikirim ke sekolah.`);
  document.querySelector('#reference').value = '';
  renderHistory();
});

document.querySelector('#clear-history').addEventListener('click', () => {
  localStorage.removeItem(historyKey);
  result.hidden = true;
  renderHistory();
});

applicantMarkup(readLocal(applicantKey, null));
renderHistory();
