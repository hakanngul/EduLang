import { lesson } from './fundamentals.mjs'

export function tutorial(moduleId, slug, title, summary, minutes, sources, explanation, objectives, local, lab) {
 const item = lesson(moduleId, slug, title, summary, minutes, sources, explanation, objectives, {
  ...lab,
  name: 'uygula',
  signature: `fn uygula(${lab.parameters}) -> ${lab.result}`,
 })
 return {
  ...item,
  example: lab.example,
  frameworkExample: local.code.trim(),
  frameworkNotes: local.notes,
 }
}
