let clientes = JSON.parse(localStorage.getItem('tn_clientes') || '[]');
let pagos = JSON.parse(localStorage.getItem('tn_pagos') || '[]');
let editIndex = null;
let reciboActual = null;

function guardar(){
  localStorage.setItem('tn_clientes', JSON.stringify(clientes));
  localStorage.setItem('tn_pagos', JSON.stringify(pagos));
}

function money(n){
  const x = String(n).replace(/[^0-9.]/g,'') || '0';
  return 'RD$ ' + Number(x).toLocaleString('es-DO');
}

function hoy(){
  const d = new Date();
  return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear();
}

function numeroRecibo(){
  let n = Number(localStorage.getItem('tn_recibo_num') || '0') + 1;
  localStorage.setItem('tn_recibo_num', n);
  return 'TN-' + new Date().getFullYear() + '-' + String(n).padStart(6,'0');
}

function guardarCliente(){
  const c = {
    nombre:nombre.value.trim(),
    ficha:ficha.value.trim(),
    telefono:telefono.value.trim(),
    plan:plan.value.trim(),
    monto:monto.value.trim(),
    zona:zona.value
  };
  if(!c.nombre || !c.ficha){ alert('Falta nombre o ficha'); return; }
  if(editIndex === null) clientes.push(c); else clientes[editIndex] = c;
  editIndex = null; guardar(); limpiarCliente(); render();
}

function limpiarCliente(){
  nombre.value=''; ficha.value=''; telefono.value=''; plan.value=''; monto.value=''; zona.value='Navarrete'; editIndex=null;
}

function editarCliente(i){
  const c = clientes[i]; editIndex = i;
  nombre.value=c.nombre; ficha.value=c.ficha; telefono.value=c.telefono; plan.value=c.plan; monto.value=c.monto; zona.value=c.zona;
  scrollTo({top:0,behavior:'smooth'});
}

function eliminarCliente(i){
  if(confirm('¿Eliminar este cliente?')){ clientes.splice(i,1); guardar(); render(); }
}

function cobrar(i){
  const c = clientes[i];
  const forma = prompt('Forma de pago: Efectivo, Transferencia o Depósito', 'Transferencia') || 'Transferencia';
  const pago = {...c, forma, fecha:hoy(), numero:numeroRecibo(), monto:c.monto || 'RD$ 0'};
  pagos.unshift(pago); reciboActual = pago; guardar(); pintarRecibo(pago); render();
  document.getElementById('reciboSection').scrollIntoView({behavior:'smooth'});
}

function pintarRecibo(p){
  rNombre.innerText=p.nombre; rFicha.innerText=p.ficha; rTelefono.innerText=p.telefono || '---'; rPlan.innerText=p.plan || '---';
  rMonto.innerText=money(p.monto); rForma.innerText=p.forma; rFecha.innerText=p.fecha; rNumero.innerText=p.numero;
}

function enviarWhatsApp(){
  if(!reciboActual){ alert('Primero registra un pago'); return; }
  const p = reciboActual;
  const msg = `RECIBO DE PAGO TORRESNET\nRecibo: ${p.numero}\nFecha: ${p.fecha}\nCliente: ${p.nombre}\nFicha/ID: ${p.ficha}\nPlan: ${p.plan}\nMonto: ${money(p.monto)}\nForma de pago: ${p.forma}\nEstado: PAGADO\n\nGracias por su preferencia.`;
  window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
}

function renderClientes(){
  const q = (buscar.value || '').toLowerCase();
  clientesDiv = document.getElementById('clientes');
  clientesDiv.innerHTML = '';
  clientes.filter(c => (c.nombre+c.ficha+c.telefono).toLowerCase().includes(q)).forEach((c,i)=>{
    const div = document.createElement('div');
    div.className='client';
    div.innerHTML = `<b>${c.nombre}</b><br>Ficha: ${c.ficha} · Tel: ${c.telefono || '---'}<br>Plan: ${c.plan || '---'} · Monto: ${money(c.monto)} · Zona: ${c.zona}
    <div class="actions"><button onclick="cobrar(${i})">Cobrar</button><button class="secondary" onclick="editarCliente(${i})">Editar</button><button class="ghost" onclick="eliminarCliente(${i})">Eliminar</button></div>`;
    clientesDiv.appendChild(div);
  });
}

function renderPagos(){
  const pagosDiv = document.getElementById('pagos');
  pagosDiv.innerHTML = pagos.length ? '' : '<p>No hay pagos todavía.</p>';
  pagos.forEach(p=>{
    const div = document.createElement('div');
    div.className='pay';
    div.innerHTML = `<b>${p.numero}</b> · ${p.fecha}<br>${p.nombre}<br>${money(p.monto)} · ${p.forma}`;
    pagosDiv.appendChild(div);
  });
}

function renderStats(){
  totalClientes.innerText = clientes.length;
  totalRecibos.innerText = pagos.length;
  const total = pagos.reduce((s,p)=>s + Number(String(p.monto).replace(/[^0-9.]/g,'') || 0),0);
  totalPagos.innerText = 'RD$ ' + total.toLocaleString('es-DO');
}

function render(){ renderClientes(); renderPagos(); renderStats(); }

let deferredPrompt;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredPrompt = e; btnInstall.style.display='inline-block';
});
btnInstall?.addEventListener('click', async()=>{ if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt=null; }});

if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
render();
