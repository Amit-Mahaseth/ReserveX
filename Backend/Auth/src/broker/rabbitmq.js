import amqp from 'amqplib'
import config from '../config/config.js'
let channel,connection 

export default async function ConnectToRabbitMQ() {

    try{
        if (!config.RABBITMQ_URI) {
          throw new Error('RABBITMQ_URI is not defined in environment variables')
        }
        connection=await amqp.connect(config.RABBITMQ_URI)
        connection.on('error',(err)=>{
            console.error('RabbitMQ connection error:',err.message)
        }   )
    connection.on('close', () => {
      console.log('RabbitMQ Connection Closed')
      connection = null
      channel = null
    })
    channel=await connection.createChannel()

    channel.on('error', (error) => {
      console.error('RabbitMQ Channel Error:', error.message)
    })

    channel.on('close', () => {
      console.log('RabbitMQ Channel Closed')
      channel = null
    })
    console.log('Connected to RabbitMQ')
    }catch(error){
      console.error('RabbitMQ Connection Failed:', error.message)
      connection = null
      channel = null
      throw error
    }
}

export async function publishToQueue(queueName, message) {
  if(!channel) {
    throw new Error('RabbitMQ channel is not established')
  }
  try {
    await channel.assertQueue(queueName, { durable: true });
    await channel.sendToQueue(queueName, Buffer.from(JSON.stringify(message)));
      console.log(`Message published to queue ${queueName}:`, message);
  }catch (error) {
    console.error('Failed to publish message to queue:', error.message)
    throw error
  }
}

export async function SubscribeToQueue(queueName, callback) {
  if(!channel) {
    throw new Error('RabbitMQ channel is not established')
  }
  try {
    await channel.assertQueue(queueName, { durable: true });
    await channel.consume(queueName, async (msg) => {
      if(!msg) return;
      if (msg !== null) {
        const messageContent = JSON.parse(msg.content.toString());
        await callback(messageContent);
        channel.ack(msg);
      }
    });
  }catch (error) {
    console.error('Failed to assert queue:', error.message)
    channel.nack(msg, false, true); // Requeue the message
    throw error
  }
}   