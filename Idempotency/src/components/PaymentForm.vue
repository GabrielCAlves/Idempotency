<script setup>
import { ref, watch } from 'vue'
import { useIdempotentRequest } from '../composables/useIdempotentRequest'
import { processPayment, simulateNextFailure } from '../services/api'

const amount = ref(100)
const cardToken = ref('tok_test_123')
const simulateFailure = ref(false)
const history = ref([])
const showHistory = ref(true)
let operationToken = ''

const { loading, error, result, execute: pay, reset } =
  useIdempotentRequest(processPayment)

watch(result, (payment) => {
  if (!payment) return

  history.value.unshift({
    ...payment,
    cardToken: operationToken,
  })
})

async function handlePay() {
  if (simulateFailure.value) {
    simulateNextFailure()
    simulateFailure.value = false
  }

  if (!error.value) operationToken = cardToken.value

  try {
    await pay({ amount: amount.value, cardToken: cardToken.value })
  } catch (requestError) {
    if (error.value !== requestError) throw requestError
  }
}

function startNewPayment() {
  reset()
  operationToken = ''
}

function formatAmount(value) {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function formatDate(value) {
  return new Date(value).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}
</script>

<template>
  <main class="payment-page">
    <header class="topbar">
      <a class="brand" href="#" aria-label="Idempotency, início">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path d="M7.5 7.5h9v9h-9z" />
            <path d="M4.5 10.5v9h9M10.5 4.5h9v9" />
          </svg>
        </span>
        <span>Idempotency</span>
      </a>
      <span class="environment">
        <span class="environment-dot" aria-hidden="true"></span>
        Ambiente de demonstração
      </span>
    </header>

    <section class="intro" aria-labelledby="page-title">
      <h1 id="page-title">Pagamentos</h1>
      <p>Envie uma transação e acompanhe os pagamentos concluídos.</p>
    </section>

    <div class="workspace">
      <section class="panel payment-panel" aria-labelledby="payment-title">
        <div class="panel-heading">
          <div>
            <h2 id="payment-title">Novo pagamento</h2>
            <p>Informe o valor e o token do cartão.</p>
          </div>
          <span class="secure-mark" aria-label="Processamento idempotente">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M10 2.5 16 5v4.6c0 3.8-2.6 6.4-6 7.9-3.4-1.5-6-4.1-6-7.9V5l6-2.5Z" />
              <path d="m7.4 9.8 1.7 1.7 3.6-3.7" />
            </svg>
          </span>
        </div>

        <div class="form-fields">
          <label class="field">
            <span>Valor do pagamento</span>
            <span class="input-shell amount-shell">
              <span class="currency-prefix">R$</span>
              <input
                v-model.number="amount"
                type="number"
                min="0.01"
                step="0.01"
                inputmode="decimal"
                :disabled="loading || !!error || !!result"
                aria-label="Valor do pagamento em reais"
              />
            </span>
          </label>

          <label class="field">
            <span>Token do cartão</span>
            <span class="input-shell">
              <input
                v-model="cardToken"
                type="text"
                autocomplete="off"
                spellcheck="false"
                :disabled="loading || !!error || !!result"
                placeholder="Ex.: tok_test_123"
              />
            </span>
            <span class="field-hint">Use um token de teste para esta demonstração.</span>
          </label>
        </div>

        <label class="retry-option">
          <input
            v-model="simulateFailure"
            type="checkbox"
            :disabled="loading || !!error || !!result"
          />
          <span class="checkmark" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <path d="m3.5 8.2 3 3 6-6.4" />
            </svg>
          </span>
          <span>Simular falha de rede na próxima tentativa</span>
        </label>

        <div class="actions">
          <button
            class="button button-primary"
            type="button"
            :disabled="loading || !!result"
            @click="handlePay"
          >
            <svg v-if="loading" class="loading-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="10" cy="10" r="7" />
            </svg>
            <svg v-else viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M3 7h14M5.5 12h3M3.5 4.5h13A1.5 1.5 0 0 1 18 6v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 2 14V6a1.5 1.5 0 0 1 1.5-1.5Z" />
            </svg>
            {{ loading ? 'Processando pagamento…' : error ? 'Tentar novamente' : 'Pagar agora' }}
          </button>
          <button
            class="button button-secondary"
            type="button"
            :disabled="loading || (!result && !error)"
            @click="startNewPayment"
          >
            Novo pagamento
          </button>
        </div>

        <div v-if="error" class="feedback feedback-error" role="alert">
          <span class="feedback-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="M10 6.2v4.1m0 3.5h.01M8.2 3.6 2.7 13a1.5 1.5 0 0 0 1.3 2.2h12a1.5 1.5 0 0 0 1.3-2.2l-5.5-9.4a1.5 1.5 0 0 0-2.6 0Z" />
            </svg>
          </span>
          <div>
            <strong>Não foi possível receber a resposta</strong>
            <p>{{ error.message }}. Tente novamente para reenviar a mesma operação.</p>
          </div>
        </div>

        <div v-if="result" class="feedback feedback-success" role="status" aria-live="polite">
          <span class="feedback-icon" aria-hidden="true">
            <svg viewBox="0 0 20 20" fill="none">
              <path d="m5 10.2 3.2 3.2L15.5 6" />
              <circle cx="10" cy="10" r="8" />
            </svg>
          </span>
          <div class="success-copy">
            <strong>Pagamento aprovado</strong>
            <p>{{ formatAmount(result.amount) }} · {{ formatDate(result.processedAt) }}</p>
            <span class="transaction-id">ID {{ result.transactionId }}</span>
          </div>
        </div>

        <p class="idempotency-note">
          Uma nova tentativa após uma falha reutiliza a mesma chave de idempotência.
        </p>
      </section>

      <section class="panel history-panel" aria-labelledby="history-title">
        <div class="panel-heading history-heading">
          <div>
            <h2 id="history-title">Histórico de pagamentos</h2>
            <p>Transações concluídas nesta sessão.</p>
          </div>
          <div class="history-controls">
            <span class="history-count" aria-label="Quantidade de pagamentos">
              {{ history.length }}
            </span>
            <button
              class="history-toggle"
              type="button"
              :aria-expanded="showHistory"
              aria-controls="payment-history-content"
              :aria-label="showHistory ? 'Ocultar histórico de pagamentos' : 'Mostrar histórico de pagamentos'"
              @click="showHistory = !showHistory"
            >
              <span>{{ showHistory ? 'Ocultar' : 'Mostrar' }}</span>
              <svg
                class="toggle-icon"
                :class="{ 'is-open': showHistory }"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path d="m4 6 4 4 4-4" />
              </svg>
            </button>
          </div>
        </div>

        <div id="payment-history-content" v-show="showHistory" class="history-content">
          <div v-if="history.length === 0" class="empty-state">
            <span class="empty-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 5.5h16v13H4zM4 9h16M8 13h3M8 16h6" />
                <path d="M8 3.5v4M16 3.5v4" />
              </svg>
            </span>
            <strong>Nenhum pagamento concluído</strong>
            <p>Quando um pagamento for aprovado, ele aparecerá aqui com o token correspondente.</p>
          </div>

          <ol v-else class="history-list" aria-live="polite">
            <li v-for="payment in history" :key="payment.transactionId" class="history-entry">
              <div class="entry-topline">
                <span class="status-badge">
                  <span aria-hidden="true"></span>
                  Aprovado
                </span>
                <time :datetime="payment.processedAt">{{ formatDate(payment.processedAt) }}</time>
              </div>
              <div class="entry-main">
                <div class="entry-amount">{{ formatAmount(payment.amount) }}</div>
                <span class="entry-transaction">{{ payment.transactionId }}</span>
              </div>
              <div class="entry-token">
                <span>Token do cartão</span>
                <code>{{ payment.cardToken }}</code>
              </div>
            </li>
          </ol>
        </div>
      </section>
    </div>

    <footer class="page-footer">
      <span>Idempotency</span>
      <span>Histórico disponível enquanto esta página estiver aberta.</span>
    </footer>
  </main>
</template>

<style scoped>
.payment-page {
  width: min(1120px, 100%);
  min-height: 100svh;
  margin: 0 auto;
  padding: 0 40px;
  color: #172033;
}

.topbar {
  min-height: 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #e6e9f0;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #172033;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-decoration: none;
}

.brand-mark,
.secure-mark,
.empty-icon,
.feedback-icon {
  display: inline-grid;
  flex: 0 0 auto;
  place-items: center;
}

.brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: #e9edff;
  color: #4658c8;
}

