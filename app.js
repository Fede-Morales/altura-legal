const menu = document.querySelector('#menu')
const links = document.querySelector('#links')
const dialog = document.querySelector('dialog')
const content = document.querySelector('#content')

function toggleMenu(open) {
  menu.setAttribute('aria-expanded',String(open))
  links.classList.toggle('open',open)
}
menu.addEventListener('click',()=>toggleMenu(!links.classList.contains('open')))
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && links.classList.contains('open')){
    toggleMenu(false)
    menu.focus()
  }
})
document.addEventListener('click',event=>{
  if(!menu.contains(event.target))toggleMenu(false)
})

// Only aggregate counts are retained, in memory for the current page.
const labels = {hero:'Portada',services:'Servicios',floating:'Botón flotante',footer:'Contacto final'}
const counts = {hero:0,services:0,floating:0,footer:0}
function show(html) {
  content.innerHTML=html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector('[data-close]').focus()
}
function simulate(position) {
  counts[position]++
  show(`<div class="kicker">Simulación de WhatsApp</div>
    <h2 id="title">Primer contacto</h2>
    <p class="message">Hola, quisiera coordinar una consulta legal. ¿Qué horarios tienen disponibles?</p>
    <p>No se abrió WhatsApp ni se envió ningún mensaje. Este clic se registró solo en la demo.</p>
    <code>whatsapp_${position} · ${counts[position]}</code>
    <button class="button ink" data-metrics>Ver métricas de la demo</button>`)
}
function metrics() {
  const total=Object.values(counts).reduce((sum,n)=>sum+n,0)
  show(`<div class="kicker">Medición local</div><h2 id="title">Clics en WhatsApp</h2>
    <p><strong id="total">${total}</strong> en esta sesión</p>
    ${Object.entries(counts).map(([key,count])=>`
      <div class="metric"><span>${labels[key]}</span><progress max="${total||1}" value="${count}"></progress><b>${count}</b></div>`).join('')}
    <p>Se cuenta cada clic, no personas ni conversaciones. No hay conexión con Google Ads.</p>
    <div class="estimate"><b>Simulador de campaña</b>
      <label>Inversión de ejemplo en CLP<input id="budget" type="number" min="0" value="100000"></label>
      <label>Clics en WhatsApp atribuidos de ejemplo<input id="leads" type="number" min="1" value="20"></label>
      <output aria-live="polite"></output>
    </div><button class="text-link" data-reset>Reiniciar contador local</button>`)
  const budget=content.querySelector('#budget')
  const leads=content.querySelector('#leads')
  function calculate() {
    const valid=budget.valueAsNumber>=0 && leads.valueAsNumber>0 && leads.validity.valid
    content.querySelector('output').textContent=valid?
      `Costo por clic en WhatsApp: $${Math.round(budget.valueAsNumber/leads.valueAsNumber).toLocaleString('es-CL')} CLP`:
      'Ingresa una inversión y al menos un clic.'
  }
  budget.oninput=leads.oninput=calculate
  calculate()
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button')
  if(!button)return
  if(button.dataset.contact)simulate(button.dataset.contact)
  if(button.hasAttribute('data-metrics'))metrics()
  if(button.hasAttribute('data-reset')){
    for(const key in counts)counts[key]=0
    metrics()
  }
  if(button.hasAttribute('data-privacy'))show(`
    <div class="kicker">Proyecto de portafolio</div>
    <h2 id="title">Privacidad y aviso legal</h2>
    <p>Altura Legal es una marca ficticia. El contenido no constituye asesoría ni crea una relación profesional. Las imágenes son ilustrativas.</p>
    <p>No se solicitan datos personales, no se envían mensajes y no se instalan etiquetas publicitarias. El contador funciona en memoria y se borra al recargar.</p>
    <p>La página incluye sus imágenes y fuentes localmente. Si se publica en la web, el proveedor de alojamiento puede registrar solicitudes de acceso.</p>`)
  if(button.hasAttribute('data-close'))dialog.close()
})
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()})

if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      entry.target.classList.add('reveal')
      observer.unobserve(entry.target)
    }
  })
  document.querySelectorAll('.section').forEach(section=>observer.observe(section))
}
