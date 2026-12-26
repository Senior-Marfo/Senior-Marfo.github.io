// The enquiry form writes a message for WhatsApp or email. Nothing is stored or sent by the site.
{
const EMAIL = 'polmbre@gmail.com', WHATSAPP = '233591050800', KEY = 'brief-draft';
const form = $('brief'), fields = ['who', 'need', 'more'];
const note = t => { $('note').textContent = t; };
const subject = () => `Project enquiry: ${$('need').value}`;
const body = () => `Hello Senior,\n\nI need: ${$('need').value}\n\n${$('more').value.trim()}\n\n${$('who').value.trim()}`;
const preview = () => {
  $('ms').textContent = subject();
  $('mb').textContent = `Hello Senior,\n\n${$('more').value.trim() || 'Your message appears here as you type.'}\n\n${$('who').value.trim() || 'Your name'}`;
};

// Keep an unsent draft in this browser tab, then apply the service chosen on another page.
try { const d = JSON.parse(sessionStorage.getItem(KEY)) || {}; fields.forEach(f => { if (d[f]) $(f).value = d[f]; }); } catch {}
const asked = new URLSearchParams(location.search).get('need');
if ([...$('need').options].some(o => o.value === asked)) $('need').value = asked;
preview();
form.addEventListener('input', () => {
  preview();
  try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(fields.map(f => [f, $(f).value])))); } catch {}
});

form.addEventListener('submit', e => {
  e.preventDefault();
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(body())}`, '_blank', 'noopener');
  note('Press send in WhatsApp. If it did not open, message +233 59 105 0800.');
});
$('mail').addEventListener('click', () => {
  if (!form.reportValidity()) return;
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body())}`;
  note(`Press send in your email app. If nothing opened, copy the message and send it to ${EMAIL}.`);
});
$('copy').addEventListener('click', async () => {
  if (!form.reportValidity()) return;
  try { await navigator.clipboard.writeText(`${subject()}\n\n${body()}`); note('Copied. Paste it into WhatsApp or an email.'); }
  catch { note(`Copying was blocked. Please email ${EMAIL} directly.`); }
});
}
