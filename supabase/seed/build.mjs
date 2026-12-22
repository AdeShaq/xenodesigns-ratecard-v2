// Writes the built-in content as JSON so the database can load it: node supabase/seed/build.mjs
import { writeFileSync } from 'node:fs';
import { DEFAULT_CATALOG } from '../../src/data/catalog.ts';
import { DEFAULT_SITE } from '../../src/data/site.ts';
writeFileSync(new URL('./content.json', import.meta.url), JSON.stringify({ catalog: DEFAULT_CATALOG, site: DEFAULT_SITE }, null, 1));
