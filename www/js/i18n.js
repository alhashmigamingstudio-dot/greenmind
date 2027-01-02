const ur = {Home:'ہوم',Assistant:'اسسٹنٹ',Tools:'ٹولز',Learn:'سیکھیں',Profile:'پروفائل',More:'مزید','Dark theme':'ڈارک تھیم','Light theme':'لائٹ تھیم',
"Today's green tip":'آج کا سبز مشورہ',"Today's weather":'آج کا موسم','Your city':'آپ کا شہر','Show weather':'موسم دیکھیں','Green tools':'سبز ٹولز','Eco games':'ماحولیاتی گیمز','AI Green Assistant':'اے آئی گرین اسسٹنٹ',Message:'پیغام',Send:'بھیجیں','Clear chat':'چیٹ صاف کریں',
Carbon:'کاربن',Waste:'کچرا',Energy:'توانائی',"Today's challenges":'آج کے چیلنج',Badges:'بیجز','Check answers':'جواب چیک کریں','Your profile':'آپ کا پروفائل','Display name':'نام','Save name':'نام محفوظ کریں',Account:'اکاؤنٹ',Email:'ای میل','Sign in':'سائن اِن','Create account':'اکاؤنٹ بنائیں','Sign out':'سائن آؤٹ',
'Streak':'سلسلہ','Jungle':'جنگل','Scanner':'اسکینر','Voice':'آواز','AI quiz':'اے آئی کوئز','Air':'ہوا','Report':'رپورٹ','Bill':'بل','Ranks':'درجہ بندی'};
export const isUrdu = () => { try { return localStorage.getItem('lang') === 'ur'; } catch { return false; } };
function walk() {
  const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = it.nextNode());) { const k = n.nodeValue.trim(); if (ur[k]) n.nodeValue = n.nodeValue.replace(k, ur[k]); }
}
const btn = document.createElement('button');
btn.type = 'button'; btn.className = 'btn'; btn.textContent = isUrdu() ? 'English' : 'اردو';
btn.onclick = () => { try { localStorage.setItem('lang', isUrdu() ? 'en' : 'ur'); } catch { return; } location.reload(); };
document.querySelector('header')?.append(btn);
if (isUrdu()) { document.documentElement.lang = 'ur'; document.documentElement.dir = 'rtl'; walk(); new MutationObserver(walk).observe(document.body, { childList: true, subtree: true }); }
