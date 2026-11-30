"use client";

import { useState, useTransition } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ExternalLink, Star } from "lucide-react";
import { updateVagaStatusAction } from "@/app/actions/vagas";
import type { Vaga, JobStatus } from "@/db/schema";
import { JOB_STATUSES } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { isSafeHttpUrl } from "@/lib/safe-url";

export function VagaCard({
  vaga,
  destacada,
}: {
  vaga: Vaga;
  destacada?: boolean;
}) {
  const [status, setStatus] = useState<JobStatus>(vaga.status);
  const [nota, setNota] = useState(vaga.notaPessoal ?? "");
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function salvar() {
    startTransition(async () => {
      const res = await updateVagaStatusAction(vaga.id, status, nota);
      setSaved(Boolean(res.ok));
    });
  }

  return (
    <Card
      className={cn(
        "overflow-hidden",
        destacada && "border-primary/60 bg-primary/5 shadow-md",
      )}
    >
      <CardHeader className="space-y-2 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold leading-tight">{vaga.empresa}</p>
            <p className="text-base text-foreground">{vaga.cargo}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {destacada ? (
              <Badge variant="default" className="gap-1">
                <Star className="size-3" />
                Destaque
              </Badge>
            ) : null}
            <ScoreBadge score={vaga.score} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>{vaga.senioridade ?? "não informado"}</span>
          <span>•</span>
          <span>{vaga.regime ?? "não informado"}</span>
          {vaga.salario ? (
            <>
              <span>•</span>
              <span>{vaga.salario}</span>
            </>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {vaga.tecnologias?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {vaga.tecnologias.map((t) => (
              <Badge key={t} variant="secondary" className="font-normal">
                {t}
              </Badge>
            ))}
          </div>
        ) : null}

        <dl className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-2">
          <div>
            <dt className="inline font-medium text-foreground">Fonte: </dt>
            <dd className="inline">{vaga.fonte || "—"}</dd>
          </div>
          <div>
            <dt className="inline font-medium text-foreground">Publicação: </dt>
            <dd className="inline">
              {vaga.dataPublicacao
                ? format(new Date(`${vaga.dataPublicacao}T12:00:00`), "dd/MM/yyyy", {
                    locale: ptBR,
                  })
                : "—"}
            </dd>
          </div>
        </dl>

        {vaga.observacoes ? (
          <p className="text-sm text-muted-foreground">{vaga.observacoes}</p>
        ) : null}

        {vaga.remotoSoEtiqueta ? (
          <p className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
            Remoto só pela etiqueta do LinkedIn — confirmar
          </p>
        ) : null}

        {isSafeHttpUrl(vaga.link) ? (
          <a
            href={vaga.link}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Abrir vaga
            <ExternalLink className="ml-2 size-3.5" />
          </a>
        ) : (
          <p className="text-xs text-muted-foreground">
            Link indisponível ou não seguro para abertura no navegador.
          </p>
        )}

        <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`status-${vaga.id}`}>Status</Label>
            <select
              id={`status-${vaga.id}`}
              value={status}
              onChange={(e) => setStatus(e.target.value as JobStatus)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
            >
              {JOB_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor={`nota-${vaga.id}`}>Nota pessoal</Label>
            <Textarea
              id={`nota-${vaga.id}`}
              rows={2}
              value={nota}
              onChange={(e) => setNota(e.target.value)}
            />
          </div>
        </div>
        <Button type="button" size="sm" onClick={salvar} disabled={pending}>
          {pending ? "Salvando…" : "Salvar status"}
        </Button>
        {saved ? (
          <p className="text-xs text-emerald-600">Atualizado.</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const tone =
    score >= 80
      ? "bg-emerald-600 text-white"
      : score >= 60
        ? "bg-amber-500 text-white"
        : "bg-muted text-foreground";

  return (
    <Badge className={cn("tabular-nums", tone)}>{score}% compatível</Badge>
  );
}