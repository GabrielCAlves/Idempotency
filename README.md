# Idempotency

Este repositório contém uma demonstração de idempotência aplicada a pagamentos. O app usa Vue 3 e Vite para mostrar como uma mesma chave evita criar uma segunda transação quando a primeira resposta se perde.

## Executar localmente

Requer Node.js 20.19.0 ou superior na série 20, ou versão 22.12.0 ou superior, além do npm. No terminal, execute:

```sh
cd Idempotency
npm install
npm run dev
```

Para gerar a versão de produção, execute `npm run build` dentro da pasta `Idempotency`.

## O que a demonstração mostra

- Uma chave de idempotência é gerada para cada nova operação
- As tentativas após uma falha reutilizam a chave da operação
- Uma falha simulada ocorre depois que a API armazena a resposta; a repetição recebe essa resposta em vez de criar outra transação
- A ação **Novo pagamento** encerra a operação atual e permite iniciar outra com uma nova chave

## Limites

A API e o pagamento são simulados no navegador. A resposta fica em memória e desaparece ao recarregar a página. O projeto não usa backend, banco de dados nem processador de pagamentos; não informe dados reais de cartão.

Consulte o [README do app](./Idempotency/README.md) para instruções detalhadas do fluxo e dos comandos disponíveis.
