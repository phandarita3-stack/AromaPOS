import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { query } from '../config/db.js';
import { timingSafeTokenEquals, verifyAuthToken } from '../middleware/auth.js';

let ioInstance = null;

export function orderRoomName(orderId) {
  return `order:${orderId}`;
}

export function driverRoomName(driverId) {
  return `driver:${driverId}`;
}

export const ADMIN_ROOM = 'admin:live';

export function initSocketServer(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.corsOrigins,
      methods: ['GET', 'POST', 'PATCH', 'PUT'],
      credentials: true
    },
    pingInterval: 15000,
    pingTimeout: 10000
  });

  ioInstance.on('connection', (socket) => {
    // Customer joins a single order room after verifying the order tracking token
    socket.on('customer:join_order', async ({ orderId, token }, ack) => {
      try {
        if (!orderId || !token) {
          ack?.({ ok: false, error: 'orderId and token are required' });
          return;
        }

        const result = await query(
          `SELECT id, tracking_token, status FROM orders WHERE id = $1 LIMIT 1`,
          [orderId]
        );

        if (result.rowCount === 0) {
          ack?.({ ok: false, error: 'Order not found' });
          return;
        }

        const order = result.rows[0];
        if (!timingSafeTokenEquals(order.tracking_token, token)) {
          ack?.({ ok: false, error: 'Invalid tracking token' });
          return;
        }

        if (order.status === 'DELIVERED') {
          ack?.({ ok: true, status: 'DELIVERED', trackingStopped: true });
          return;
        }

        const room = orderRoomName(order.id);
        await socket.join(room);
        ack?.({ ok: true, room, status: order.status, trackingStopped: false });
      } catch (err) {
        console.error('[Socket.IO] customer:join_order failed:', err.message);
        ack?.({ ok: false, error: 'Failed to join order tracking room' });
      }
    });

    socket.on('customer:leave_order', async ({ orderId }) => {
      if (orderId) {
        await socket.leave(orderRoomName(orderId));
      }
    });

    // Admin joins live fleet room using JWT
    socket.on('admin:join', async ({ token }, ack) => {
      try {
        const decoded = verifyAuthToken(token);
        if (decoded.role !== 'ADMIN') {
          ack?.({ ok: false, error: 'Admin role required' });
          return;
        }
        await socket.join(ADMIN_ROOM);
        ack?.({ ok: true });
      } catch {
        ack?.({ ok: false, error: 'Invalid admin token' });
      }
    });

    // Driver joins personal room to receive newly assigned orders in real time
    socket.on('driver:join', async ({ token }, ack) => {
      try {
        const decoded = verifyAuthToken(token);
        if (decoded.role !== 'DRIVER') {
          ack?.({ ok: false, error: 'Driver role required' });
          return;
        }
        await socket.join(driverRoomName(decoded.sub));
        ack?.({ ok: true, driverId: decoded.sub });
      } catch {
        ack?.({ ok: false, error: 'Invalid driver token' });
      }
    });
  });

  return ioInstance;
}

export function getIo() {
  return ioInstance;
}

export function broadcastOrderLocation(orderId, payload) {
  if (!ioInstance) return;
  ioInstance.to(orderRoomName(orderId)).emit('driver:location', payload);
}

export function broadcastAdminDriverLocation(payload) {
  if (!ioInstance) return;
  ioInstance.to(ADMIN_ROOM).emit('admin:driver_location', payload);
}

export function broadcastOrderStatus(orderId, payload) {
  if (!ioInstance) return;
  ioInstance.to(orderRoomName(orderId)).emit('order:status', payload);
  ioInstance.to(ADMIN_ROOM).emit('admin:order_updated', payload);

  if (payload.status === 'DELIVERED') {
    // Immediately evacuate all customer sockets from this order room to stop tracking
    ioInstance.in(orderRoomName(orderId)).socketsLeave(orderRoomName(orderId));
  }
}

export function notifyDriverOrderAssigned(driverId, payload) {
  if (!ioInstance) return;
  if (driverId) {
    ioInstance.to(driverRoomName(driverId)).emit('driver:order_assigned', payload);
  }
  ioInstance.to(ADMIN_ROOM).emit('admin:order_updated', payload);
}
