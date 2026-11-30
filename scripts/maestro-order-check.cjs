// Consulta pontual, sem guardar o pedido nem imprimir dados do cliente.
const {orderShape}=require('../lib/maestro.cjs')
orderShape(process.env.MAESTRO_SAMPLE_ORDER).then(shape=>{
  console.log('MAESTRO ORDER',JSON.stringify(shape))
}).catch(error=>{
  console.log('MAESTRO ORDER',error.message,error.upstream||0)
  process.exitCode=1
})
