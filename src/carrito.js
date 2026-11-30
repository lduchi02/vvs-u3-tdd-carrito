import { esCantidadValida, esDescuentoValido } from './validaciones.js';
import { aCentavos, aImporte, descontar } from './dinero.js';
import { ErrorCarrito } from './errores.js';

const mostrar = (valor) => (typeof valor === 'string' ? JSON.stringify(valor) : String(valor));

export class Carrito {
  // Campo privado: el estado solo cambia a través de la API pública (encapsulación).
  // Map conserva el orden de inserción y da búsqueda O(1) por id.
  #items = new Map();
  #descuento = 0;

  agregarProducto(producto) {
    const { id, nombre, precio, cantidad } = producto;
    if (typeof id !== 'string' || id.trim() === '') {
      throw new ErrorCarrito('ID_INVALIDO', 'id', `El id debe ser un texto no vacío (recibido: ${mostrar(id)})`);
    }
    if (typeof nombre !== 'string' || nombre.trim() === '') {
      throw new ErrorCarrito('NOMBRE_INVALIDO', 'nombre', `El nombre debe ser un texto no vacío (recibido: ${mostrar(nombre)})`);
    }
    if (typeof precio !== 'number' || !Number.isFinite(precio) || precio < 0) {
      throw new ErrorCarrito('PRECIO_INVALIDO', 'precio', `El precio debe ser un número finito mayor o igual a 0 (recibido: ${mostrar(precio)})`);
    }
    this.#exigirCantidad(cantidad);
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
    if (!esDescuentoValido(porcentaje)) {
      throw new ErrorCarrito('DESCUENTO_INVALIDO', 'descuento', `El descuento debe ser un número entre 0 y 100 (recibido: ${mostrar(porcentaje)})`);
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

  // --- auxiliares privados ---
  #buscar(id) {
    const item = this.#items.get(id);
    if (!item) {
      throw new ErrorCarrito('PRODUCTO_NO_ENCONTRADO', 'id', `Producto no encontrado: ${mostrar(id)}`);
    }
    return item;
  }

  #exigirCantidad(cantidad) {
    if (!esCantidadValida(cantidad)) {
      throw new ErrorCarrito('CANTIDAD_INVALIDA', 'cantidad', `La cantidad debe ser un entero mayor que 0 (recibido: ${mostrar(cantidad)})`);
    }
  }

  obtenerItems() {
    return [...this.#items.values()].map((item) => ({ ...item }));
  }
}
