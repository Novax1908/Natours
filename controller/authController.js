const jwt=require('jsonwebtoken');
const User=require('../model/user_model');
const catchAsync=require('../utils/catchAsynch');
const AppError = require('../utils/appError');
const {promisify}=require('util');
const Email=require('../utils/email');
const crypto=require('crypto'); //This is for the comparision of web token for reseting the password

//? Here we are creating a function for the token creation
const signToken= id =>{
    //console.log("JWT_SECRET:", process.env.JWT_SECRET);
    //console.log("JWT_EXPIRES_IN:", process.env.JWT_EXPIRES_IN);
    return jwt.sign({id:id},process.env.JWT_SECRET,
        {expiresIn:process.env.JWT_EXPIRES_IN})
}

//? Here we are making a function for that res.status().json({}) function
const createSendToken=(user,statusCode,res) =>{
    const token=signToken(user._id);

    //Here we are writing code for COOKIE
    // jwt->name of the cookie,token ->data we have to send,rest is the options we have to send
    //? for cookie handline
    const cookieOptions={
        expires:new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES_IN*24*60*60*1000),
        //secure:true,//will send only when using https
        httpOnly:true //Receive cookie and store it and send it along every query
    }

    //if(process.env.NODE_ENV === 'production'){
    //    cookieOptions.secure=true;
    //}

    res.cookie('jwt',token,cookieOptions);

    // for the security features ,removing the password from the output
    //user.password=undefined;
    //user.passwordConfirm=undefined;
    res.status(statusCode).json({
        status:"success",
        token,
        data:{
            user
        }
    })
}

//todo ----------LOGOOUT FUNCTION----------------
exports.logout=(req,res) =>{ 
    res.cookie('jwt','loggedout',{ // here loggedout is a dummmy data
        expires:new Date(Date.now()+ 10*1000),
        httpOnly:true
    });
    res.status(200).json({
        status:'success'
    });
}

//todo ----------------------SIGNUP FUNCTION--------------------
exports.signup=catchAsync(async(req,res,next) =>{
    //console.log(req.body);
    
    const newUser=await User.create(req.body);
    const url=`${req.protocol}://${req.get('host')}/me`;
    console.log(url);
    
    await new Email(newUser,url).sendWelcome();
    //!Here we are going to LOG_IN the new user as soon as he SIGNUP
    const token=signToken(newUser._id);
    
    createSendToken(newUser,201,res);
    // res.status(201).json({
    //     status:"Success",
    //     token,
    //     data:{
    //         user:newUser
    //     }
    // });
});

//Todo ----------------------LOGIN FUNCTION--------------------

exports.login=catchAsync(async( req,res,next) =>{
    //const email=req.body.email;
    //here if variable name and field name is same then we can remove fieldName by enclosing it in square bracket
    const {email,password}=req.body 
    // 1)Check if email and password exist
    if(!email || !password){
        return  next(new AppError("Please Provide Email and Password",400));
    }
    // 2) Check if user exist and password is correct
    const user=await User.findOne({email:email}).select('+password') // here we are using select to choose an additional field 
    // and since we have removed password so we are selecting it using this
    console.log(user);
    
    //checking of the password
    if(!user || !(await user.correctPassword(password,user.password))){
        return next(new AppError("Wrong Credential",401));
    }
    // 3) If everything is correct then send the token to the client
    const token=signToken(user._id);

    createSendToken(user,200,res);
    // res.status(200).json({
    //     status:"success",
    //     token
    // })
})

//! Protecting the Route by checking the correctness of the JWT token
exports.protect=catchAsync(async (req,res,next) => {
    
    let token;
    // 1)Getting the token and check if it exists
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        token=req.headers.authorization.split(' ')[1];
        //console.log("Received is:",token);
    }
    //* Here we are implementing the usage of cookie in login
    else if(req.cookies.jwt){
        token=req.cookies.jwt;
    }

    console.log(token);
    if(!token){
        next(new AppError("You are not loged in!! So please log in to get access",401))
    };
    // 2)Validation of the token'
    //here token contains the payload + signature + payload , so from payload +header it calculates a new signature and checks wiht what we have sended
    const decoded=await promisify(jwt.verify)(token,process.env.JWT_SECRET);
    console.log("-----------------------------------------------");
    console.log("DECODED IS:",decoded);

    // 3)Check if user still exists
         //what if user changes pass after providing token or deletes its data after providing the data then we have to manage that
         //like after pass change old token should be useless and shoulnt give users info
    const freshUser=await User.findById(decoded.id);
    if(!freshUser){
        return next(new AppError("Token no longer exist",401));
    }
    // 4)User Changed password after token is issued
    //*code from here will go to user model
    if(freshUser.changedPasswordAfter(decoded.iat)){
        return next(new AppError("User recently changed password.Please log in again!!"));
    }

    //Grant access to protected route
    req.user=freshUser;
    res.locals.user=freshUser;
    next();
})

