import { Carro, CarroInput } from "@/types/carro";

const BASE_URL = "https://6afe2fc83a0e70bc8d532dd2.mockapi.io/frontend/api/carros";

export const carroService = {
  async listar(): Promise<Carro[]> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(BASE_URL, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Não foi possível carregar os carros (HTTP ${response.status}).`);
      }
      return await response.json();
    } catch (error) {
      if (controller.signal.aborted) {
        throw new Error("A API demorou mais de 10 segundos para responder.");
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  },

  async criar(dados: CarroInput): Promise<Carro> {
    const response = await fetch(BASE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    if (!response.ok) throw new Error("Erro ao cadastrar carro");
    return response.json();
  },

  async atualizar(id: string, dados: CarroInput): Promise<Carro> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    if (!response.ok) throw new Error("Erro ao atualizar carro");
    return response.json();
  },

  async excluir(id: string): Promise<void> {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
    if (!response.ok) throw new Error("Erro ao excluir carro");
  },
};