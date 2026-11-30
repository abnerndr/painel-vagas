import "dotenv/config";
import { runSeedImport, defaultSeedDir } from "../src/lib/import/run-seed";

async function main() {
  const seedDir = process.env.SEED_DIR ?? defaultSeedDir();
  const result = await runSeedImport(seedDir);
  console.log(
    JSON.stringify(
      {
        ok: true,
        seedDir,
        ...result,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});