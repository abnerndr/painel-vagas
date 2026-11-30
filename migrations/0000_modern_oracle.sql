CREATE TABLE "execucoes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"data" date NOT NULL,
	"encontradas" integer DEFAULT 0 NOT NULL,
	"descartadas" integer DEFAULT 0 NOT NULL,
	"motivos_descarte" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"resumo" text DEFAULT '' NOT NULL,
	"fontes_falharam" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "search_config" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"cargos_palavras_chave" jsonb NOT NULL,
	"stack_curriculo" jsonb NOT NULL,
	"tecnologias_evitar" jsonb NOT NULL,
	"senioridades" jsonb NOT NULL,
	"regime_preferido" text DEFAULT 'ambos' NOT NULL,
	"prioridade_pj" boolean DEFAULT true NOT NULL,
	"piso_senior_pj" integer DEFAULT 9000 NOT NULL,
	"piso_senior_clt" integer DEFAULT 7500 NOT NULL,
	"piso_pleno_pj" integer DEFAULT 6000 NOT NULL,
	"piso_pleno_clt" integer DEFAULT 4500 NOT NULL,
	"somente_remoto_100" boolean DEFAULT true NOT NULL,
	"aceitar_remoto_etiqueta_linkedin" boolean DEFAULT true NOT NULL,
	"excluir_tech_lead" boolean DEFAULT true NOT NULL,
	"excluir_ingles_internacional" boolean DEFAULT true NOT NULL,
	"fontes" jsonb NOT NULL,
	"quantidade_alvo_dia" integer DEFAULT 20 NOT NULL,
	"observacoes" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vagas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"dedupe_key" text NOT NULL,
	"link" text NOT NULL,
	"empresa" text NOT NULL,
	"cargo" text NOT NULL,
	"senioridade" text,
	"regime" text DEFAULT 'não informado',
	"salario" text DEFAULT '',
	"tecnologias" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"score" integer DEFAULT 0 NOT NULL,
	"data_publicacao" date,
	"fonte" text DEFAULT '' NOT NULL,
	"observacoes" text DEFAULT '',
	"remoto_so_etiqueta" boolean DEFAULT false NOT NULL,
	"descartada_pelo_assistente" boolean DEFAULT false NOT NULL,
	"motivo_descarte" text,
	"status" text DEFAULT 'Nova' NOT NULL,
	"nota_pessoal" text DEFAULT '',
	"lote_data" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "vagas_dedupe_key_idx" ON "vagas" USING btree ("dedupe_key");--> statement-breakpoint
CREATE UNIQUE INDEX "vagas_link_idx" ON "vagas" USING btree ("link");