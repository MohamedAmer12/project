const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Message = require('./models/Message');

const initSocket = (server) => {
  const io = new Server(server, { cors: { origin: '*' } });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication token missing'));
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket Connected: ${socket.id} (User: ${socket.user.id})`);

    socket.on('joinRoom', (eventId) => {
      socket.join(eventId);
    });

    socket.on('sendAnnouncement', async ({ eventId, content }) => {
      if (socket.user.role !== 'admin') {
        return socket.emit('error', 'Only admins can post announcements');
      }

      const msg = await Message.create({
        event: eventId,
        sender: socket.user.id,
        content,
      });

      io.to(eventId).emit('announcement', {
        id: msg._id,
        content: msg.content,
        sender: socket.user.id,
        createdAt: msg.createdAt,
      });
    });

    socket.on('disconnect', () => {
      console.log(`Socket Disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = initSocket;