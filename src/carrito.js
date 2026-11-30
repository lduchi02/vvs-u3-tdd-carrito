export class Carrito {
  constructor() {
    this.items = [];
  }

  agregarProducto(producto) {
    if (!Number.isInteger(producto.cantidad) || producto.cantidad <= 0) {
      throw new Error('La cantidad debe ser un entero mayor que 0');
    }
    const existente = this.items.find((i) => i.id === producto.id);
    if (existente) {
      existente.cantidad += producto.cantidad;
    } else {
      this.items.push({ ...producto });
    }
  }

  obtenerItems() {
    return this.items.map((i) => ({ ...i }));
  }
}
