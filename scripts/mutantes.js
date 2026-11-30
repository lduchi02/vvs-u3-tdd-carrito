/**
 * Análisis de mutación manual (Fase C): complementa la cobertura v8.
 * Cada mutante introduce un defecto pequeño en src/; si la suite sigue en
 * verde, el mutante "sobrevive" y revela una condición que la cobertura de
 * líneas/ramas da por cubierta pero ninguna prueba verifica.
 * Uso: npm run mutantes   (restaura siempre el archivo original)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const MUTANTES = [
  { id: 'M1', archivo: 'src/validaciones.js', desc: 'precio: Number.isFinite(precio) pasa a typeof number', de: 'Number.isFinite(precio)', a: "typeof precio === 'number'" },
  // M2 original (quitar typeof precio) resultó EQUIVALENTE y se eliminó del código en el refactor de la Fase C.
  { id: 'M2', archivo: 'src/validaciones.js', desc: 'precio: >= 0 pasa a > 0', de: 'precio >= 0', a: 'precio > 0' },
  { id: 'M3', archivo: 'src/validaciones.js', desc: 'descuento: se elimina typeof porcentaje === "number"', de: "typeof porcentaje === 'number' && ", a: '' },
  { id: 'M4', archivo: 'src/validaciones.js', desc: 'descuento: <= 100 pasa a < 100', de: 'porcentaje <= 100', a: 'porcentaje < 100' },
  { id: 'M5', archivo: 'src/validaciones.js', desc: 'texto: se elimina typeof valor === "string"', de: "typeof valor === 'string' && ", a: "valor != null && " },
  { id: 'M6', archivo: 'src/validaciones.js', desc: 'cantidad: Number.isInteger pasa a typeof number', de: 'Number.isInteger(cantidad)', a: "typeof cantidad === 'number'" },
  { id: 'M7', archivo: 'src/carrito.js', desc: 'conflicto: se elimina la comparación de precio', de: 'existente && existente.precio !== precio', a: 'false' },
  { id: 'M8', archivo: 'src/dinero.js', desc: 'descontar: se elimina Math.max(0, …)', de: 'Math.max(0, Math.round((centavos * (100 - porcentaje)) / 100))', a: 'Math.round((centavos * (100 - porcentaje)) / 100)' },
];

let sobreviven = 0;
console.log('Mutante | Resultado  | Descripción');
for (const m of MUTANTES) {
  const original = readFileSync(m.archivo, 'utf8');
  if (!original.includes(m.de)) throw new Error(`${m.id}: patrón no encontrado en ${m.archivo}`);
  try {
    writeFileSync(m.archivo, original.replace(m.de, m.a));
    const r = spawnSync('npx', ['vitest', 'run', '--reporter=dot'], { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } });
    const vivo = r.status === 0;
    if (vivo) sobreviven++;
    const fallos = (r.stdout.match(/Tests\s+(\d+) failed/) || [])[1];
    console.log(`${m.id.padEnd(7)} | ${vivo ? 'SOBREVIVE ' : 'MUERTO    '} | ${m.desc}${vivo ? '' : ` (${fallos} pruebas fallan)`}`);
  } finally {
    writeFileSync(m.archivo, original);
  }
}
const total = MUTANTES.length;
console.log(`\nPuntuación de mutación: ${total - sobreviven}/${total} mutantes muertos (${Math.round(((total - sobreviven) / total) * 100)} %)`);
