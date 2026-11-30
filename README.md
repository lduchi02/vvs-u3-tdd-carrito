# VVS U3 · Carrito de compras con TDD, Vitest y GitHub Actions

[![CI](https://github.com/lduchi02/vvs-u3-tdd-carrito/actions/workflows/ci.yml/badge.svg)](https://github.com/lduchi02/vvs-u3-tdd-carrito/actions/workflows/ci.yml)
![pruebas](https://img.shields.io/badge/pruebas-61%20en%20verde-brightgreen) ![cobertura](https://img.shields.io/badge/cobertura-100%25-brightgreen) ![mutantes](https://img.shields.io/badge/mutantes-8%2F8-blue)

- **Asignatura:** Verificación y Validación de Software — Unidad 3: Desarrollo dirigido por pruebas
- **Autor:** Luis Miguel Duchi Guazhambo
- **Universidad:** Universidad Politécnica Salesiana — sede Cuenca
- **Informe:** `Duchi_Luis_VVS_U3.pdf` (entregado en el aula virtual)

Módulo JavaScript de carrito de compras desarrollado **escribiendo primero las pruebas** (ciclo rojo–verde–refactor), con cobertura v8, análisis de mutantes e integración continua en GitHub Actions.

## Requisitos implementados

| ID | Requisito | Dónde |
|---|---|---|
| RF-01 | Agregar productos con ID, nombre, precio y cantidad positiva | `Carrito#agregarProducto` |
| RF-02 | Calcular subtotal y total | `Carrito#subtotal`, `Carrito#total` |
| RF-03 | Descuento de 0 a 100 % sin totales negativos | `Carrito#aplicarDescuento`, `dinero.descontar` |
| RF-04 | Actualizar cantidades y eliminar productos | `Carrito#actualizarCantidad`, `Carrito#eliminarProducto` |
| RF-05 | Rechazar precios negativos, cantidades inválidas y descuentos fuera de rango con errores claros | `ErrorCarrito` + `validaciones.exigir` |

## Instalación y reproducción desde cero

Requisitos: **Node.js ≥ 22.12** (probado con 22.x y 24.x; Vitest 5 lo exige), npm y Git. Recomendado: Visual Studio Code con la extensión *Vitest* (`.vscode/extensions.json`).

```bash
git clone https://github.com/lduchi02/vvs-u3-tdd-carrito.git
cd vvs-u3-tdd-carrito
npm ci                 # instala exactamente las versiones de package-lock.json
npm test               # vitest run  → 61 pruebas
npm run coverage       # pruebas + cobertura v8 (informe HTML en coverage/index.html)
npm run mutantes       # análisis de mutación manual (8 mutantes)
npm run test:watch     # modo observación para trabajar en TDD
```

### Reproducir un paso concreto de un ciclo TDD

```bash
git log --oneline                    # cada fase RED / GREEN / REFACTOR tiene su commit
git checkout e3e18b2 && npm test     # p. ej. RED del ciclo 3: 4 pruebas fallan
git checkout main
bash scripts/evidencia.sh /tmp/mi-ejecucion.txt "descripción"   # guarda una ejecución con cabecera
```

## Uso

```js
import { Carrito, ErrorCarrito } from './src/index.js';

const carrito = new Carrito();
carrito.agregarProducto({ id: 'P1', nombre: 'Teclado', precio: 25.5, cantidad: 2 });
carrito.agregarProducto({ id: 'P2', nombre: 'Mouse', precio: 10, cantidad: 1 });
carrito.subtotal();            // 61
carrito.aplicarDescuento(10);
carrito.total();               // 54.9
carrito.actualizarCantidad('P1', 3);
carrito.eliminarProducto('P2');

try {
  carrito.agregarProducto({ id: 'P3', nombre: 'Cable', precio: -1, cantidad: 1 });
} catch (e) {
  e instanceof ErrorCarrito;   // true
  e.codigo;                    // 'PRECIO_INVALIDO'
  e.message;                   // 'El precio debe ser un número finito mayor o igual a 0 (recibido: -1)'
}
```

Códigos de error: `ID_INVALIDO`, `NOMBRE_INVALIDO`, `PRECIO_INVALIDO`, `CANTIDAD_INVALIDA`, `DESCUENTO_INVALIDO`, `PRODUCTO_NO_ENCONTRADO`, `PRODUCTO_CONFLICTO`.

## Estructura y arquitectura

```
├── src/
│   ├── carrito.js        # Clase Carrito: estado privado (#items: Map) y API pública
│   ├── validaciones.js   # Predicados puros + exigir(campo, valor) con tabla REGLAS
│   ├── dinero.js         # Aritmética en centavos enteros (sin errores de coma flotante)
│   ├── errores.js        # ErrorCarrito (codigo, campo, mensaje)
│   └── index.js          # Punto de entrada público
├── tests/
│   ├── carrito.test.js   # Pruebas de comportamiento CP-01..CP-36 (+ negativas Fase C)
│   └── unidades.test.js  # Pruebas unitarias de dinero.js y validaciones.js
├── docs/
│   ├── casos-prueba.md       # Fase A: requisitos → casos normales/borde/inválidos
│   ├── ciclos-tdd.md         # Fase B: 5 ciclos con commits y evidencias
│   └── analisis-cobertura.md # Fase C: cobertura, ramas/condiciones y mutantes
├── evidencias/           # Salidas reales de cada ejecución (RED, GREEN, REFACTOR, cobertura, mutantes)
├── scripts/              # evidencia.sh, mutantes.js
├── .github/workflows/ci.yml
├── vitest.config.js
├── package.json / package-lock.json
└── .gitignore            # excluye node_modules/, coverage/ y secretos (.env, *.key)
```

Decisiones principales: separación por responsabilidad (dominio, validación, dinero, errores); estado encapsulado con campos privados; dinero en centavos; validación completa antes de mutar el estado (operaciones atómicas); errores con código estable para que las pruebas (y los clientes) no dependan del texto del mensaje.

## Resultados

| Métrica | Valor |
|---|---|
| Ciclos TDD documentados | 5 (15 commits RED/GREEN/REFACTOR) |
| Pruebas | 61 en verde |
| Cobertura (sentencias/ramas/funciones/líneas) | 100 % / 100 % / 100 % / 100 % |
| Mutantes muertos | 3/8 antes de ampliar casos negativos → 8/8 después |

## Integración continua

`.github/workflows/ci.yml` se ejecuta en cada **push** y **pull_request** a `main`, con matriz Node 22.x y 24.x: `npm ci`, `npm test` y `npm run coverage` con **umbral del 95 %** (si la cobertura baja, el pipeline falla). Publica un resumen de cobertura en el job y el informe HTML como artefacto `cobertura-html`. El disparador `pull_request` se verificó con el PR #1 (rama `ci/cobertura-en-pipeline`).

## Convención de commits

`test(red): …` prueba que falla · `feat(green): …` código mínimo · `refactor: …` mejora sin cambiar comportamiento · `test(fase-c)`, `docs:`, `ci:`, `chore:`.

## Referencias

- Beck, K. (2003). *Test-Driven Development: By Example*. Addison-Wesley.
- Fowler, M. (2018). *Refactoring: Improving the Design of Existing Code* (2.ª ed.). Addison-Wesley.
- Guía didáctica de Verificación y Validación de Software, Unidad 3 (clases 07–09).
- Documentación de Vitest (https://vitest.dev) y GitHub Actions (https://docs.github.com/actions).
