import amqp from 'amqplib'
import config from '../config/config.js'
let channel,connection 

export default async function ConnectToRabbitMQ() {

    try{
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
    }catch(error){
         console.error('RabbitMQ Connection Failed:', error.message)
    connection = null
    channel = null
    throw error
    }
}

