"use client";

import { useActionState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  saveSearchConfigAction,
  type ConfigFormState,
} from "@/app/actions/config";
import { importJsonFromUploadAction } from "@/app/actions/import";
import { DEFAULT_FONTES } from "@/lib/defaults";
import type { SearchConfig } from "@/db/schema";
import { SENIORIDADES } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FormCheckbox } from "@/components/form-checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: ConfigFormState = { ok: false };

function listToText(items: string[]) {
  return items.join("\n");
}

export function ConfigForm({ config }: { config: SearchConfig }) {
  const [state, action, pending] = useActionState(saveSearchConfigAction, initialState);

  return (
    <div className="space-y-8">
      <form action={action} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Configuração das buscas</CardTitle>
            <CardDescription>
              O assistente Recruit lê esta configuração diariamente via API.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="cargosPalavrasChave">Cargos / palavras-chave</Label>
              <Textarea
                id="cargosPalavrasChave"
                name="cargosPalavrasChave"
                rows={5}
                defaultValue={listToText(config.cargosPalavrasChave)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stackCurriculo">Stack do currículo</Label>
              <Textarea
                id="stackCurriculo"
                name="stackCurriculo"
                rows={6}
                defaultValue={listToText(config.stackCurriculo)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tecnologiasEvitar">Tecnologias a evitar como obrigatórias</Label>
              <Textarea
                id="tecnologiasEvitar"
                name="tecnologiasEvitar"
                rows={5}
                defaultValue={listToText(config.tecnologiasEvitar)}
              />
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">Senioridades</legend>
              {SENIORIDADES.map((s) => (
                <label key={s} className="flex items-center gap-2 text-sm">
                  <FormCheckbox
                    name="senioridades"
                    value={s}
                    defaultChecked={config.senioridades.includes(s)}
                  />
                  {s}
                </label>
              ))}
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor="regimePreferido">Regime preferido</Label>
              <select
                id="regimePreferido"
                name="regimePreferido"
                defaultValue={config.regimePreferido}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
              >
                <option value="PJ">PJ</option>
                <option value="CLT">CLT</option>
                <option value="ambos">Ambos</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <FormCheckbox name="prioridadePj" defaultChecked={config.prioridadePj} />
                Priorizar PJ quando ambos
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:col-span-2">
              <SalaryField label="Piso Sênior PJ (R$)" name="pisoSeniorPj" value={config.pisoSeniorPj} />
              <SalaryField label="Piso Sênior CLT (R$)" name="pisoSeniorClt" value={config.pisoSeniorClt} />
              <SalaryField label="Piso Pleno PJ (R$)" name="pisoPlenoPj" value={config.pisoPlenoPj} />
              <SalaryField label="Piso Pleno CLT (R$)" name="pisoPlenoClt" value={config.pisoPlenoClt} />
            </div>

            <fieldset className="space-y-3 md:col-span-2">
              <legend className="text-sm font-medium">Filtros e preferências</legend>
              <ToggleCheckbox name="somenteRemoto100" defaultChecked={config.somenteRemoto100} label="Somente 100% remoto" />
              <ToggleCheckbox
                name="aceitarRemotoEtiquetaLinkedin"
                defaultChecked={config.aceitarRemotoEtiquetaLinkedin}
                label="Aceitar vagas remotas só pela etiqueta do LinkedIn"
              />
              <ToggleCheckbox name="excluirTechLead" defaultChecked={config.excluirTechLead} label="Excluir Tech Lead / liderança" />
              <ToggleCheckbox
                name="excluirInglesInternacional"
                defaultChecked={config.excluirInglesInternacional}
                label="Excluir vagas que exigem inglês / internacionais"
              />
            </fieldset>

            <fieldset className="space-y-3 md:col-span-2">
              <legend className="text-sm font-medium">Fontes</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {DEFAULT_FONTES.map((fonte) => (
                  <label key={fonte} className="flex items-center gap-2 text-sm">
                    <FormCheckbox
                      name="fontes"
                      value={fonte}
                      defaultChecked={config.fontes.includes(fonte)}
                    />
                    {fonte}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor="quantidadeAlvoDia">Quantidade alvo por dia</Label>
              <Input
                id="quantidadeAlvoDia"
                name="quantidadeAlvoDia"
                type="number"
                min={1}
                defaultValue={config.quantidadeAlvoDia}
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="observacoes">Observações livres</Label>
              <Textarea
                id="observacoes"
                name="observacoes"
                rows={4}
                defaultValue={config.observacoes}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Última atualização:{" "}
            {state.updatedAt
              ? format(new Date(state.updatedAt), "PPpp", { locale: ptBR })
              : format(config.updatedAt, "PPpp", { locale: ptBR })}
          </p>
          <Button type="submit" disabled={pending}>
            {pending ? "Salvando…" : "Salvar configuração"}
          </Button>
        </div>

        {state.message ? (
          <p className={state.ok ? "text-sm text-emerald-600" : "text-sm text-destructive"}>
            {state.message}
          </p>
        ) : null}
      </form>

      <ImportJsonCard />
    </div>
  );
}

function SalaryField({
  label,
  name,
  value,
}: {
  label: string;
  name: string;
  value: number;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type="number" min={0} defaultValue={value} />
    </div>
  );
}

function ToggleCheckbox({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <FormCheckbox name={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

function ImportJsonCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Importar JSON (opcional)</CardTitle>
        <CardDescription>
          Envie um arquivo JSON de lote de vagas para importação manual.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          action={async (formData) => {
            await importJsonFromUploadAction(formData);
          }}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1 space-y-2">
            <Label htmlFor="file">Arquivo JSON</Label>
            <Input id="file" name="file" type="file" accept="application/json,.json" required />
          </div>
          <Button type="submit" variant="secondary">
            Importar
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}