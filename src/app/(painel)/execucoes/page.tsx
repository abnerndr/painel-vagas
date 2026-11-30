import { desc } from "drizzle-orm";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { db } from "@/db";
import { execucoes } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ExecucoesPage() {
  const rows = await db
    .select()
    .from(execucoes)
    .orderBy(desc(execucoes.data), desc(execucoes.createdAt));

  return (
    <article className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Execuções</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Histórico de buscas diárias enviadas pelo assistente Recruit.
        </p>
      </header>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          Nenhuma execução registrada ainda.
        </p>
      ) : (
        <div className="space-y-4">
          {rows.map((run) => (
            <Card key={run.id}>
              <CardHeader>
                <CardTitle>
                  {format(new Date(`${run.data}T12:00:00`), "dd/MM/yyyy", {
                    locale: ptBR,
                  })}
                </CardTitle>
                <CardDescription>
                  {run.encontradas} encontradas · {run.descartadas} descartadas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {run.resumo || "Sem resumo."}
                </p>
                {Object.keys(run.motivosDescarte ?? {}).length > 0 ? (
                  <div>
                    <p className="mb-2 font-medium">Motivos de descarte</p>
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {Object.entries(run.motivosDescarte).map(([motivo, qtd]) => (
                        <li key={motivo} className="flex justify-between gap-2 rounded-md bg-muted/50 px-2 py-1">
                          <span>{motivo}</span>
                          <span className="tabular-nums font-medium">{qtd}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {run.fontesFalharam?.length ? (
                  <div className="flex flex-wrap gap-2">
                    <span className="text-muted-foreground">Fontes com falha:</span>
                    {run.fontesFalharam.map((f) => (
                      <Badge key={f} variant="destructive">
                        {f}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </article>
  );
}