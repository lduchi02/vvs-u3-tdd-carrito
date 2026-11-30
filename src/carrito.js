import { esCantidadValida, esDescuentoValido } from './validaciones.js';
import { aCentavos, aImporte, descontar } from './dinero.js';

export class Carrito {
  // Campo privado: el estado solo cambia a través de la API pública (encapsulación).
  // Map conserva el orden de inserción y da búsqueda O(1) por id.
  #items = new Map();
  #descuento = 0;

  agregarProducto(producto) {
    this.#exigirCantidad(producto.cantidad);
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
    const item = this.#buscar(id);
    this.#exigirCantidad(cantidad);
    item.cantidad = cantidad;
  }

  eliminarProducto(id) {
    this.#buscar(id);
    this.#items.delete(id);
  }

  // --- auxiliares privados (eliminan duplicación detectada en GREEN) ---
  #buscar(id) {
    const item = this.#items.get(id);
    if (!item) throw new Error(`Producto no encontrado: ${id}`);
    return item;
  }

  #exigirCantidad(cantidad) {
    if (!esCantidadValida(cantidad)) {
      throw new Error('La cantidad debe ser un entero mayor que 0');
    }
  }

  obtenerItems() {
    return [...this.#items.values()].map((item) => ({ ...item }));
  }
}
