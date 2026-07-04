const C = window.FST_CONFIG || {};
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const storageKey = C.storageKey || 'fst_digital_portal_requests_v1';
const services = C.services || [];
const departments = C.departments || [];
let currentStep = 1;

function getRequests(){ try { return JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch(e){ return []; } }
function saveRequests(rows){ localStorage.setItem(storageKey, JSON.stringify(rows)); }
function receipt(){ const n = getRequests().length + 1; return `FST-RI-2026-${String(n).padStart(4,'0')}`; }
function toast(msg){ const t=$('#toast'); if(!t) return; t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),4500); }
function deadlineClosed(){ return new Date() > new Date(C.deadline || '2026-07-10T23:59:00'); }

function initServices(){
  const grid = $('#servicesGrid'); if(!grid) return;
  grid.innerHTML = services.map(s => {
    const open = s.status === 'open';
    const href = open && s.id === 'reintegration' ? '#reintegration' : '#services';
    return `<a class="service-card ${open?'active':'soon'}" href="${href}">
      <span class="tag ${open?'tag-new':'tag-soon'}">${open?'متاحة الآن':'قريبًا'}</span>
      <span class="icon">${s.icon}</span>
      <h3>${s.name}</h3><p>${s.desc}</p>
    </a>`;
  }).join('');
}
function initCountdown(){
  const el = $('#countdownDays'); if(!el) return;
  const diff = new Date(C.deadline) - new Date();
  el.textContent = diff > 0 ? Math.ceil(diff/(1000*60*60*24)) : '0';
  if(deadlineClosed()) document.body.classList.add('closed');
}
function initDepartments(){
  const sel = $('#departmentSelect'); if(!sel) return;
  sel.innerHTML = '<option value="">اختر القسم</option>' + departments.map(d=>`<option>${d}</option>`).join('');
}
function setStep(n){ currentStep = Math.max(1, Math.min(4,n)); $$('.step').forEach(b=>b.classList.toggle('active', Number(b.dataset.step)===currentStep)); $$('.form-step').forEach(p=>p.classList.toggle('active', Number(p.dataset.panel)===currentStep)); }
function formData(form){ return Object.fromEntries(new FormData(form).entries()); }
function review(){
  const f = $('#reintegrationForm'); const d = formData(f); const el = $('#reviewCard');
  el.innerHTML = `<div class="review-lines">
    <p><strong>الطالب:</strong> ${d.fullNameAr || '-'} / ${d.fullNameFr || '-'}</p>
    <p><strong>رقم التسجيل:</strong> ${d.studentId || '-'}</p>
    <p><strong>القسم:</strong> ${d.department || '-'}</p>
    <p><strong>المستوى والتخصص:</strong> ${d.level || '-'} - ${d.speciality || '-'}</p>
    <p><strong>الوضعية:</strong> ${d.caseType || '-'}</p>
    <p><strong>استفادة سابقة:</strong> ${d.previousReintegration || '-'}</p>
  </div>`;
}
function initForm(){
  const form = $('#reintegrationForm'); if(!form) return;
  $$('.step').forEach(b => b.addEventListener('click',()=>setStep(Number(b.dataset.step))));
  $('#nextStep')?.addEventListener('click',()=>setStep(currentStep+1));
  $('#prevStep')?.addEventListener('click',()=>setStep(currentStep-1));
  $('#reviewBtn')?.addEventListener('click', review);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if(deadlineClosed()){ toast('انتهت آجال إيداع طلبات إعادة الإدماج.'); return; }
    if(!form.checkValidity()){ form.reportValidity(); return; }
    const d = formData(form);
    const ref = receipt();
    const row = {...d, ref, service:'إعادة الإدماج', status:'قيد الدراسة', createdAt:new Date().toLocaleString('ar-DZ')};
    const rows = getRequests(); rows.push(row); saveRequests(rows);
    form.reset(); setStep(1);
    toast(`تم تسجيل طلبكم بنجاح. رقم الوصل: ${ref}`);
    alert(`تم تسجيل طلبكم بنجاح\nرقم الوصل: ${ref}\nاحتفظوا به لتتبع الطلب.`);
  });
}
function initTrack(){
  $('#trackBtn')?.addEventListener('click',()=>{
    const q = ($('#trackInput')?.value || '').trim(); const res = $('#trackResult');
    const row = getRequests().find(r => r.ref === q || r.studentId === q);
    if(!row){ res.innerHTML = `<div class="review-card">لا يوجد طلب بهذا الرقم. تأكد من رقم الوصل أو رقم التسجيل.</div>`; return; }
    res.innerHTML = `<div class="review-card"><p><strong>رقم الوصل:</strong> ${row.ref}</p><p><strong>الطالب:</strong> ${row.fullNameAr}</p><p><strong>الخدمة:</strong> ${row.service}</p><p><strong>الحالة:</strong> <span class="status-pill">${row.status}</span></p><p><strong>تاريخ الإيداع:</strong> ${row.createdAt}</p></div>`;
  });
}
function initMobile(){ $('#mobileMenu')?.addEventListener('click',()=>$('#nav')?.classList.toggle('show')); }

document.addEventListener('DOMContentLoaded',()=>{ $('#academicYearHero') && ($('#academicYearHero').textContent=C.academicYear||'2025-2026'); initServices(); initDepartments(); initCountdown(); initForm(); initTrack(); initMobile(); });
