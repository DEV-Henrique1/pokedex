const labels=['PS (vida)','Ataque','Defesa','Ataque esp.','Defesa esp.','Velocidade'];
const dialog=document.getElementById('detail');
let selection = 0;

function showStats(panel, data) {
  panel.innerHTML = '<h3>Atributos base</h3>' + data.stats.map((value, index) =>
    '<div class="stat"><span>' + labels[index] + '</span><meter min="0" max="255" value="' +
    value + '"></meter><strong>' + value + '</strong></div>'
  ).join('') + '<h3>Habilidades</h3><p></p>';
  panel.querySelector('p').textContent = data.abilities.join(' · ');
}

async function openDetail(entry, onLoaded) {
  const current = ++selection;
  const sheet = $('sheet');
  sheet.innerHTML = '<div class="sheetHead"><span class="serial"></span><img><h2></h2><div class="elements"></div></div>' +
    '<div class="sheetBody"><h3>Fraquezas por tipo</h3><div class="weakness"></div>' +
    '<div class="attributes"></div><p class="status" role="status">Consultando ficha…</p></div>';
  const head = sheet.querySelector('.sheetHead');
  const status = sheet.querySelector('.status');
  const panel = sheet.querySelector('.attributes');
  function displayTypes(keys, relations) {
    head.style.setProperty('--bg', types[keys[0]][1]);
    head.querySelector('.elements').innerHTML = keys.map(k => badge(k)).join('');
    sheet.querySelector('.weakness').innerHTML = weaknesses(keys, relations)
      .map(([k, multiplier]) => badge(k, ' ×' + multiplier)).join('');
  }
  head.querySelector('.serial').textContent = number(entry.id);
  head.querySelector('h2').textContent = entry.name;
  const image = head.querySelector('img');
  image.alt = entry.name;
  loadArt(image, entry.id, entry.image);
  displayTypes(entry.types, defense);
  if (offlineDetails.has(entry.id)) showStats(panel, offlineDetails.get(entry.id));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;

  try {
    const data = await pokeApi.pokemon(entry.id);
    if (selection !== current || !dialog.open) return;
    showStats(panel, data);
    if (data.image) loadArt(image, entry.id, data.image);
    displayTypes(data.types, defense);
    onLoaded(data);
    const rows = await Promise.all(data.types.map(async key => [key, await pokeApi.relations(key)]));
    if (selection !== current || !dialog.open) return;
    displayTypes(data.types, Object.fromEntries(rows));
    status.textContent = '';
  } catch {
    if (selection !== current || !dialog.open) return;
    status.textContent = 'Consulta indisponível. Exibindo os dados disponíveis.';
    const retry = document.createElement('button');
    retry.className = 'retry';
    retry.textContent = 'Tentar novamente';
    retry.onclick = () => openDetail(entry, onLoaded);
    status.append(retry);
  }
}

dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
};
