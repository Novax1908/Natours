const express=require('express');
const morgan=require('morgan');
const path=require('path');
//importing this for controlling the rate of the signup attempts made from an id
const rateLimit=require('express-rate-limit');
//Getting the cookie
const cookieParser=require('cookie-parser');

// for NOSQL query sanitization
const mongoSanitize=require('express-mongo-sanitize');
// const xss=require('xss-clean');

// For preventing parameter pollution
const hpp=require('hpp');
const AppError=require('../utils/appError')
const globalErrorHandler=require('../controller/errorController')
const helmet=require('helmet');

//@exp These contains the Routers
const tourRouter=require("../Routes/TourRoutes");
const userRouter=require("../Routes/UserRoutes");
const reviewRouter=require('../Routes/reviewRoutes');
//for PUG 
const viewRouter=require('../Routes/viewRoutes');
const app=express();
app.use(express.json( {limit:'10kb'}));
app.use(express.urlencoded({
	extended:true,
	limit:'10kb'
}))
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '..', 'public')));

//! Here we are setting up the pug for the representation
app.set('view engine','pug');
app.set('views', path.join(__dirname, '..', 'views'));

// Data Sanitization again NOSql query injection
app.use(mongoSanitize());

//Data sanitization against XSS
// app.use(xss());

//Preventing parameter pollution
app.use(hpp({
		whitelist:["duration","ratingAverage","ratingQuantity","maxGroupSize","difficulty","price"]
}));

//  1> GLOBAL MIDDLEWEARS
app.use(morgan('dev'));
app.use(helmet());// Allow WebSocket connection for Parcel HMR during development
// after app.use(helmet()); but before your routes
const cspDirectives = {
	defaultSrc: ["'self'"],
	// allow Google Fonts CSS + inline styles (inline often used by some libs)
	styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
	// allow Google Fonts font files
	fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
	// allow XHR/fetch back to same origin
	connectSrc: ["'self'"]
};

// enable HMR WebSocket only in development
if (process.env.NODE_ENV === 'development') {
	cspDirectives.connectSrc.push("ws://127.0.0.1:52379");
}

app.use(
	helmet.contentSecurityPolicy({
		directives: cspDirectives
	})
);


app.use((req,res,next) => {
		//console.log(req.headers);
		console.log(req.cookies);
		next();
})

//@exp Making a limiter for controlling the rate 
const limiter=rateLimit({
		max:100,// its the limit
		windowMs:60*60*1000,
		message:' Too many attempt !! Try after one hour!'
})
app.use('/api',limiter)

//      2>ROUTER HANDLERS


// instead of making changes in all like get post and all ,
//better we can make route which will take care of it
	

//app.get("/api/v1/tours",getAllRoutes);
//app.post('/api/v1/tours',postAllRoutes);
//app.get("/api/v1/tours/:id",getEndPoints)
//app.patch("/api/v1/tours/:id",patchAllRoutes);

//todo Implementing PUG
		//This has gone to the viewRoutes file
//todo    3> ROUTE
app.use("/api/v1/tours",tourRouter);
app.use("/api/v1/users",userRouter);
app.use('/api/v1/reviews',reviewRouter);
app.use("/",viewRouter);

// making new custom router 

//---------agar koi issue aae to in app.use ko neeche le aana 
//         ,dono walo ko



//MAKING CUSTOM ROUTER FOR USERS

//-----------WRITING FOR ALL THE ROUTES WHICH ARE NOT DEFINED
app.use('*',(req,res,next) => {
		//res.status(404).json( {
		//    status:'Fail',
		//    message:` Cant find ${req.originalUrl} on this sever`
		//})

		const err=new Error(` Cant find ${req.originalUrl} on this server `);
		//!err.status="fail";
		// !err.statusCode=404;
		next(new AppError(`Cant find ${req.originalUrl} on this sever`,404));
})
process.on('uncaughtException',err =>{
		console.log("Uncaught EXception");
		console.log("This is the full error",err);
		console.log(err.name,err.message);
		server.close(()=>{
				process.exit(1);
		})
});

//------------MAKING A GLOBAL ERROR HANDING MIDDLEWARE---------
app.use(globalErrorHandler);

module.exports=app;