.brand-mark svg {
  width: 20px;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.environment {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #626d80;
  font-size: 12px;
  font-weight: 600;
}

.environment-dot,
.status-badge > span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #7a8495;
}

.intro {
  padding: 42px 0 26px;
}

.intro h1 {
  margin: 0;
  color: #172033;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.045em;
  line-height: 1.2;
}

.intro p,
.panel-heading p {
  margin: 8px 0 0;
  color: #697488;
  font-size: 14px;
  line-height: 1.5;
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
  align-items: start;
  gap: 22px;
}

.panel {
  min-width: 0;
  padding: 26px;
  border: 1px solid #e4e8f0;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 8px 24px rgb(23 32 51 / 4%);
}

.panel-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 27px;
}

.panel-heading h2 {
  margin: 0;
  color: #172033;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.35;
}

.panel-heading p {
  margin-top: 5px;
  font-size: 13px;
}

.secure-mark {
  width: 34px;
  height: 34px;
  color: #4658c8;
  border-radius: 9px;
  background: #f0f2ff;
}

.secure-mark svg {
  width: 19px;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.form-fields {
  display: grid;
  gap: 20px;
}

.field {
  display: grid;
  gap: 8px;
  color: #3b465b;
  font-size: 13px;
  font-weight: 600;
}

.input-shell {
  display: flex;
  min-height: 46px;
  align-items: center;
  gap: 10px;
  padding: 0 13px;
  border: 1px solid #dce1ea;
  border-radius: 8px;
  background: #fff;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.input-shell:focus-within {
  border-color: #596be0;
  box-shadow: 0 0 0 3px rgb(89 107 224 / 14%);
}

.input-shell input {
  width: 100%;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #172033;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
}

.input-shell input::placeholder {
  color: #697488;
  opacity: 1;
}

.input-shell input:disabled {
  color: #697488;
  cursor: not-allowed;
}

.currency-prefix {
  color: #697488;
  font-size: 13px;
  font-weight: 500;
}

.amount-shell input {
  font-variant-numeric: tabular-nums;
}

.field-hint {
  color: #697488;
  font-size: 11px;
  font-weight: 400;
}

.retry-option {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
  color: #586378;
  cursor: pointer;
  font-size: 12px;
  line-height: 1.45;
}

.retry-option input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.checkmark {
  display: grid;
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid #cbd2df;
  border-radius: 4px;
  background: #fff;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.checkmark svg {
  width: 13px;
  stroke: #fff;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
}

.retry-option input:checked + .checkmark {
  border-color: #4658c8;
  background: #4658c8;
}

.retry-option input:checked + .checkmark svg {
  opacity: 1;
}

.retry-option input:focus-visible + .checkmark {
  outline: 3px solid rgb(89 107 224 / 25%);
  outline-offset: 2px;
}

.retry-option input:disabled ~ span {
  cursor: not-allowed;
  opacity: 0.65;
}

.actions {
  display: grid;
  gap: 10px;
  margin-top: 23px;
}

.button {
  display: inline-flex;
  min-height: 46px;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 0 16px;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  font-weight: 650;
  transition: background-color 160ms ease, border-color 160ms ease, transform 160ms ease;
}

.button svg {
  width: 18px;
  height: 18px;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.button-primary {
  background: #4658c8;
  color: #fff;
}

.button-primary:hover:not(:disabled) {
  background: #394ab5;
}

.button-secondary {
  border-color: #dce1ea;
  background: #fff;
  color: #4658c8;
}

.button-secondary:hover:not(:disabled) {
  border-color: #aab4e9;
  background: #f7f8ff;
}

.button:active:not(:disabled) {
  transform: translateY(1px);
}

.button:focus-visible {
  outline: 3px solid rgb(89 107 224 / 28%);
  outline-offset: 2px;
}

.button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.loading-icon {
  animation: spin 900ms linear infinite;
}

.loading-icon circle {
  stroke-dasharray: 30 14;
  transform-origin: center;
}

.feedback {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  margin-top: 18px;
  padding: 13px;
  border: 1px solid;
  border-radius: 8px;
}

.feedback-icon {
  width: 20px;
  height: 20px;
}

.feedback-icon svg {
  width: 19px;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.feedback strong {
  display: block;
  font-size: 12px;
  font-weight: 650;
  line-height: 1.4;
}

.feedback p {
  margin: 4px 0 0;
  font-size: 11px;
  line-height: 1.5;
}

.feedback-error {
  border-color: #f0caca;
  background: #fff7f6;
  color: #922f2f;
}

.feedback-success {
  border-color: #c8e5d6;
  background: #f3fbf6;
  color: #236342;
}

.success-copy {
  min-width: 0;
}

.transaction-id {
  display: block;
  margin-top: 6px;
  color: #3b7657;
  font-family: var(--mono, ui-monospace, monospace);
  font-size: 10px;
  overflow-wrap: anywhere;
}

.idempotency-note {
  margin: 18px 0 0;
  padding-top: 15px;
  border-top: 1px solid #edf0f5;
  color: #697488;
  font-size: 11px;
  line-height: 1.5;
}

.history-heading {
  align-items: center;
  margin-bottom: 17px;
}

.history-controls {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 9px;
}

.history-toggle {
  display: inline-flex;
  min-height: 32px;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 7px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #4658c8;
  cursor: pointer;
  font: inherit;
  font-size: 11px;
  font-weight: 650;
  transition: background-color 160ms ease, color 160ms ease;
}

.history-toggle:hover {
  background: #f0f2ff;
  color: #394ab5;
}

.history-toggle:focus-visible {
  outline: 3px solid rgb(89 107 224 / 28%);
  outline-offset: 2px;
}

.toggle-icon {
  width: 14px;
  height: 14px;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 160ms ease;
}

.toggle-icon.is-open {
  transform: rotate(180deg);
}

.history-count {
  display: inline-grid;
  min-width: 28px;
  height: 28px;
  flex: 0 0 auto;
  place-items: center;
  padding: 0 7px;
  border-radius: 7px;
  background: #f0f2ff;
  color: #4658c8;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.empty-state {
  display: flex;
  min-height: 265px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 25px 20px;
  text-align: center;
}

.empty-icon {
  width: 44px;
  height: 44px;
  margin-bottom: 15px;
  border-radius: 12px;
  background: #f2f4f8;
  color: #697488;
}

.empty-icon svg {
  width: 23px;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.empty-state strong {
  color: #39445a;
  font-size: 13px;
  font-weight: 650;
}

.empty-state p {
  max-width: 260px;
  margin: 7px 0 0;
  color: #697488;
  font-size: 12px;
  line-height: 1.55;
}

.history-list {
  max-height: 540px;
  overflow: auto;
  margin: 0;
  padding: 0;
  list-style: none;
  scrollbar-color: #cbd2df transparent;
  scrollbar-width: thin;
}

.history-entry {
  padding: 17px 0;
  border-top: 1px solid #edf0f5;
}

.history-entry:first-child {
  border-top: 0;
  padding-top: 5px;
}

.entry-topline,
.entry-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #27704a;
  font-size: 11px;
  font-weight: 650;
}

.status-badge > span {
  width: 6px;
  height: 6px;
  background: #32905f;
}

.entry-topline time {
  color: #697488;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.entry-main {
  align-items: baseline;
  margin-top: 10px;
}

.entry-amount {
  color: #172033;
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.035em;
  font-variant-numeric: tabular-nums;
}

.entry-transaction {
  color: #697488;
  font-family: var(--mono, ui-monospace, monospace);
  font-size: 10px;
  text-align: right;
  overflow-wrap: anywhere;
}

.entry-token {
  display: grid;
  gap: 5px;
  margin-top: 12px;
}

.entry-token > span {
  color: #697488;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.045em;
}

.entry-token code {
  width: fit-content;
  max-width: 100%;
  padding: 4px 7px;
  border: 1px solid #e6e9f0;
  border-radius: 5px;
  background: #f7f8fa;
  color: #46516a;
  font-family: var(--mono, ui-monospace, monospace);
  font-size: 11px;
  overflow-wrap: anywhere;
  white-space: normal;
}

.page-footer {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 27px 0 24px;
  color: #697488;
  font-size: 11px;
}

.page-footer span:first-child {
  color: #596378;
  font-weight: 650;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 820px) {
  .payment-page {
    padding: 0 24px;
  }

  .workspace {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .intro {
    padding-top: 32px;
  }

  .empty-state {
    min-height: 210px;
  }

  .history-list {
    max-height: 440px;
  }
}

@media (max-width: 520px) {
  .payment-page {
    padding: 0 16px;
  }

  .topbar {
    min-height: 64px;
  }

  .brand {
    gap: 8px;
    font-size: 14px;
  }

  .brand-mark {
    width: 30px;
    height: 30px;
  }

  .environment {
    gap: 6px;
    font-size: 10px;
  }

  .intro {
    padding: 27px 0 20px;
  }

  .intro h1 {
    font-size: 26px;
  }

  .intro p {
    max-width: 32ch;
    font-size: 13px;
  }

  .panel {
    padding: 20px 17px;
    border-radius: 12px;
  }

  .panel-heading {
    margin-bottom: 22px;
  }

  .panel-heading h2 {
    font-size: 16px;
  }

  .entry-main {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .entry-transaction {
    text-align: left;
  }

  .page-footer {
    flex-direction: column;
    gap: 5px;
    padding: 22px 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
