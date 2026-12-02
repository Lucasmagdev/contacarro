# ContaCarro

Aplicativo mobile-first para motoristas entenderem quanto o carro custa por mês e por quilômetro.

## Rodar localmente

Requisitos: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

O servidor local abre em `http://localhost:8080`.

- `/` — apresentação inicial do produto
- `/app` — primeiro painel mobile do carro selecionado

## Verificações

```bash
npm run typecheck
npm run build
```

## Arquitetura atual

- React + TypeScript com TanStack Start
- Tailwind CSS
- telas desacopladas dos dados por `src/data/store.ts`
- dados fictícios em memória nesta primeira fase
- marca oficial importada de `brand/`, sem redesenhar os SVGs no código

O backend com Supabase, autenticação e cobrança não faz parte deste primeiro marco.

