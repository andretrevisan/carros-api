"use client";

import { useEffect, useState } from "react";
import { Carro, CarroInput } from "@/types/carro";
import { carroService } from "@/services/carroService";
import { CarFront, CircleAlert, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

function mensagemErroCarregamento(error: unknown) {
  console.error("Erro ao carregar carros:", error);
  return error instanceof Error && error.message.includes("10 segundos")
    ? error.message
    : "Não foi possível carregar os carros. Verifique sua conexão e tente novamente.";
}

export function CarrosManager() {
  const [carros, setCarros] = useState<Carro[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [carroEditando, setCarroEditando] = useState<Carro | null>(null);
  const [marca, setMarca] = useState("");
  const [modelo, setModelo] = useState("");

  async function carregarCarros() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await carroService.listar();
      setCarros(dados);
    } catch (error) {
      setErro(mensagemErroCarregamento(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    carroService
      .listar()
      .then((dados) => {
        if (active) setCarros(dados);
      })
      .catch((error: unknown) => {
        if (active) setErro(mensagemErroCarregamento(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function abrirModalNovo() {
    setCarroEditando(null);
    setMarca("");
    setModelo("");
    setModalOpen(true);
  }

  function abrirModalEditar(carro: Carro) {
    setCarroEditando(carro);
    setMarca(carro.marca);
    setModelo(carro.modelo);
    setModalOpen(true);
  }

  async function handleSalvar(e: React.FormEvent) {
    e.preventDefault();
    if (!marca.trim() || !modelo.trim()) return;

    const payload: CarroInput = { marca: marca.trim(), modelo: modelo.trim() };

    try {
      setSubmitting(true);
      if (carroEditando) {
        const atualizado = await carroService.atualizar(carroEditando.id, payload);
        setCarros((prev) =>
          prev.map((c) => (c.id === atualizado.id ? atualizado : c))
        );
      } else {
        const criado = await carroService.criar(payload);
        setCarros((prev) => [...prev, criado]);
      }
      setModalOpen(false);
    } catch (error) {
      console.error("Erro ao salvar carro:", error);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleExcluir(id: string) {
    if (!confirm("Deseja realmente excluir este carro?")) return;

    try {
      await carroService.excluir(id);
      setCarros((prev) => prev.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Erro ao excluir carro:", error);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/40 to-blue-50/30 px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
              <CarFront className="size-4 text-blue-600" aria-hidden="true" />
              Painel de Veículos
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Gerenciamento de Veículos
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
              Atividade Final - DesenvolvimentoWeb Front-End (WFE402-4SI).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={carregarCarros}
              disabled={loading}
              className="h-10 rounded-xl border-slate-300 bg-white px-4 text-slate-700 shadow-sm hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-700"
            >
              <RefreshCw
                className={loading ? "animate-spin text-blue-600" : "text-slate-600"}
                aria-hidden="true"
              />
              Atualizar
            </Button>
            <Button
              onClick={abrirModalNovo}
              className="h-10 rounded-xl bg-blue-600 px-4 text-white shadow-sm hover:bg-blue-700"
            >
              <Plus aria-hidden="true" />
              Novo carro
            </Button>
          </div>
        </header>

        <Card className="overflow-hidden rounded-2xl border-slate-200/90 bg-white shadow-xl shadow-blue-950/5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 bg-gradient-to-r from-slate-50/90 to-blue-50/40 px-6 py-5">
            <div className="space-y-1">
              <CardTitle className="text-lg font-semibold text-slate-900">
                Carros cadastrados
              </CardTitle>
              <CardDescription className="text-slate-500">
                Lista de veículos retornada pela API (MockAPI).
              </CardDescription>
            </div>
            <span className="rounded-full border border-blue-200/80 bg-blue-100/80 px-3 py-1 text-sm font-semibold tabular-nums text-blue-800">
              {carros.length}
            </span>
          </CardHeader>

          <CardContent className="p-0">
            {loading ? (
              <div className="flex min-h-56 items-center justify-center gap-3 text-sm text-slate-600">
                <RefreshCw className="size-5 animate-spin text-blue-600" aria-hidden="true" />
                Carregando carros...
              </div>
            ) : erro ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-4 px-6 text-center">
                <CircleAlert className="size-8 text-red-600" aria-hidden="true" />
                <p role="alert" className="max-w-md text-sm font-medium text-red-700">
                  {erro}
                </p>
                <Button
                  variant="outline"
                  onClick={carregarCarros}
                  className="rounded-xl border-slate-300 hover:border-blue-300 hover:bg-blue-50/50"
                >
                  <RefreshCw aria-hidden="true" />
                  Tentar novamente
                </Button>
              </div>
            ) : carros.length === 0 ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 px-6 text-center">
                <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
                  <CarFront className="size-7" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">Nenhum carro cadastrado</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Comece adicionando o primeiro veículo da sua frota.
                  </p>
                </div>
                <Button
                  onClick={abrirModalNovo}
                  className="mt-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
                >
                  <Plus aria-hidden="true" />
                  Cadastrar carro
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-slate-50/90">
                  <TableRow className="border-slate-200/80 hover:bg-transparent">
                    <TableHead className="h-12 w-24 px-6 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      ID
                    </TableHead>
                    <TableHead className="h-12 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Marca
                    </TableHead>
                    <TableHead className="h-12 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Modelo
                    </TableHead>
                    <TableHead className="h-12 px-6 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Ações
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {carros.map((carro) => (
                    <TableRow
                      key={carro.id}
                      className="group border-slate-100 transition-colors hover:bg-blue-50/45"
                    >
                      <TableCell className="px-6 py-4">
                        <span className="rounded-md border border-slate-200/80 bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">
                          #{carro.id}
                        </span>
                      </TableCell>
                      <TableCell className="py-4 font-semibold text-slate-900">
                        {carro.marca}
                      </TableCell>
                      <TableCell className="py-4 text-slate-600">
                        {carro.modelo}
                      </TableCell>
                      <TableCell className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => abrirModalEditar(carro)}
                            className="rounded-lg border-slate-200 text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800"
                          >
                            <Pencil aria-hidden="true" />
                            Editar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleExcluir(carro.id)}
                            className="rounded-lg border-red-200 bg-red-50/70 text-red-700 hover:border-red-300 hover:bg-red-100 hover:text-red-800"
                          >
                            <Trash2 aria-hidden="true" />
                            Excluir
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="rounded-2xl border-slate-200 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-slate-900">
              {carroEditando ? `Editar Carro #${carroEditando.id}` : "Cadastrar Novo Carro"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSalvar} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="marca" className="text-slate-700">
                Marca
              </Label>
              <Input
                id="marca"
                placeholder="Ex: Volkswagen"
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                className="focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="modelo" className="text-slate-700">
                Modelo
              </Label>
              <Input
                id="modelo"
                placeholder="Ex: Fusca"
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                className="focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="border-slate-300 text-slate-700 hover:bg-slate-100"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                {submitting ? "Salvando..." : "Salvar"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}