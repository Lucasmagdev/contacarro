# Arquitetura do ContaCarro

## Objetivo

Manter uma única aplicação React mobile-first para quatro distribuições:

1. SaaS acessível pelo navegador;
2. PWA instalável;
3. aplicativo Android publicado pela Play Store;
4. aplicativo iOS em uma fase posterior.

As regras de negócio, componentes, rotas e acesso aos dados são compartilhados. Android e iOS são contêineres nativos do mesmo bundle web, não produtos separados.

## Frontend compartilhado

- React, TypeScript, TanStack Start e Tailwind CSS.
- TanStack Start em modo SPA, com páginas estáticas geradas no build.
- `src/data/store.ts` é a fronteira atual entre telas e persistência.
- PWA com manifest próprio e service worker gerado por Workbox depois do prerender do TanStack.
- Capacitor usa `.output/public` como bundle web.

```text
src (UI + domínio + dados)
├── Netlify / navegador
├── PWA
├── android/ via Capacitor
└── ios/ via Capacitor, futuramente
```

## Capacidades nativas

Recursos que dependam do aparelho devem entrar atrás de módulos em `src/platform`, somente quando forem implementados:

- câmera e leitura de NFC-e;
- arquivos e compartilhamento;
- notificações;
- localização;
- cobrança da loja.

Cada módulo deve oferecer a mesma operação para web e nativo, usando APIs do navegador quando existirem e plugins do Capacitor no aplicativo.

## Dados e backend futuro

- Supabase será a fonte compartilhada por web, PWA, Android e iOS.
- O estado local atual continua funcionando até a migração para Supabase.
- Nenhuma tela deve acessar Supabase diretamente; a troca acontece na camada de dados.
- Dados locais existentes não são removidos por esta migração.

## Cobrança

A interface deve depender de um provedor de cobrança, não diretamente do Mercado Pago:

- web: Mercado Pago;
- Android: Google Play Billing;
- iOS: Apple In-App Purchase/StoreKit.

O backend converte as compras em um único direito de acesso ligado à conta do usuário.

## Android

- Identificador provisório: `br.com.contacarro.app`.
- Confirmar o identificador antes da primeira publicação; depois disso ele deve ser considerado permanente.
- Comandos:

```bash
npm run android:add
npm run android:sync
npm run android:open
```

`android:sync` sempre recompila o frontend antes de copiar os arquivos ao projeto nativo.

### Regra de desenvolvimento paralelo

Uma funcionalidade só está pronta quando preserva as três distribuições atuais: navegador, PWA e Android/Capacitor. Para cada novo fluxo relevante:

1. implementar na base compartilhada em `src/`;
2. validar TypeScript e build web/PWA;
3. evitar APIs exclusivas do navegador sem alternativa em `src/platform`;
4. executar `npm run android:sync`;
5. quando Android Studio estiver disponível, validar também no emulador ou aparelho.

O projeto `android/` é parte ativa do produto e deve evoluir em paralelo; não é uma exportação descartável feita somente antes da publicação.

## Rollback desta etapa

O app web anterior pode ser restaurado removendo a configuração `spa` de `vite.config.ts`, o pós-build do Workbox, as dependências de PWA/Capacitor e `capacitor.config.ts`. O formato de dados e as rotas não foram alterados.

## Fora do primeiro marco mobile

- GPS em segundo plano;
- projeto iOS;
- cobrança nas lojas;
- push notification;
- publicação e assinatura de APK/AAB.
