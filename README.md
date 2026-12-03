# Pokédex de Kanto

Uma Pokédex web responsiva para explorar os 151 Pokémon da região de Kanto. A aplicação apresenta imagens, tipos, atributos base, habilidades e fraquezas calculadas a partir das relações de dano.

## Como executar

Abra `dist/index.html` no navegador. O projeto também pode ser aberto diretamente no VS Code pela pasta `pokedex`.

Com internet disponível, a aplicação consulta a PokéAPI para atualizar o catálogo e preencher as fichas. Quando a rede falha, o catálogo local continua permitindo busca e filtragem.

## Recursos

- Busca por nome ou número da Pokédex.
- Filtro por tipo.
- Paginação do catálogo.
- Ficha detalhada com imagem, tipos, atributos e habilidades.
- Fraquezas calculadas para Pokémon com um ou dois tipos.
- Habilidades ocultas identificadas.
- Modo claro e modo escuro com preferência salva no navegador.
- Cache local das respostas da API por sete dias.
- Catálogo de reserva para uso offline.

## Visual da aplicação

O cabeçalho usa a logo da Pokédex. O catálogo possui busca, filtro por tipo e cartões coloridos. O botão de tema alterna entre os modos claro e escuro, preservando a leitura dos nomes e números.

### Catálogo no modo claro

![Catálogo real da Pokédex no modo claro](docs/screenshots/catalogo-claro.png)

### Catálogo no modo escuro

![Catálogo real da Pokédex no modo escuro](docs/screenshots/catalogo-escuro.png)

### Ficha detalhada de um Pokémon

![Ficha detalhada real do Charizard](docs/screenshots/ficha-charizard.png)

### Visão completa do catálogo no modo escuro

![Catálogo completo no modo escuro](docs/screenshots/catalogo-escuro-completo.png)

### Detalhe visual do destaque da página

![Destaque do Pikachu](docs/screenshots/detalhe-hero-pikachu.png)

### README com os prints publicados

![README com prints reais da aplicação](docs/screenshots/readme-com-prints.png)

Os prints reais ficam dentro de `docs/screenshots/`, para aparecerem no VS Code e também quando o projeto for publicado em um repositório Git. Os SVGs antigos foram mantidos apenas como referência histórica e não são mais usados nesta documentação.

## Arquitetura

| Arquivo ou pasta | Responsabilidade |
| --- | --- |
| `dist/index.html` e `dist/style.css` | Estrutura e aparência da aplicação. |
| `dist/app.js` | Inicialização, busca, filtro, paginação e alternância de tema. |
| `dist/services/pokeapi.js` | Requisições HTTP, normalização, cache e tratamento de falhas. |
| `dist/domain/types.js` | Tipos, relações defensivas e cálculo de multiplicadores. |
| `dist/data/kanto.js` | Catálogo de reserva para a primeira renderização e uso offline. |
| `dist/ui/` | Elementos compartilhados e ficha detalhada. |
| `tests/pokeapi.test.cjs` | Testes do serviço da API e das regras de fraqueza. |
| `docs/screenshots/` | Imagens usadas nesta documentação. |

## Integração com a PokéAPI

| Endpoint | Uso |
| --- | --- |
| `pokedex/kanto/` | Lista regional, ordem e identificadores das espécies. |
| `pokemon/{id}/` | Tipos, imagem, habilidades e atributos base. |
| `type/{nome}/` | Relações de dano recebido em dobro, pela metade ou nulo. |

O serviço compartilha requisições simultâneas para o mesmo Pokémon, aplica tempo limite e reutiliza respostas recentes. A interface mostra o catálogo local primeiro e atualiza os dados quando a API está disponível.

## Verificação

Na raiz do projeto, execute:

```bash
node --test tests/pokeapi.test.cjs
```

Para conferir a integração manualmente, busque `Charizard` ou `#006` e abra a ficha. A ficha deve exibir os tipos Fogo e Voador, seis atributos e a fraqueza Pedra ×4.

## Fonte

[Documentação oficial da PokéAPI](https://pokeapi.co/docs/v2)
