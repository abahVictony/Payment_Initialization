const mongoose = require('mongoose')

const URI = process.env.MONGODB_URI

mongoose.connect(URI)
.then(()=>{
    console.log(`Connection to server Established Successfully`);
})
.catch((error)=>{
    console.log(`Failed to connect to server`, error.message);
})