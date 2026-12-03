const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function service(fetch) {
  const storage = new Map();
  const context = vm.createContext({
    fetch, URL, AbortSignal,
    localStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)}
  });
  for (const file of ['domain/types.js', 'services/pokeapi.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../dist', file), 'utf8'), context);
  }
  return vm.runInContext('({pokeApi, weaknesses})', context);
}

test('usa o slot e o nome do atributo, identifica habilidade oculta e compartilha a requisição', async () => {
  let calls = 0;
  const {pokeApi} = service(async url => {
    calls++;
    assert.equal(url, 'https://pokeapi.co/api/v2/pokemon/6/');
    return {ok: true, json: async () => ({
      id: 6, types: [{slot:2,type:{name:'flying'}},{slot:1,type:{name:'fire'}}],
      abilities: [{ability:{name:'solar-power'},is_hidden:true}], sprites: {front_default:'sprite.png'},
      stats: ['speed','special-defense','special-attack','defense','attack','hp']
        .map((name,i) => ({stat:{name},base_stat:i+1}))
    })};
  });
  const [first,second] = await Promise.all([pokeApi.pokemon(6),pokeApi.pokemon(6)]);
  assert.equal(first,second);
  assert.equal(await pokeApi.pokemon(6),first);
  assert.equal(calls,1);
  assert.deepEqual(Array.from(first.stats),[6,5,4,3,2,1]);
  assert.deepEqual(Array.from(first.types),['f','l']);
  assert.equal(first.abilities[0],'Solar Power (oculta)');
});

test('combina fraquezas, resistências e imunidades retornadas pelo serviço', async () => {
  const {pokeApi, weaknesses} = service(async url => {
    const fire = url.endsWith('/fire/');
    const names = values => values.map(name => ({name}));
    return {ok:true,json:async()=>({damage_relations:{
      double_damage_from:names(fire ? ['ground','rock'] : ['rock','ice']),
      half_damage_from:names(fire ? ['ice'] : []),
      no_damage_from:names(fire ? [] : ['ground'])
    }})};
  });
  const result = weaknesses(['f','l'],{f:await pokeApi.relations('f'),l:await pokeApi.relations('l')});
  assert.equal(JSON.stringify(result),JSON.stringify([['r',4]]));
});

test('permite nova tentativa após falha do catálogo e ordena as 151 entradas', async () => {
  let calls = 0;
  const {pokeApi} = service(async () => {
    if (++calls === 1) return {ok:false,status:503};
    return {ok:true,json:async()=>({pokemon_entries:Array.from({length:151},(_,i)=>({
      entry_number:151-i,pokemon_species:{name:i===150?'bulbasaur':'teste',url:'https://pokeapi.co/api/v2/pokemon-species/'+(151-i)+'/'}
    }))})};
  });
  await assert.rejects(pokeApi.catalog());
  const rows = await pokeApi.catalog();
  assert.equal(rows.length,151);
  assert.equal(rows[0].name,'Bulbasaur');
  assert.equal(rows[0].id,1);
});
