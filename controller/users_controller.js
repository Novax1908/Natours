//* Here we are using the MULTER
const multer=require('multer');

const fs=require('fs');
const User=require('../model/user_model');
const catchAsync=require('../utils/catchAsynch');
// For calling factory function and deleting the data
const factory=require('./handlerFactory');

//! ------------IMPLEMENTING THE MULTER-----------------
//* USING THE MULTER
//* 1) CREATING A MULTER STORAGE
// const multerStorage=multer.diskStorage({
//     destination:(req,file,cb)=>{
//         cb(null,'../public/img/users');
//     },
//     filename:(req,file,cb) =>{
//         const ext=file.mimetype.split('/')[1];
//         cb(null,`users-${req.user.id}-${Date.now()}.${ext}`);
//     }
// });
const multerStorage=multer.memoryStorage();
//* 2) CREATING A MULTER FILTER
const multerFilter=(req,file,cb) => {
    if(file.mimetype.startsWith('image')){
        cb(null,true);
    }    
    else{
        cb(new AppError("Not an image!! please upload the image error in line 27 user_controller"),false);
    }
};
// const upload=multer({dest:'../public/img/users'});
const upload=multer({
    storage:multerStorage,
    fileFilter:multerFilter
});
exports.uploadUserPhoto=upload.single('photo'); //*This is a middleware function with its name
        //?Multer looks at the incoming request. 
        //?If it finds a file under the field name "photo", it processes it.
        //?After that, it adds the file info into req.file.
//* HERE WE ARE RESIZING THE IMAGE
exports.resizeUserPhoto=catchAsync(async(req,res,next) =>{
    if(!req.file){
        return next();
    }
    req.file.filename=`users-${req.user.id}-${Date.now()}.jpeg`;
    await sharp(req.file.buffer)
        .resize(500,500)
        .toFormat('jpeg')
        .jpeg({quality:90})
        .toFile(`../public/img/users/${req.file.filename}`);
    next();
});

const tours=JSON.parse(
    fs.readFileSync("D:/node.js/express/4-natours/starter/dev-data/data/tours-simple.json")
);
const AppError = require('../utils/appError');
const sharp = require('sharp');

//? Here we are writing the function to filter the object  
    //For example if the user try to change the role to admin ,or maybe password or any sensitive data then we have to filter iconst { router } = require('../Routes/UserRoutes');
//t out so that user can change only the selective data
const filterObj=(obj, ...allowedFields) => {
    const newObject={};
    //Object.keys(obj) -> used to loop through each object in javascript with obj being the data into which we have to traverse 

/*const student = {
  name: "Kshitij",
  age: 22,
  course: "Node.js"
};

const keys = Object.keys(student);
console.log(keys);

🧾 Output:
["name", "age", "course"]

} */
    Object.keys(obj).forEach(el =>{
        if (allowedFields.includes(el)){
            newObject[el]=obj[el];
        }
    })
    return newObject;
}   

//! Updating the current Users Data
    //can update only email and pass
exports.UpdateMe=catchAsync(async(req,res,next) =>{
    // 1)If user creates a post password data
    console.log(req.file);
    
    if(req.body.password ){
        next(new AppError("This route is not for password updates .Please use different route"));
    }

    // 2) Filtered out the unwanted fields names which are not allowed  
    const filterBody=filterObj(req.body,'name','email');
    if(req.file){
        filterBody.photo=req.file.filename;
    }

    // 3)Update the user document
    const updatedUser=await User.findByIdAndUpdate(req.user.id,filterBody,{
        new:true,
        runValidators:true
    });

    res.status(200).json({
        message:"success",
        data:{
            user:updatedUser
        }
    });
});


// !Here we are deleting the user based on a field called Active
exports.deleteMe=catchAsync(async(req,res,next) => {
    //this works only for the logged in users
    await User.findOneAndUpdate(req.user.id, {active : false});
    res.status(204).json({
        message:"success",
    });
});

exports.createUser=(req,res) => {
    res.status(500).json({
        status:"Error",
        message:"this route is not yet defined !! please use /signup instead"
    })
}

//! Creating a get me for the current user
    //* here first we want the users id so we can get it by making a middleware and calling before /getMe and this will return the id 
exports.getMe= (req,res,next) => {
    req.params.id=req.user.id;
    next();
}

//! Getting a single user and giving its populate
exports.GetUser=factory.getOne(User);
//* This Update user function is only for admins
exports.updateUser=factory.updateOne(User);
exports.deleteUser=factory.deleteOne(User);

//!Here we are giving the GetAllUser Route to the user
exports.GetAllUsers=factory.getAll(User);