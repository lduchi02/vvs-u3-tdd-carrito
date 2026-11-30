import { exigir } from './validaciones.js';
import { aCentavos, aImporte, descontar } from './dinero.js';
import { ErrorCarrito, mostrar } from './errores.js';

export class Carrito {
  // Campo privado: el estado solo cambia a través de la API pública (encapsulación).
  // Map conserva el orden de inserción y da búsqueda O(1) por id.
  #items = new Map();
  #descuento = 0;

  agregarProducto(producto) {
    const { id, nombre, precio, cantidad } = producto;
    // Se valida todo ANTES de modificar el estado (atomicidad, CP-35).
    exigir('id', id);
    exigir('nombre', nombre);
    exigir('precio', precio);
    exigir('cantidad', cantidad);
    const existente = this.#items.get(id);
    if (existente && existente.precio !== precio) {
      throw new ErrorCarrito('PRODUCTO_CONFLICTO', 'precio', `El producto ${id} ya está en el carrito con precio ${existente.precio} (recibido: ${precio})`);
    }
    this.#items.set(id, { id, nombre, precio, cantidad: (existente?.cantidad ?? 0) + cantidad });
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
    this.#descuento = exigir('descuento', porcentaje);
  }

  total() {
    return aImporte(descontar(this.#subtotalCentavos(), this.#descuento));
  }

  actualizarCantidad(id, cantidad) {
    const item = this.#buscar(id);
    item.cantidad = exigir('cantidad', cantidad);
  }

  eliminarProducto(id) {
    this.#buscar(id);
    this.#items.delete(id);
  }

  // --- auxiliares privados ---
  #buscar(id) {
    const item = this.#items.get(id);
    if (!item) {
      throw new ErrorCarrito('PRODUCTO_NO_ENCONTRADO', 'id', `Producto no encontrado: ${mostrar(id)}`);
    }
    return item;
  }

  obtenerItems() {
    return [...this.#items.values()].map((item) => ({ ...item }));
  }
}
