const types={
g:['Planta','#dcebd9','#abcfa1'],p:['Veneno','#ebdff0','#d2b6dc'],f:['Fogo','#fae0d2','#f3b68e'],l:['Voador','#e1e8f2','#bfcee5'],w:['Água','#dcebf4','#a9d3ea'],b:['Inseto','#e6ecd5','#c3d099'],n:['Normal','#ece7df','#d9cfc1'],e:['Elétrico','#f8edc2','#efd06b'],t:['Terra','#f1dfcd','#ddb78f'],a:['Fada','#f8e3eb','#eabed2'],c:['Lutador','#f1ddd7','#dfa99e'],y:['Psíquico','#f4dfe9','#e9adc6'],r:['Pedra','#e9e4d5','#d0c5a3'],s:['Aço','#e0e6e6','#b8cacc'],i:['Gelo','#dcf0ed','#a7dcd5'],h:['Fantasma','#e5e1ef','#c4b8db'],d:['Dragão','#dfe4f4','#b6c1e4'],k:['Sombrio','#e3dede','#c7baba']};
// For each defending type: weaknesses, resistances and immunities.
const defense={n:['c','','h'],f:['wtr','fgibsa',''],w:['eg','fwis',''],e:['t','els',''],g:['fip lb'.replace(/ /g,''),'wegt',''],i:['fcrs','i',''],c:['lya','brk',''],p:['ty','gc pba'.replace(/ /g,''),''],t:['wgi','pr','e'],l:['eir','gcb','t'],y:['bhk','cy',''],b:['flr','gct',''],r:['wgc ts'.replace(/ /g,''),'nfpl',''],h:['hk','pb','nc'],d:['ida','fweg',''],k:['cba','hk','y'],s:['fct','ngil ybrdsa'.replace(/ /g,''),'p'],a:['ps','cbk','d']};

const typeKeys = Object.fromEntries(
  'grass poison fire flying water bug normal electric ground fairy fighting psychic rock steel ice ghost dragon dark'.split(' ')
    .map((name, index) => [name, 'gpflwbnetacyrsihdk'[index]])
);

function weaknesses(defenders, relations = defense) {
  return Object.keys(types).map(key => {
    let multiplier = 1;
    for (const type of defenders) {
      const [weak, resistant, immune] = relations[type];
      if (immune.includes(key)) multiplier = 0;
      else if (weak.includes(key)) multiplier *= 2;
      else if (resistant.includes(key)) multiplier *= 0.5;
    }
    return [key, multiplier];
  }).filter(([, multiplier]) => multiplier > 1);
}
