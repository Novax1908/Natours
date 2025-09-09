const mongoose=require('mongoose');
const tourModel=require('../model/tour_model');
const reviewSchema=new mongoose.Schema({
    review:{
        type:String,
        required:[true,"review Cannot be empty"]
    },
    rating:{
        type:Number,
        min:1,
        max:5
    },
    createdAt:{
        type:Date,
        default:Date.now
    },
    tour:{  
        type:mongoose.Schema.ObjectId,
        ref:'Tour',// here Tour is the name of the model
        required:[true ," Review must belong to a tour"]
    },
    user:{  
        type:mongoose.Schema.ObjectId,
        ref:'User',
        required:[true ," Review must belong to a user"]
    }
});

//? Implementing that user can send only one review for a single tour or 
//?  a tour_id can send only one review for a tour
reviewSchema.index({tour:1,user:1},{ unique: true}) 

//? Implementing Populating ,this will help us to get user info 
reviewSchema.pre(/^find/, function(next){
    //* if we want both user and tour populated then we give this
    // this.populate({
    //     path:'tour',
    //     select:'name'
    // }).populate({
    //     path:'user',
    //     select:'name'
    // });
    
    //* we give this as we want user id only nd populate user only
    this.populate({
        path:'user',
        select:'name'
    });
    next();
});

//@exp Here we are making a Function which will take the user id and will count the ratingAverage based upon it
reviewSchema.statics.calcAverageRating= async function(tourId){
    console.log("Tour id is::",tourId);
    
    const stats=await this.aggregate([
        {
            $match:{tour:tourId} // here we will give the tourId and remember that we have tour and user in the review so its going to match that
        },
        {
            $group:{
                _id:"$tour",
                nRating:{$sum:1},
                avgRating:{$avg:"$rating"}
            }
        }
    ])
    console.log(stats);
    // Changing the Tour model and filling into it
    await tourModel.findByIdAndUpdate(tourId, {
        ratingAverage:stats[0].avgRating,
        ratingQuantity:stats[0].nRating
    });
};
// we need to call this function ,as if we dont do this then we cant log it ,so for that we are making a middleware
reviewSchema.post('save',function(){ // here we are giving post instead of pre as if we use pre then the data is not going to that aggregate as its not saving
    //this points to current review
    this.constructor.calcAverageRating(this.tour);
    //here we are giving constructor as we cant give Review (name of the model) as this is declared below so we use constructor and this is already pointing to this model
    //* Remember if we are using POST command then we cant give next()

});

reviewSchema.pre(/^findOneAnd/, async function(next){
    this.r=await this.findOne();
    console.log(this.r);
    next();
});
reviewSchema.post(/^findOneAnd/, async function(){
    await this.r.constructor.calcAverageRating(this.r.tour);
});


const Review=mongoose.model('Review',reviewSchema);
module.exports=Review;
 