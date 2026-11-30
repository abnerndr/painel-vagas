import { ConfigForm } from "@/components/config-form";
import { ensureSearchConfig } from "@/lib/config";

export default async function ConfiguracaoPage() {
  const config = await ensureSearchConfig();

  return (
    <article className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Configuração</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Defina critérios usados pelo Recruit nas buscas diárias.
        </p>
      </header>
      <ConfigForm config={config} />
    </article>
  );
}