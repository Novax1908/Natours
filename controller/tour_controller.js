//* Here we are using the MULTER
const multer=require('multer');
const sharp=require('sharp')
const tourModel=require('../model/tour_model');
const express=require('express');
const router=express.Router();
const catchAsync=require('../utils/catchAsynch')

//importing That API CLASS FROM UTIL FOLDER
const AppError = require('../utils/appError');
const User = require('../model/user_model');
const factory=require('./handlerFactory');
// const tours=JSON.parse(
//     fs.readFileSync("D:/node.js/express/4-natours/starter/dev-data/data/tours-simple.json")
// );

//---------- PARAM MIDDLEWARE------------
// router.param('id',(req,res,next,value) => {
//     console.log(`Tour id is ${value}`);
//     next();
// })
//get

//! ------------------HERE WE ARE IMPLEMENTING MULTER(LECTURE-204)----------------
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
exports.uploadTourImages=upload.fields([
    {name:'imageCover',maxCount:1},
    {name:'image',maxCount:3}
]);
// IN MULTER when we have 
    // 1 image then we use --> upload.single(); req.file
    // 1 image but multiple times ---> upload.array('image',5); req.files
    // more than one image and that to repeted many times --> upload.fields([{},{}]);
exports.resizeTourImages=catchAsync(async(req,res,next) =>{
    console.log(req.files);
    console.log(req.body);
    if(!req.files.imageCover || !req.files.image){
        console.log('NHi ho skta as cover ya image nhi hai');
        
        return next();
    }
    // 1) COVER IMAGE
    req.body.imageCover=`tour-${req.params.id}-${Date.now()}-cover.jpeg`;
    await sharp(req.files.imageCover[0].buffer)
        .resize(2000,1333)
        .toFormat('jpeg')
        .jpeg({quality:90})
        .toFile(`../public/img/users/${req.body.imageCover}`);
    // here to put it into the updated tour , we have to pass this imageCover into the body
    
    // 2) IMAGES
    req.body.images=[];
    await Promise.all(
        req.files.images.map(async (file,i) =>{
            const filename=`tour-${req.params.id}-${Date.now()}-${i+1}.jpeg`;
            await sharp(req.files.imageCover[0].buffer)
                .resize(2000,1333)
                .toFormat('jpeg')
                .jpeg({quality:90})
                .toFile(`../public/img/tour/${filename}`);
        })
        
    )
    next();

})

exports.aliasTopTours=async(req,res,next) => {
    req.query.limit='5';
    req.query.sort='-ratingAverage,-price';
    req.query.fields='name,price,ratingAverage,summary,difficulty';
    next();
}

//-------------------NOTE--------------------
// That class which we have here is going to the utility folder,that API FEATURES   

//! --------------------CREATING A CATCH ASYNC FUNCTION-------------------------
     //todo mainly done to remove extra try and catch statement from the function
// const catchAsync=fn =>{
//     return (req,res,next) => {
//         fn(req,res,next).catch(err => next(err));
//     };
// }     

//! Getting all routes
exports.getAllRoutes=factory.getAll(tourModel);

//! end points 
exports.getEndPoints=factory.getOne(tourModel,{path:'reviews'});


// chaining middleware
// exports.middleware = (req, res, next) => {
//     if (!req.body.Name || !req.body.price) {
//         return res.status(400).json({
//             status: 'Failed',
//             message: 'Missing Name or Price'
//         });
//     }
//     next();
// };

//! post or creating a new user
  //* but one more thing that we dont need to create CreateOne for user as we already have a signup functionality
exports.postAllRoutes=factory.createOne(tourModel);

//! Updating the tour
exports.patchAllRoutes=factory.updateOne(tourModel);

//! Deleting the tour
exports.deleteRoutes=factory.deleteOne(tourModel);

// exports.deleteRoutes=catchAsync(async (req,res,next) =>{
//     const deletTour=await tourModel.findByIdAndDelete(req.params.id);
//     if(!deletTour){
//         next(new AppError("No id found",401));
//     }
//     res.status(204).json({
//         status:"success",
//         data:null
//     });
// });

