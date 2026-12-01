export interface Carro {
  id: string;
  marca: string;
  modelo: string;
}

export type CarroInput = Omit<Carro, "id">;