//! This is the function for checking logedIn user and appropriate buttons to it
exports.LogedIn=async (req,res,next) => {
    
    if(req.cookies.jwt){
        try{
        // 2)Validation of the token'
            //here token contains the payload + signature + payload , so from payload +header it calculates a new signature and checks wiht what we have sended
            const decoded=await promisify(jwt.verify)(req.cookies.jwt,process.env.JWT_SECRET);

        // 3)Check if user still exists
                //what if user changes pass after providing token or deletes its data after providing the data then we have to manage that
                    //like after pass change old token should be useless and shoulnt give users info
            const freshUser=await User.findById(decoded.id); // here freshUser constain the data of the User--> found by to decoded.id
            if(!freshUser){
                return next();
            }

            // 4)User Changed password after token is issued
            //*code from here will go to user model
            if(freshUser.changedPasswordAfter(decoded.iat)){
                return next();
            }
            //Grant access to protected route or THERE IS A LOGGED IN USER
            res.locals.user=freshUser;
            return next();
        }
        catch(err){
            return next();
        }
        
    }
    next(); // if there is no cookie then no user 
}

//! Here we are giving the authoritization to the user
// (..roles) ----> this will create a array of all the arguements that we have specified or vo pichle function me names daale the vo issme aa jayenge
exports.restrictTo=(...roles) =>{
    return (req,res,next)=>{
        if(!roles.includes(req.user.role)){
            return next(new AppError("You dont have the permission to perform this action"));

        }
        next();
    };
}

//Forgetting password ---> here 1)If user sends a post request to route only with his email address then it creates a reset token
exports.forgotPassword=catchAsync(async(req,res,next) => {
    // 1) Get user based on posted email
    const user=await User.findOne({email:req.body.email});
    if(!user){
        return next(new AppError("user not found",404));
    }
    // 2) Generate the random token
    //* this code is going to UserModel
    const resetToken=user.createPasswordResetToken();
    await user.save({validateBeforeSave:false});//* here {validateBeforeSave:false} ---> its used because to not give the required fields in module
    // 3) Send it to users email
    const resetUrl=`${req.protocol}://${req.get('host')}/api/v1/users/reset_password/${resetToken}`;
    const message=`Forgot your password?? Submit a PATCH request with your new password and passwordConfirm to ${resetUrl}`;
    
    try{
        // await sendEmail({
        //     email:user.email,
        //     subject:"password reset token",
        //     message
        // });
        res.status(200).json({
            status:"success",
            message:"token sent to email"
        });
    }
    catch(err){
        user.PasswordResetToken=undefined;
        user.passwordResetDate=undefined
        await user.save({validateBeforeSave:false});
        return next(new AppError("Cannot send the email to the user and line 175 in auth",500));
    }
});


exports.resetPassword=catchAsync(async(req,res,next) => {
    // 1) Get the user based on the token 
    const hashedToken=crypto
    .createHash('sha256')
    .update(req.params.token)
    .digest('hex');
    
    //* here we have nothing other than this token to find the user so we will query and find this user
    //*It searches the database (MongoDB) for a user whose passwordResetToken field matches the given hashedToken.
    
    const user=await User.findOne({
        passwordResetToken:hashedToken,
        passwordResetDate:{$gt:Date.now()}
    });
    //here if the passwordResetToken is not found or passwordResetDate is less than Date.now() then it wont return the user 

    // 2) If the token has not expired and user is there then change the pasword
    if(!user){
        return next(new AppError("Token is invalid or expired",400));
    }
    user.password=req.body.password;
    user.passwordConfirm=req.body.passwordConfirm;
    user.PasswordResetToken=undefined;
    user.passwordResetDate=undefined;
    await user.save();

    // 3)Update the changedPasswordAt property for the user
      //* We are going to this in user_model using middleware
    // 4) Log the user in and send JWT
    createSendToken(user,200,res);
    // const token=signToken(user._id);
    // res.status(200).json({
    //     status:"success",
    //     token
    // })
});

//! lecture -138
//here we are implementing the change of user password ,without forgetting password and reseting it
exports.updatePassword=catchAsync( async (req,res,next) => {
    // 1) Get user from the collection
  // 1) Get user from collection
    const user = await User.findById(req.user.id).select("+password");

    // 2) Check if posted current password is correct
    if (!await user.correctPassword(req.body.password, user.password)) {
      return next(new AppError("Your current password is incorrect", 401));
    }

    // 3) Update password
    user.password = req.body.newPassword;
    user.passwordConfirm = req.body.passwordConfirm;

    await user.save(); // run validators, hash password, etc.

    // 4) Log user in and send JWT
    createSendToken(user, 200, res);


    // res.status(200).json({
    //     status:"success",
    //     token
    // })

});