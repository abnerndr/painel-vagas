"use client";

import { useRouter } from "next/navigation";
import { JOB_STATUSES } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  values: {
    q: string;
    status: string;
    regime: string;
    senioridade: string;
    minScore: string;
    de: string;
    ate: string;
  };
};

export function VagasFilters({ values }: Props) {
  const router = useRouter();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [key, value] of fd.entries()) {
      const v = String(value).trim();
      if (v) params.set(key, v);
    }
    router.push(`/vagas?${params.toString()}`);
  }

  function limpar() {
    router.push("/vagas");
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-4 rounded-lg border bg-card p-4 shadow-sm md:grid-cols-3 lg:grid-cols-4"
    >
      <div className="md:col-span-2 lg:col-span-2 space-y-2">
        <Label htmlFor="q">Busca por texto</Label>
        <Input id="q" name="q" defaultValue={values.q} placeholder="Empresa, cargo, fonte…" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          defaultValue={values.status}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="todos">Todos</option>
          {JOB_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="regime">Regime</Label>
        <select
          id="regime"
          name="regime"
          defaultValue={values.regime}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="todos">Todos</option>
          <option value="PJ">PJ</option>
          <option value="CLT">CLT</option>
          <option value="não informado">Não informado</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="senioridade">Senioridade</Label>
        <select
          id="senioridade"
          name="senioridade"
          defaultValue={values.senioridade}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="todos">Todas</option>
          <option value="Júnior">Júnior</option>
          <option value="Pleno">Pleno</option>
          <option value="Sênior">Sênior</option>
          <option value="não informado">Não informado</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="minScore">Score mínimo</Label>
        <Input
          id="minScore"
          name="minScore"
          type="number"
          min={0}
          max={100}
          defaultValue={values.minScore || "0"}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="de">Data início (lote)</Label>
        <Input id="de" name="de" type="date" defaultValue={values.de} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="ate">Data fim (lote)</Label>
        <Input id="ate" name="ate" type="date" defaultValue={values.ate} />
      </div>
      <div className="flex items-end gap-2 md:col-span-3 lg:col-span-4">
        <Button type="submit">Filtrar</Button>
        <Button type="button" variant="ghost" onClick={limpar}>
          Limpar
        </Button>
      </div>
    </form>
  );
}