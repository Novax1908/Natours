
const AppError = require("../utils/appError");


//? 1)Making function for CastError
const handleCastErrorDB=(err) => {
    //here path and value are two field in the json
    const message=`Invalid ${err.path}: ${err.value}.`;
    return new AppError(message,400);
}

//? 2)MAking a function for Duplication of Unique Field
const handleDuplicateFieldsDB=(err) => {
    const value=err.message.match(/(["'])(\\?.)*?\1/)[0];
    console.log(value);
    const message=`Duplicate field value ${value}. Please Choose another value`;
    new AppError(message,400);
}

//? Making function for JWT token error
const handleJWTError=(err) =>{
    new AppError("Token Error",401);
}

const sendErrorDev=(req,res,err) =>{
    if (req.originalUrl.startsWith('/api')){
        return res.status(err.statusCode).json({
            status:err.status,
            error:err,
            message:err.message,
            stack:err.stack
        });
    }
    console.error("ERROR IS:", err);
    return res.status(err.statusCode).render('error', {
        title: "Something is not correct",
        msg: err.message
    });
}

const sendErrorProd=(err,res,req) => {
    if (req.originalUrl.startsWith('/api')){
        // A) Operational,trusted error: send message to client
        if (err.isOperational){
            console.error("ERROR IS:", err.message);
            return res.status(err.statusCode).json({
                status:err.status,
                message:err.message
            });
        }
        // B) Programming or other unknown error: dont leak error details
        // 1) Log error
        console.error("ERROR IS:", err);
        // 2) Send generic message
        return res.status(err.statusCode).render('error',{
            title:"Something is not correct",
            message:err.message
        })
    }

    
}

//! THIS IS GLOBAL ERROR MIDDLEWARE HANDELER
module.exports=(err,req,res,next) => {
    err.statusCode=err.statusCode || 500;
    err.status=err.status || "error";

    // res.status(err.statusCode).json( {
    //     status:err.status,
    //     message:err.message
    // })


    if(process.env.NODE_ENV === 'development'){
    //    res.status(err.statusCode).json({
    //        status:err.status,
    //        error:err,
    //        message:err.message,
    //        stack:err.stack
    //    });
        sendErrorDev(req,res,err);
    }
    else if(process.env.NODE_ENV === 'production'){
    //    res.status(err.statusCode).json({
    //        status:err.status,
    //        message:err.message
    //    });

        //* 1) ---------- _id error------------
        let error={...err};// making a shallow copy
        
        error.message = err.message;
        error.name = err.name;
        error.path = err.path;
        error.value = err.value;
        error.code=err.code;

        if (error.name==='CastError'){
            error=handleCastErrorDB(error);
        }  
        
        //* 2) ---------Unique Name----------- 
        if(error.code===11000){
            error=handleDuplicateFieldsDB(error);
        }

        //* 3) --------Entering the wrong token--------------
        if (error.name==='JsonWebTokenError'){
            error=handleJWTError(error);
        }

        sendErrorProd(error,res,req);
    }
};