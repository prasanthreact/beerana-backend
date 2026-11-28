const express = require('express');
const expressWs = require('express-ws');
const logger = require('morgan');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const { createClient } = require('redis');
const { RedisStore } = require('connect-redis');
const helmet = require('helmet');
const hash = require('./v1/funs/func.js');
const DB = require('./v1/funs/class/db.js');

const app = express();
expressWs(app);

const db = new DB();
const redisClient = createClient();
redisClient.on('error', (error) => console.error('Redis client error:', error));

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: false }));
app.use(logger('dev'));
app.use(cookieParser());
app.use(session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET || 'nsks83j8du3jsjs',
  saveUninitialized: true,
  resave: false
}));

let clients = [];

const broadcast = (message, recipients = clients) => {
  for (const client of recipients) {
    if (client.readyState === client.OPEN) {
      client.send(JSON.stringify(message));
    }
  }
};

app.ws('/chat/:id', async (ws, req) => {
  try {
    const user = await db.schema('UserTb').findOne({ user_key: req.params.id }).exec();
    if (!user) return;

    req.session = {
      auth_key: req.params.id,
      user_name: user.user_first_name,
      user_email: user.user_email,
      user_id: user._id,
      user_role: user.user_role,
      conn_id: hash.enc((Math.round(Math.random() * Date.now()) + user._id).toString())
    };
    ws.session = req.session;
    clients.push(ws);
    broadcast({ clients: clients.map((client) => client.session), event: 'live' });
  } catch (error) {
    console.error('Failed to authenticate WebSocket connection:', error);
    ws.close();
    return;
  }

  ws.onmessage = async (message) => {
    if (!req.session || Object.entries(req.session).length === 0) return;

    try {
      const data = JSON.parse(message.data);

      switch (data.event) {
        case 'live':
          broadcast(
            { clients: clients.map((client) => client.session), event: 'live' },
            clients.filter((client) => client.session.user_id)
          );
          break;
        case 'new_group': {
          const chat = await db.schema('ChatTb')
            .findById(data.chat._id)
            .populate({ path: 'user_list', select: 'user_first_name user_mobile user_email user_color' })
            .exec();
          if (!chat) break;

          const recipients = clients.filter((client) =>
            client.session.user_id &&
            chat.user_list.some((user) => user._id.toString() === client.session.user_id.toString())
          );
          broadcast({ ...data, chat: chat.toObject() }, recipients);
          break;
        }
        case 'notification': {
          const recipients = data.user_id
            ? clients.filter((client) => client.session.user_id?.toString() === data.user_id.toString())
            : clients;
          broadcast(data, recipients);
          break;
        }
        default: {
          const userId = req.session.user_id;
          if (data.chat_id) {
            const chat = await db.schema('ChatTb')
              .findOne({ _id: data.chat_id, user_list: { $in: [userId] } })
              .select('user_list')
              .exec();
            if (!chat) break;

            await db.schema('MsgTb').create({
              user_id: data.user_id,
              msg: data.msg,
              chat_id: data.chat_id
            });
            const recipients = clients.filter((client) =>
              client.session.user_id &&
              chat.user_list.some((id) => id.toString() === client.session.user_id.toString())
            );
            broadcast(data, recipients);
            break;
          }

          const userList = [data.to_id, ws.session.user_id];
          const chat = await db.schema('ChatTb').create({
            user_list: userList,
            chat_type: 1,
            chat_admin: data.user_id
          });
          const messageDocument = await db.schema('MsgTb').create({
            user_id: data.user_id,
            msg: data.msg,
            chat_id: chat._id
          });
          const populatedChat = await db.schema('ChatTb')
            .findById(chat._id)
            .populate({ path: 'user_list', select: 'user_first_name user_mobile user_email' })
            .exec();
          const recipients = clients.filter((client) =>
            userList.some((id) => id.toString() === client.session.user_id?.toString())
          );
          broadcast({ ...messageDocument.toObject(), new_chat: true, chat: populatedChat }, recipients);
          break;
        }
      }
    } catch (error) {
      console.error('Failed to process WebSocket message:', error);
    }
  };

  ws.onclose = async () => {
    const userId = ws.session.user_id;
    clients = clients.filter((client) => client.session.conn_id !== req.session.conn_id);

    if (clients.some((client) => client.session.user_id?.toString() === userId.toString())) return;

    try {
      const chat = await db.schema('ChatTb')
        .findOne({ user_list: { $in: [userId] } })
        .select('user_list')
        .exec();
      if (!chat) return;

      const recipients = clients.filter((client) =>
        client.session.user_id &&
        chat.user_list.some((id) => id.toString() === client.session.user_id.toString())
      );
      broadcast({ ...ws.session, event: 'status' }, recipients);
    } catch (error) {
      console.error('Failed to update WebSocket presence:', error);
    } finally {
      req.session = {};
    }
  };
});

Promise.all([db.connect, redisClient.connect()])
  .then(() => app.listen(3000))
  .catch((error) => {
    console.error('Failed to start WebSocket server:', error);
    process.exitCode = 1;
  });
