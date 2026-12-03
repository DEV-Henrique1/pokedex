# Pokédex de Kanto

A Pokédex apresenta os 151 Pokémon de Kanto. Abra `dist/index.html` no navegador para executar o projeto. HTML, CSS e JavaScript são entregues diretamente, inclusive quando a página é aberta como arquivo local.

## Planejamento e arquitetura

| Etapa | Implementação | Critério de aceite |
| --- | --- | --- |
| 1. Separar responsabilidades | Isolar catálogo, acesso à API, regras de combate e apresentação | As chamadas HTTP ficam em um serviço. O domínio calcula fraquezas sem acessar a rede ou a página. |
| 2. Integrar o catálogo | Mostrar a lista local imediatamente e reconciliar nomes, números e ordem com a PokéAPI | A busca e o filtro funcionam enquanto o catálogo carrega. |
| 3. Preencher a ficha | Consultar cada Pokémon ao abrir sua ficha. Consultar as relações defensivas de seus tipos | A ficha apresenta imagem, tipos, seis atributos, habilidades ocultas identificadas e multiplicadores de fraqueza. |
| 4. Tratar lentidão e falhas | Compartilhar requisições simultâneas, guardar resultados por sete dias e permitir nova tentativa | Falhas preservam os dados disponíveis. Abrir outra ficha durante uma consulta mantém os dados do Pokémon selecionado. |

### Organização do código

| Arquivo em `dist/` | Responsabilidade |
| --- | --- |
| `index.html` e `style.css` | Estrutura e aparência da página |
| `app.js` | Inicialização, catálogo, busca, filtro e paginação |
| `services/pokeapi.js` | Consultas HTTP, normalização dos dados, tempo limite e cache |
| `domain/types.js` | Dicionário de tipos e cálculo dos multiplicadores de dano |
| `data/kanto.js` | Catálogo de reserva, tipos para filtrar os cartões e fichas básicas dos nove iniciais e suas evoluções |
| `ui/common.js` e `ui/detail.js` | Imagens, etiquetas e apresentação da ficha |

### Contrato com a PokéAPI

| Recurso em `https://pokeapi.co/api/v2/` | Uso |
| --- | --- |
| `pokedex/kanto/` | Lista regional, ordem e identificadores das espécies |
| `pokemon/{id}/` | Tipos ordenados por slot, ilustração, habilidades e atributos identificados pelo nome |
| `type/{nome}/` | Relações de dano recebido em dobro, pela metade ou nulo |

O catálogo usa um índice local de tipos para permitir filtragem imediata sem baixar 151 fichas na abertura. A ficha usa os tipos retornados pela API. O cálculo multiplica as relações dos tipos defensores e exibe os resultados maiores que 1. As fraquezas correspondem aos tipos atuais da espécie e desconsideram habilidades, itens e efeitos de batalha.

As respostas normalizadas ficam em memória e, quando disponível, no armazenamento local do navegador. Após sete dias o serviço tenta renová-las. Em falhas de rede, ele reutiliza a última resposta disponível. Na primeira visita offline, a busca, a filtragem e as fraquezas usam o catálogo de reserva. As ilustrações dependem da rede ou do cache do navegador.

## Verificação

Na raiz do projeto, execute `node --test tests/pokeapi.test.cjs` para verificar o serviço com respostas simuladas e as regras de dano. O Node.js é usado apenas nessa verificação.

Para conferir a integração no navegador, busque **Charizard** ou **#006** e abra a ficha. Verifique os tipos Fogo e Voador, seis atributos e a fraqueza Pedra ×4. Na aba Rede das ferramentas do navegador, procure as consultas a `pokedex/kanto/`, `pokemon/6/`, `type/fire/` e `type/flying/` na primeira visita.

[Documentação oficial da PokéAPI](https://pokeapi.co/docs/v2)
