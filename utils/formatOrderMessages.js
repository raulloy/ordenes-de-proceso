import { parseDescripcionToTabla } from './parseDescripcion.js';

export function formatOrderMessage(order) {
  const id = order.id_orden ?? '';
  const fecha = order.fecha ?? '';
  const cliente = order.cliente ?? '';
  const cantidad = order.cantidad ?? '';
  const descripcionRaw = order.descripcion ?? '';
  const precio = order.precio_unitario ?? '';
  const total = order.total ?? '';
  const oc = order.oc ?? '';

  const tabla = parseDescripcionToTabla(descripcionRaw);

  return `📣 *Nueva Orden*
🆔 *Orden:* ${id}
🗓️ *Fecha:* ${fecha}
👤 *Cliente:* ${cliente}

📦 *Cantidad:* ${cantidad}
🧾 *Detalle:*
${tabla}

💰 *Precio unitario:* ${precio}
💵 *Total:* ${total}
📄 *OC:* ${oc || '-'}`;
}
