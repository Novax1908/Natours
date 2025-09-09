const  mongoose=require('mongoose');
const { schema } = require('./tour_model');
const validator=require('validator');
const bcrypt=require('bcryptjs')
//This crypto model is for creating a new token for reset password
const crypto=require('crypto');
const { stringify } = require('querystring');
//* here we are using this validator for cheking the correctness of the email_id

// 1) Making of a schema
const UserSchema=new mongoose.Schema({
    name:{
        type:String,
        required:[true,"A User must have a name"]
    },
    email:{
        type:String,
        //required:[true,"A User must have a Email"],
        unique:true,
        lowercase:true,
        //* Here we are supposed to validate whether the format of the email address is correct or not
        validate:[validator.isEmail,"Please enter a valid Email_id"]
    },
    role:{
        type:String,
        enum:['user','guide','lead-guide','admin'],
        default:'user'
    },
    password:{
        type:String,
        required:[true,"A User must have a Password"],
        minlength:8,
        select:false
    },
    passwordConfirm:{
        type:String,
        // 4)Giving the validation of password
        validate:{
            //This only works on CREATE AND SAVE
            validator: function(el){
                return el===this.password;
                //el is confirm password and this.password is the password       
            },
            message:"Password is not Matching"
        },
        select:false
    },
    passwordChangedAt:Date,
    passwordResetToken:String,
    passwordResetDate:Date,
    active:{
        type:Boolean,
        default:true,
        select:false
    },
    photo: {
      type: String,
      default: 'default.jpg'
    }
});

// 10) This is to NOT SHOW THE USER whose active field is set to false
UserSchema.pre(/^find/ , function(next){
    // this points to the current query
    this.find({active :{$ne:false}});
    next();
})

//! // 5)Providing authentication to the passwords
UserSchema.pre('save',async function(next){
    //isModifies ->return wheter a field which is given inside the bracket is modified or not
    if (!this.isModified('password')){
        return next();
    }
    // 6) Here we are hashing the password with the cost of 12
    this.password= await bcrypt.hash(this.password,12); 
    //console.log("Your Password after encryption is :",this.password)
    //here we are marking this as undefined as we dont wnat to decrypt it and we are using this only to check the legitimacy of the password entered
    this.passwordConfirm=undefined
    next();
});

//!  // 10) Finally changing the data into the user
UserSchema.pre('save',function(next){
    // here we give password as a field in isModified to check whether its modified or not
    if(!this.isModified('password')  || this.isNew ){
        return next();
    }
    this.passwordResetDate=Date.now()-1000;
    next();
})


// 7) Checking whether entered password is same as the one stored in the Storage
UserSchema.methods.correctPassword=async function (candidatesPassword,usersPasswords){
    return await bcrypt.compare(candidatesPassword,usersPasswords);
}

// 8)
UserSchema.methods.changedPasswordAfter=function(JWTTimestamp/*it will give when the token was made*/){
    if(this.passwordChangedAt){
        //if this doesnt exist then this means that user hasnt changed the password
        //if this property exist then only we are going to do comparision
        const changedTimeStamp=parseInt(this.passwordChangedAt.getTime()/1000,10);//here /10 is the base number and /1000 is used for conversion to miliseconds 
        
        console.log(changedTimeStamp,JWTTimestamp);
        return  JWTTimestamp<changedTimeStamp //100<105
    }
    //false means not changed
    return false;
}

// 9) for creating Reset password token and done in step 1
UserSchema.methods.createPasswordResetToken= function(){
    const resetToken=crypto.randomBytes(32).toString('hex'); //This is like a reset password to the user
    //and dont store this in database as if hacker get the hold of this then he can change the password according to himself
    //so hash the token 
    this.passwordResetToken=crypto
    .createHash('sha256')//here sha256-> algorithm 
    .update(resetToken) //and in update we give the string we want to hash
    .digest('hex');
    this.passwordResetDate=Date.now()+10*60*1000; //For 10 minutes
    return resetToken;
}

// 2) Making of the Model out of Schema
//here User->Name of the model
const User=mongoose.model('User',UserSchema);

// 3) Exporting the Model containing the Schema
module.exports=User;