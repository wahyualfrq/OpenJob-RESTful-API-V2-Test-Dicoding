const amqp = require('amqplib');
require('dotenv').config();

const ProducerService = {
  sendMessage: async (queue, message) => {
    try {
      const url = process.env.AMQP_URL || `amqp://${process.env.RABBITMQ_USER}:${process.env.RABBITMQ_PASSWORD}@${process.env.RABBITMQ_HOST}:${process.env.RABBITMQ_PORT}`;
      const connection = await amqp.connect(url);
      const channel = await connection.createChannel();
      
      await channel.assertQueue(queue, {
        durable: true,
      });

      channel.sendToQueue(queue, Buffer.from(message));

      setTimeout(() => {
        connection.close();
      }, 1000);
    } catch (error) {
      console.error('Failed to send message to RabbitMQ', error);
    }
  },
};

module.exports = ProducerService;
