import { esCantidadValida } from './validaciones.js';

export class Carrito {
  // Campo privado: el estado solo cambia a través de la API pública (encapsulación).
  // Map conserva el orden de inserción y da búsqueda O(1) por id.
  #items = new Map();

  agregarProducto(producto) {
    if (!esCantidadValida(producto.cantidad)) {
      throw new Error('La cantidad debe ser un entero mayor que 0');
    }
    const existente = this.#items.get(producto.id);
    const cantidad = (existente?.cantidad ?? 0) + producto.cantidad;
    this.#items.set(producto.id, { ...producto, cantidad });
  }

  obtenerItems() {
    return [...this.#items.values()].map((item) => ({ ...item }));
  }
}
