import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { VagaCard } from "@/components/vaga-card";
import { VagasFilters } from "@/components/vagas-filters";
import {
  groupVagasByDay,
  listVagas,
  parseVagasFilters,
  type VagasSearchParams,
} from "@/lib/vagas-query";

export default async function VagasPage({
  searchParams,
}: {
  searchParams: Promise<VagasSearchParams>;
}) {
  const sp = await searchParams;
  const filters = parseVagasFilters(sp);
  const rows = await listVagas(sp);
  const groups = groupVagasByDay(rows);

  return (
    <article className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Vagas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {rows.length} vagas encontradas com os filtros atuais.
        </p>
      </header>

      <VagasFilters
        values={{
          q: filters.q,
          status: filters.status,
          regime: filters.regime,
          senioridade: filters.senioridade,
          minScore: String(filters.minScore || ""),
          de: filters.de,
          ate: filters.ate,
        }}
      />

      {groups.length === 0 ? (
        <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          Nenhuma vaga ainda. Execute o assistente ou importe o seed.
        </p>
      ) : (
        groups.map((group) => (
          <section key={group.date} className="space-y-4">
            <h2 className="text-lg font-semibold">
              {format(new Date(`${group.date}T12:00:00`), "EEEE, dd 'de' MMMM", {
                locale: ptBR,
              })}
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({group.items.length} vagas)
              </span>
            </h2>
            <div className="grid gap-4 lg:grid-cols-2">
              {group.top.map((vaga) => (
                <VagaCard key={vaga.id} vaga={vaga} destacada />
              ))}
            </div>
            {group.rest.length > 0 ? (
              <details className="rounded-lg border bg-card p-3">
                <summary className="cursor-pointer text-sm font-medium">
                  Ver mais {group.rest.length} vagas deste dia
                </summary>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {group.rest.map((vaga) => (
                    <VagaCard key={vaga.id} vaga={vaga} />
                  ))}
                </div>
              </details>
            ) : null}
          </section>
        ))
      )}
    </article>
  );
}