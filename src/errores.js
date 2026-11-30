/** Error de dominio del carrito: código estable + campo + mensaje en español. */
export class ErrorCarrito extends Error {
  constructor(codigo, campo, mensaje) {
    super(mensaje);
    this.name = 'ErrorCarrito';
    this.codigo = codigo;
    this.campo = campo;
  }
}

/** Representa el valor recibido en los mensajes: los textos van entre comillas. */
export const mostrar = (valor) => (typeof valor === 'string' ? JSON.stringify(valor) : String(valor));
