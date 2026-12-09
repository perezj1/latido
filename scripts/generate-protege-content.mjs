import {writeFile} from 'node:fs/promises'
import {DEFAULT_CATALOG} from '../apps/protege/content.ts'
const tables={categories:'protege_categories',signals:'protege_signal_types',questions:'protege_risk_questions',rules:'protege_risk_rules',verifications:'protege_verification_steps',sources:'protege_official_sources',authorities:'protege_authorities',routing:'protege_authority_routing_rules',templates:'protege_document_templates'}
const quote=value=>`'${value.replaceAll("'","''")}'`
let sql='-- Generated from apps/protege/content.ts. No user data. Existing reviewed entries are preserved.\nBEGIN;\n'
for(const[kind,table]of Object.entries(tables))for(const entry of DEFAULT_CATALOG[kind])sql+=`INSERT INTO public.${table}(id,data) VALUES(${quote(entry.id)},${quote(JSON.stringify(entry))}::jsonb) ON CONFLICT(id) DO NOTHING;\n`
sql+="INSERT INTO public.protege_document_template_versions(template_id,version,data) SELECT id,(data->>'version')::integer,data FROM public.protege_document_templates ON CONFLICT DO NOTHING;\nCOMMIT;\n"
await writeFile(new URL('../supabase/protege_content.sql',import.meta.url),sql)
console.log('Protege: versioned source catalog SQL generated.')
