<script setup>
import { ref } from 'vue'
import { useIdempotentRequest } from '../composables/useIdempotentRequest'
import { processPayment, simulateNextFailure } from '../services/api'

const amount         = ref(100)
const cardToken      = ref('tok_test_123')
const simulateFailure = ref(false)

const { loading, error, result, execute: pay, reset } =
  useIdempotentRequest(processPayment)

// Prepara uma falha opcional para a próxima tentativa e envia os dados do formulário.
function handlePay() {
  if (simulateFailure.value) {
    simulateNextFailure()
    simulateFailure.value = false   // auto-desmarca
  }
  pay({ amount: amount.value, cardToken: cardToken.value })
}
</script>

<template>
  <div class="payment">
    <h2>💳 Pagamento</h2>

    <label>
      Valor (R$)
      <input v-model.number="amount" type="number" :disabled="loading" />
    </label>

    <label>
      Token do cartão
      <input v-model="cardToken" :disabled="loading" />
    </label>

    <label class="checkbox">
      <input
        type="checkbox"
        v-model="simulateFailure"
        :disabled="loading"
      />
      Simular falha de rede na próxima tentativa
    </label>

    <button
      class="primary"
      :disabled="loading || !!result"
      @click="handlePay"
    >
      {{ loading ? 'Processando…' : 'Pagar' }}
    </button>

    <button
      class="ghost"
      :disabled="loading || (!result && !error)"
      @click="reset"
    >
      Novo pagamento
    </button>

    <p v-if="error" class="error">
      ❌ {{ error.message }}<br />
      <small>Clique em "Pagar" de novo → a mesma chave será reenviada.</small>
    </p>

    <div v-if="result" class="result">
      <h3>✅ Aprovado</h3>
      <p><strong>ID:</strong> {{ result.transactionId }}</p>
      <p><strong>Valor:</strong> R$ {{ result.amount }}</p>
      <p>
        <strong>Data:</strong>
        {{ new Date(result.processedAt).toLocaleString('pt-BR') }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.payment {
  max-width: 420px;
  margin: 2rem auto;
  padding: 1.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-family: system-ui, sans-serif;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.9rem; }
label.checkbox { flex-direction: row; align-items: center; gap: 0.5rem; }
input[type="number"],
input[type="text"] {
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
}
button {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}
button.primary { background: #4f46e5; color: white; }
button.ghost {
  background: transparent;
  color: #4f46e5;
  border: 1px solid #4f46e5;
}
button:disabled { opacity: 0.55; cursor: not-allowed; }
.error  { color: #dc2626; margin: 0; }
.result { padding: 1rem; background: #f0fdf4; border-radius: 8px; }
.result h3 { margin: 0 0 0.5rem; }
.result p  { margin: 0.25rem 0; }
</style>