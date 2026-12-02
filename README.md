# ContaCarro

Aplicativo mobile-first para motoristas entenderem quanto o carro custa por mês e por quilômetro.

## Rodar localmente

Requisitos: Node.js 24 ou superior.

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
npm run preview
```

O preview da versão instalável abre em `http://localhost:4173`.

## PWA e Android

O mesmo frontend gera o SaaS web, a PWA e o bundle do aplicativo Android.

```bash
# recompila o frontend e sincroniza o projeto Android
npm run android:sync

# abre o projeto nativo (requer Android Studio e JDK)
npm run android:open
```

O projeto Android fica em `android/`. A arquitetura e os limites de cada plataforma estão em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

## Arquitetura atual

- React + TypeScript com TanStack Start em modo SPA
- Tailwind CSS
- PWA com manifest e cache offline gerado por Workbox
- Capacitor para Android e, futuramente, iOS
- telas desacopladas dos dados por `src/data/store.ts`
- persistência local com dados de exemplo nesta fase
- marca oficial importada de `brand/`, sem redesenhar os SVGs no código

O backend com Supabase, autenticação e cobrança não faz parte deste primeiro marco.

