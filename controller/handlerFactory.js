const catchAsync=require('../utils/catchAsynch');
const AppError=require('../utils/appError');
const Review= require('../model/reviewModel');
const ApiFeatures=require('../utils/apiFeatures');

//! Making a Global function for deleting
exports.deleteOne=Model =>
    catchAsync(async (req,res,next) =>{
        const query=await Model.findByIdAndDelete(req.params.id);
        if(!query){
            next(new AppError("No query found with that id",404));
        }
        res.status(204).json({
            status:"success",
            data:null
        })
    })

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

//! Making a Global function for deleting
exports.updateOne=Model =>
    catchAsync( async(req,res) =>{
        const query=await Model.findByIdAndUpdate(req.params.id,req.body,{
            new:true,
            runValidators:true
        })
    
        if( !query){
            return next(new AppError('No tour found with that ID',404));
        }
        
        // if (req.params.id *1>doc.length){
        //     return res.status(404).json({
        //         status:'fail',
        //         message:'invalid id'
        //     });
        // }
        res.status(200).json({
            status:'success ',
            data:{
                tourModel:query
            }
        });
    });

//! Making a Global function for deleting
exports.createOne=Model =>
    catchAsync( async(req,res) => {
    // ------------creation of a new tour----------
        //const newTours=new Tours({});
        //newTours.save();
        //try{
        const query=await Model.create(req.body);
        res.status(201).json({
            status:"success",
            data:{
                doc:query
            }
        });
    });
    
exports.getOne=(Model,populateOptions) => catchAsync( async(req,res,next) => {
    // try{
    let query=await Model.findById(req.params.id);
    if(populateOptions){
        query= Model.findById(req.params.id).populate(populateOptions);
    }
    const doc=await query;
    //code from here is Tour Model as a middleware

    //? if no tour is found then 

    if( !doc){
        return next(new AppError('No tour found with that ID',404));
    }

    res.status(200).json({
        status:'success',
        data:{
            doc
        }
    })
});

//! Creating a Get All function
exports.getAll= Model => catchAsync(async(req,res) =>{
    
    let filter={};
    if(req.params.tourId){
        filter={tour:req.params.tourId} // Here tour is the field name
    }
    
       // //------------------FILTERING-----------------
        //creating a SHALLOW COPY
        //const queryObj={...req.query};
        //const excludeObj=['page','sort','limit','field'];
//
        //excludeObj.forEach(el => delete queryObj[excludeObj]);
        //const doc=await tourModel.find({price:{$gte:500},ratingAverage:{$gte:4.5}})
        //const doc=await tourModel.find()
        //.where("duration")
        //.equals(5)
        //.where("difficulty")
        //.equals("easy");

        // //---------SORTING--------
        // let query=tourModel.find();
        // if(req.query.sort){
        //     const SortBy=req.query.sort.split(',').join(' ');
        //     query=query.sort(SortBy);
        // }
        // else{
        //     query=query.sort("-createdAt");
        // }

        

        // //--------------FIELD LIMITING-------------
        // if (req.query.fields){
        //     const fields=req.query.fields.split(',').join(' ');
        //     query=query.select(fields);
        // }

        // else{
        //     query=query.select("-__v")
        // }

        // //HERE WE ARE DOING THIS SO THAT WE CAN APPLY
        // //  THE FITERS AND PAGES,etc
        // //const Beforetours=tourModel.find(queryObj);
        // //const doc=await Beforetours;


        ////-----------PAGINATION--------------------
        // const page=req.query.page*1 || 1;
        // const limit=req.query.limit*1 || 100;
// 
        // const skip=(page -1)* limit;
        // query=query.skip(skip).limit(limit);
// 
        // if(req.query.page){
            // const numTour=await tourModel.countDocuments();
            // if(numTour<=skip*limit){
                // throw new Error("Cannot Display Page");
            // }
        // }
        

        //-------EXCUTION OF THE QUERY---------------------
        const features=new ApiFeatures(Model.find(filter),req.query)
            .filter()
            .sort()
            .pagination()
            .fieldLimiting();


        //const doc=await features.query.explain(); // here features.query=tourModel.find()
        //Here we are adding the explain method to explain out data
        const doc=await features.query
        
        res.status(201).json({
            status:'success', 
            result:doc.length,
            data:{
                //here doc is the name of the endpoint
                data:doc
            }
        });
        //console.log("Tours fetched from DB:", doc);
    // catch(err){
    //     res.status(404).json({
    //         Status:"Failed",
    //         message:err.message
    //     })
    // }
    
});    
