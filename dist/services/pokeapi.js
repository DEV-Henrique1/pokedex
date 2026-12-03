const pokeApi = (() => {
  const base = 'https://pokeapi.co/api/v2/';
  const memory = new Map();
  const pending = new Map();
  const prefix = 'pokedex:kanto:v1:';
  const lifetime = 7 * 24 * 60 * 60 * 1000;

  function read(key) {
    if (memory.has(key)) return memory.get(key);
    try { return JSON.parse(localStorage.getItem(prefix + key)); }
    catch { return null; }
  }

  async function request(key, normalize) {
    const cached = read(key);
    if (cached?.data && Date.now() - cached.saved < lifetime) return cached.data;
    if (pending.has(key)) return pending.get(key);

    const task = (async () => {
      const response = await fetch(base + key + '/', {signal: AbortSignal.timeout(9000)});
      if (!response.ok) throw new Error('PokéAPI HTTP ' + response.status);
      const data = normalize(await response.json());
      const entry = {saved: Date.now(), data};
      memory.set(key, entry);
      try { localStorage.setItem(prefix + key, JSON.stringify(entry)); } catch {}
      return data;
    })();
    pending.set(key, task);
    try { return await task; }
    catch (error) { if (cached?.data) return cached.data; throw error; }
    finally { pending.delete(key); }
  }

  const statOrder = ['hp','attack','defense','special-attack','special-defense','speed'];
  const displayName = slug => slug.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
  const exceptions = {'nidoran-f':'Nidoran♀','nidoran-m':'Nidoran♂','mr-mime':'Mr. Mime',farfetchd:'Farfetch’d'};

  function catalog() {
    return request('pokedex/kanto', raw => {
      const rows = raw.pokemon_entries.map(({entry_number, pokemon_species}) => ({
        id: Number(new URL(pokemon_species.url).pathname.split('/').filter(Boolean).pop()),
        name: exceptions[pokemon_species.name] || displayName(pokemon_species.name),
        number: entry_number
      })).sort((a,b) => a.number - b.number);
      if (rows.length !== 151 || rows.some(row => !Number.isInteger(row.id))) throw new Error('Catálogo incompleto');
      return rows;
    });
  }

  function pokemon(id) {
    return request('pokemon/' + id, raw => {
      const stats = statOrder.map(key => raw.stats.find(row => row.stat.name === key)?.base_stat);
      const keys = raw.types.slice().sort((a,b) => a.slot - b.slot).map(row => typeKeys[row.type.name]);
      if (raw.id !== id || stats.some(v => !Number.isFinite(v)) || !keys.length || keys.some(k => !k)) throw new Error('Ficha inválida');
      return {
        stats, types: keys,
        image: raw.sprites.other?.['official-artwork']?.front_default || raw.sprites.front_default,
        abilities: raw.abilities.map(row => displayName(row.ability.name) + (row.is_hidden ? ' (oculta)' : ''))
      };
    });
  }

  function relations(key) {
    const slug = Object.keys(typeKeys).find(name => typeKeys[name] === key);
    return request('type/' + slug, raw =>
      ['double_damage_from','half_damage_from','no_damage_from'].map(field =>
        raw.damage_relations[field].map(row => typeKeys[row.name]).filter(Boolean)
      )
    );
  }

  return {catalog, pokemon, relations};
})();
