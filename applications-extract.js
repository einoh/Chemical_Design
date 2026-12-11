// Run on https://classrecord.golden-success.com/c/939361/applications (javascript_tool in Chrome).
// Returns a JSON string mapping every placeholder in applications-post-4x5.html to its value.
(() => {
  const main = document.querySelector('main') || document.body;
  const lines = main.innerText.split('\n').map(s => s.trim()).filter(Boolean);
  const after = (label, n = 1) => {
    const i = lines.findIndex(l => l.toUpperCase() === label.toUpperCase());
    if (i < 0) throw new Error(`"${label}" not found on the page`);
    return lines[i + n];
  };
  const count = label => {
    const v = after(label);
    if (!/^[\d,]+$/.test(v)) throw new Error(`"${label}" is not followed by a number: ${v}`);
    return v;
  };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Period, e.g. "2026-2027 · 2nd Semester · open" and "3 Nov 2026 – 12 Dec 2026 · Open"
  const select = main.querySelector('select');
  const periodName = (select ? select.options[select.selectedIndex].text : after('PERIOD')).trim();
  // Dates only: the page adds " · Open", which the period name already says.
  const range = (lines.find(l => /^\d{1,2} \w{3} \d{4} – \d{1,2} \w{3} \d{4}/.test(l)) || '').replace(/ · \w+$/, '');

  // "By program and year level" table: the table whose header starts with PROGRAM.
  const table = [...document.querySelectorAll('table')]
    .find(t => /^PROGRAM\b/i.test((t.querySelector('thead') || t.rows[0]).innerText.trim()));
  if (!table) throw new Error('Program table not found');
  const rows = [...table.querySelectorAll('tbody tr')].map(r =>
    [...r.children].map(c => c.innerText.trim().replace(/\s+/g, ' ')));
  const programRows = rows.map(r =>
    `<tr><td class="pg">${esc(r[0])}</td>${r.slice(1, -1).map(c => `<td>${esc(c)}</td>`).join('')}<td class="tt">${esc(r[r.length - 1])}</td></tr>`
  ).join('');

  return JSON.stringify(window.__applications = {
    PERIOD_NAME: periodName,
    PERIOD_RANGE: range,
    DATE_TIME: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    TOTAL: count('TOTAL APPLICATIONS'),
    CLEARANCE_MISSING: count('CLEARANCE NOT UPLOADED'),
    RETURNED: count('RETURNED'),
    APPROVED: count('APPROVED'),
    REJECTED: count('REJECTED'),
    WITHDRAWN: count('WITHDRAWN'),
    CLEARANCE_UPLOADED: count('CLEARANCE UPLOADED'),
    FLAG_ADVANCED: count('Advanced subjects'),
    FLAG_BACK: count('Back subjects'),
    FLAG_SHIFT: count('Program shift'),
    FLAG_GRADUATING: count('Graduating'),
    FLAG_CONTACT: count('Contact changed'),
    PROGRAM_ROWS: programRows,
  });
})()
