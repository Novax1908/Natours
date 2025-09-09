const dotenv=require('dotenv');
dotenv.config({path:"./config.env"}); 

//? THis is used for uncaught exception
process.on('uncaughtException',err =>{
    console.log("Uncaught EXception");
    console.log("This is the full error",err);
    console.log(err.name,err.message);
    process.exit(1);
    
})
const mongoose=require('mongoose');
const app=require('../js_files/Refactor_route');
const DB=process.env.DATABASE.replace('<PASSWORD>',process.env.DATABASE_PASSWORD);

mongoose.connect(DB, {
    useNewUrlParser:true,
    useCreateIndex:true,
    useFindAndModify:false,
    useUnifiedTopology:false
}).then(() => {
    console.log("db connection successful");
})
    

const port=3000;
const server=app.listen(port,() => {
    console.log(`Listening to the port ${port}`);
});

process.on('unhandledRejection',err => {
    console.log("----------------------from here--------------");
    
    console.log(err.name,err.message);
    console.log("Unhandeled REjection");
    server.close();
    process.exit(1);
})


