const clean=s=>s.toLowerCase().replace(/[^a-z0-9♀♂]/g,'');
const themeToggle=$('themeToggle');
const savedTheme=localStorage.getItem('pokedex:theme');
const initialTheme=savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function applyTheme(theme){
 document.documentElement.dataset.theme=theme;
 themeToggle.setAttribute('aria-pressed',String(theme==='dark'));
 themeToggle.setAttribute('aria-label',theme==='dark'?'Desativar modo escuro':'Ativar modo escuro');
 themeToggle.querySelector('.theme-icon').textContent=theme==='dark'?'☀':'☾';
 themeToggle.querySelector('.theme-label').textContent=theme==='dark'?'Modo claro':'Modo escuro';
}
applyTheme(initialTheme);
themeToggle.onclick=()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';localStorage.setItem('pokedex:theme',next);applyTheme(next)};
loadArt(document.querySelector('.art img'),25);
let species = offlineCatalog.map(entry => ({...entry}));
const select=$('type');
Object.keys(types).filter(k=>species.some(p=>p.types.includes(k))).sort((a,b)=>types[a][0].localeCompare(types[b][0],'pt')).forEach(k=>select.add(new Option(types[k][0],k)));
let limit=12;
function render(){
 const q=clean($('query').value);
 const entries=species.filter(p=>(!select.value||p.types.includes(select.value))&&(!q||clean(p.name).includes(q)||(/^\d+$/.test(q)&&p.id===Number(q))));
 $('count').textContent=entries.length+' '+(entries.length===1?'espécie':'espécies');
 $('cards').replaceChildren(...entries.slice(0,limit).map(p=>{
 const btn=document.createElement('button');btn.className='card';btn.style.setProperty('--bg',types[p.types[0]][1]);btn.setAttribute('aria-label','Abrir ficha de '+p.name);
 btn.innerHTML='<span class="serial">'+number(p.id)+'</span><span aria-hidden="true" class="open">⊕</span><img alt="" loading="lazy"><h3></h3>'+p.types.map(k=>badge(k)).join('');
 btn.querySelector('h3').textContent=p.name;
 loadArt(btn.querySelector('img'),p.id,p.image);btn.onclick=()=>openDetail(p, data => {
   const item = species.find(entry => entry.id === p.id);
   if (item) Object.assign(item, {types: data.types, image: data.image});
 });return btn}));
 $('more').hidden=limit>=entries.length;$('empty').hidden=entries.length!==0;
}
$('query').oninput=select.onchange=()=>{limit=12;render()};$('more').onclick=()=>{limit+=12;render()};render();

async function refreshCatalog() {
  const status = $('connection');
  status.textContent = 'Consultando o catálogo de Kanto…';
  try {
    const rows = await pokeApi.catalog();
    const byId = new Map(species.map(entry => [entry.id, entry]));
    species = rows.map(row => {
      const local = byId.get(row.id);
      if (!local) throw new Error('Espécie fora da região de Kanto');
      return {...local, ...row};
    });
    render();
    status.replaceChildren();
  } catch {
    status.textContent = 'Catálogo local em uso. ';
    const retry = document.createElement('button');
    retry.textContent = 'Atualizar catálogo';
    retry.onclick = refreshCatalog;
    status.append(retry);
  }
}
refreshCatalog();
