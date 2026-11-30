import { esCantidadValida, esDescuentoValido } from './validaciones.js';
import { aCentavos, aImporte, descontar } from './dinero.js';

export class Carrito {
  // Campo privado: el estado solo cambia a través de la API pública (encapsulación).
  // Map conserva el orden de inserción y da búsqueda O(1) por id.
  #items = new Map();
  #descuento = 0;

  agregarProducto(producto) {
    if (!esCantidadValida(producto.cantidad)) {
      throw new Error('La cantidad debe ser un entero mayor que 0');
    }
    const existente = this.#items.get(producto.id);
    const cantidad = (existente?.cantidad ?? 0) + producto.cantidad;
    this.#items.set(producto.id, { ...producto, cantidad });
  }

  subtotal() {
    return aImporte(this.#subtotalCentavos());
  }

  #subtotalCentavos() {
    let centavos = 0;
    for (const { precio, cantidad } of this.#items.values()) {
      centavos += aCentavos(precio) * cantidad;
    }
    return centavos;
  }

  aplicarDescuento(porcentaje) {
    if (!esDescuentoValido(porcentaje)) {
      throw new Error('El descuento debe estar entre 0 y 100');
    }
    this.#descuento = porcentaje;
  }

  total() {
    return aImporte(descontar(this.#subtotalCentavos(), this.#descuento));
  }

  actualizarCantidad(id, cantidad) {
    const item = this.#items.get(id);
    if (!item) {
      throw new Error(`Producto no encontrado: ${id}`);
    }
    if (!esCantidadValida(cantidad)) {
      throw new Error('La cantidad debe ser un entero mayor que 0');
    }
    item.cantidad = cantidad;
  }

  eliminarProducto(id) {
    if (!this.#items.has(id)) {
      throw new Error(`Producto no encontrado: ${id}`);
    }
    this.#items.delete(id);
  }

  obtenerItems() {
    return [...this.#items.values()].map((item) => ({ ...item }));
  }
}
