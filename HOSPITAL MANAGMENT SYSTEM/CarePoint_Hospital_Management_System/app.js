const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const today = new Date();
$('#today').textContent = today.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});

function showToast(message){
  const toast=$('#toast'); toast.textContent=message; toast.classList.add('show');
  clearTimeout(window.toastTimer); window.toastTimer=setTimeout(()=>toast.classList.remove('show'),2600);
}
function navigate(page){
  if(!$('#'+page)) page='overview';
  $$('.page').forEach(p=>p.classList.remove('active-page'));
  $('#'+page).classList.add('active-page');
  $$('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===page));
  $('#pageCrumb').textContent=page.charAt(0).toUpperCase()+page.slice(1);
  $('#sidebar').classList.remove('open');
  window.location.hash=page;
}
$$('.nav-link').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();navigate(a.dataset.page)}));
$$('[data-goto]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();navigate(a.dataset.goto)}));
window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)||'overview'));
if(location.hash) navigate(location.hash.slice(1));
$('#menuBtn').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));

$$('[data-open-modal]').forEach(btn=>btn.addEventListener('click',()=>$('#'+btn.dataset.openModal).classList.add('show')));
$$('.close-modal').forEach(btn=>btn.addEventListener('click',()=>btn.closest('.modal-backdrop').classList.remove('show')));
$$('.modal-backdrop').forEach(bg=>bg.addEventListener('click',e=>{if(e.target===bg)bg.classList.remove('show')}));
document.addEventListener('keydown',e=>{if(e.key==='Escape')$$('.modal-backdrop').forEach(m=>m.classList.remove('show'))});

let patients = JSON.parse(localStorage.getItem('carepointPatients')||'[]');
let appointments = JSON.parse(localStorage.getItem('carepointAppointments')||'[]');
const initials = name=>name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
const escapeHtml = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function renderPatients(){
  const rows=$('#patientRows');
  rows.innerHTML=patients.map((p,i)=>`<tr><td><div class="person"><div class="avatar ${['peach','sky','mint','lavender'][i%4]}">${initials(p.name)}</div><div><b>${escapeHtml(p.name)}</b><small>#PT-${1050+i}</small></div></div></td><td>${escapeHtml(p.age)}</td><td>${escapeHtml(p.phone)}</td><td>${escapeHtml(p.gender)}</td><td>${escapeHtml(p.date)}</td></tr>`).join('') || '<tr><td colspan="5">No new patients added yet.</td></tr>';
  $('#patientCount').textContent=(1248+patients.length).toLocaleString('en-IN');
}
function renderAppointments(){
  const rows=$('#appointmentRows');
  rows.innerHTML=appointments.map(a=>`<tr><td>${escapeHtml(a.patient)}</td><td>${escapeHtml(a.doctor)}</td><td>${escapeHtml(a.date)} · ${escapeHtml(a.time)}</td><td>${escapeHtml(a.reason)}</td><td><span class="pill confirmed">Confirmed</span></td></tr>`).join('') || '<tr><td colspan="5">No new appointments booked yet.</td></tr>';
  $('#appointmentCount').textContent=86+appointments.length;
  const upcoming=$('#upcomingRows');
  if(appointments.length){
    const latest=appointments.slice(-4).reverse();
    upcoming.innerHTML=latest.map((a,i)=>`<tr><td><div class="person"><div class="avatar ${['peach','sky','mint','lavender'][i%4]}">${initials(a.patient)}</div><div><b>${escapeHtml(a.patient)}</b><small>New patient</small></div></div></td><td>${escapeHtml(a.doctor)}</td><td>${escapeHtml(a.time)}</td><td><span class="pill confirmed">Confirmed</span></td></tr>`).join('');
  }
}
$('#patientForm').addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
  data.date=today.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
  patients.push(data);localStorage.setItem('carepointPatients',JSON.stringify(patients));
  renderPatients();e.currentTarget.reset();$('#patientModal').classList.remove('show');showToast('Patient record added successfully.');
});
$('#appointmentForm').addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));
  appointments.push(data);localStorage.setItem('carepointAppointments',JSON.stringify(appointments));
  renderAppointments();e.currentTarget.reset();$('#appointmentModal').classList.remove('show');showToast('Appointment booked successfully.');
});
$('#patientSearch').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase();$$('#patientRows tr').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q)?'':'none');
});
$('#appointmentSearch').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase();$$('#appointmentRows tr').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(q)?'':'none');
});
$('#invoiceBtn').addEventListener('click',()=>showToast('Invoice creation can be connected to a backend in the next phase.'));
renderPatients();renderAppointments();
