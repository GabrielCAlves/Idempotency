// services/api.js
const serverCache = new Map(); // simula tabela `idempotency_keys` no servidor
let pendingFailures = 0; // p/ demonstrar retry após falha de rede

// Agenda uma falha para que a próxima operação simule uma resposta perdida.
export function simulateNextFailure() {
  pendingFailures++;
}

// Reutiliza respostas em cache ou simula a criação e o armazenamento do resultado.
// Também pode simular a perda da resposta depois de armazená-la.
// É async para aguardar a latência simulada e retornar uma Promise ao chamador.
export async function processPayment({ idempotencyKey, payload }) {
  // 🔁 Se a chave já foi processada, devolve a MESMA resposta em cache
  if (serverCache.has(idempotencyKey)) {
    console.log(
      `[server] 🔁 chave repetida (${idempotencyKey}) → resposta em cache`,
    );
    return serverCache.get(idempotencyKey);
  }

  console.log(
    `[server] 🆕 nova transação (${idempotencyKey}) → processando...`,
  );
  await new Promise((r) => setTimeout(r, 1200)); // latência simulada

  const response = {
    transactionId: `txn_${Math.random().toString(36).slice(2, 10)}`,
    status: "approved",
    amount: payload.amount,
    processedAt: new Date().toISOString(),
  };

  // Persiste no cache ANTES de responder (o servidor cobrou o cartão)
  serverCache.set(idempotencyKey, response);

  // Simula falha de rede: o servidor processou, mas o cliente não recebeu
  if (pendingFailures > 0) {
    pendingFailures--;
    throw new Error("Falha de rede: resposta não chegou ao cliente");
  }

  return response;
}