exports.getTourStats=catchAsync( async (req,res) => {
    //try{
    const stats=await tourModel.aggregate([
        {
            $match:{ratingAverage:{$gte:4.5}}
        },
        {
            $group:{
                _id:'$difficulty',
                numTours: { $sum : 1},
                avgRating: {$avg : '$ratingAverage'},
                avgPrice: { $avg : '$price'},
                minPrice: { $min : '$price'},
                maxPrice: { $max: '$price'}
            }
        },
        {
            $sort: {avgPrice:1}
        },
        // {
        //     $match: { _id: { $ne:'easy'}}
        // }
    ]);

    res.status(200).json({
        status:'success',
        data:{
            stats
        }
    });
    //}
    // catch (err){
    //     res.status(404).json({
    //         status:'fail',
    //         message:err.message
    //     });
    // };
});

exports.getMonthlyPlan=catchAsync( async (req,res) => {
    //try{
        const year=req.params.year *1;

        const plan=await tourModel.aggregate( [
            {
                $unwind:'$startDates'
            },
            {
                $match:{
                    startDates: {
                        $gte:new Date (`${year}-01-01`),
                        $lte:new Date(`${year}-12-31`)
                    }
                }
            },
            {
                $group: {
                    _id:{$month : '$startDates'},
                    numTourSum:{$sum:1},
                    tours:{$push:'$name'}
                }
            },
            {
                $sort:{
                    numTourSum:-1
                }
            },
            {
                $addFields:{
                    months:'$_id'
                }
            }
        ])
        res.status(200).json({
            status:'success',
            data:{
                plan
            }
        });
    //}
    //catch(err){
    //    res.status(404).json({
    //        status:'fail',
    //        message:err.message
    //    });
    //}
});

exports.getCheapestPrice=catchAsync( async(req,res) => {
    // try{
        const Tours=await tourModel.aggregate([
            {//$match:{ratingAverage:{$gte:4.5}}
                $group:{
                    _id:null,
                    Price:{$push:"$price"},
                    tours:{$push:"$name"},
                    Difficulty:{$push:"$difficulty"},
                    NumberOfTours:{$sum:1}
                }
            },
            {
                $match: {
                Price:{$gte:1}
                }
            },
            
        ])
        res.status(200).json({
            status:'success',
            data:{
                Tours
            }
        });

    // }
    // catch(err){
    //     res.status(404).json({
    //         status:"failed",
    //         message:err.message
    //     })
    // }
});

exports.getTourWithin=catchAsync( async(req,res,next) => {
    const {distance,latlng,unit}=req.params;
    //now we are getting the latitude and longitude
    const radius=unit==='mi'?distance/3963.2 :distance/6378.1;
    const [lat,lng]=latlng.split(',');// here latlng.split(',') will split it into an array lets say ['22.32','45.76']
    if(!lat || !lng){
        next(new AppError("Please provide the lat and longitude of the location",404));
    }
    const tours= await tourModel.find({
        startLocation:{$geoWithin:{$centerSphere:[[lng,lat],radius]}} // $$geoWithin-> find documents within some geometry and this geometry is given in next point
    })
    console.log(lat,lng,unit,distance);
    res.status(201).json({
        message:"success",
        result:tours.length,
        data:{
            data:tours
        }
    })
})

//! Making a route for getting all the tours along with how close they are to a particular point
exports.getNearbyLocation= catchAsync(async(req,res,next) =>{
    const{latlng,unit}=req.params;
    const [lat,lng]=latlng.split(',');
    if(!lat || !lng){
        next(new AppError("Please provide the lat and longitude of the location",404));
    }
    console.log(lat,lng,unit);
    res.status(201).json({
        message:"success",
        data:{
            data:lat
        }
    })
    //Here we are making a aggregation pipeline and we make those pipeline on Model itself
     
});
