require('dotenv').config()
require('./database/database')


const express = require('express')
const PORT = process.env.PORT || 3000
const paymentRouter = require('./routes/paymentRouter')
const productRouter = require('./routes/productRouter')

const app = express()

app.use(express.json())

app.use(paymentRouter)
app.use(productRouter)



app.listen(PORT, ()=>{
    console.log(`Server is running at PORT: ${PORT}`);
})