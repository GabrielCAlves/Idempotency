// composables/useIdempotentRequest.js
import { ref } from "vue";

export function useIdempotentRequest(requestFn) {
  const loading = ref(false);
  const error = ref(null);
  const result = ref(null);

  let idempotencyKey = null; // gerada 1x por "operação lógica"
  let inFlight = false; // trava contra duplo clique

  function newKey() {
    return typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `key_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  }

  async function execute(payload) {
    // 1) Guard contra cliques simultâneos
    if (inFlight) return result.value;

    inFlight = true;
    loading.value = true;
    error.value = null;

    // 2) Chave só é gerada na primeira tentativa.
    //    Retries (após erro) reutilizam a MESMA chave.
    if (!idempotencyKey) idempotencyKey = newKey();

    try {
      result.value = await requestFn({ idempotencyKey, payload });
      return result.value;
    } catch (e) {
      error.value = e;
      throw e;
    } finally {
      loading.value = false;
      inFlight = false;
    }
  }

  // Encerra a operação lógica → próxima chamada terá NOVA chave
  function reset() {
    idempotencyKey = null;
    result.value = null;
    error.value = null;
  }

  return { loading, error, result, execute, reset };
}
