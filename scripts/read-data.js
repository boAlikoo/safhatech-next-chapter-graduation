import { existsSync,readFileSync } from 'node:fs';
export function readData(){
  const files=['event','venue','schedule','gallery','guestInfo','settings','theme'];
  const data=Object.fromEntries(files.map(name=>[name,JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url),'utf8'))]));
  for(const lang of ['en','ar']) data[lang]=JSON.parse(readFileSync(new URL('../src/locales/'+lang+'.json',import.meta.url),'utf8'));
  return data;
}
export const exists=path=>existsSync(new URL('../public'+path,import.meta.url));
