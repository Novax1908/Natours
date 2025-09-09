const mongoose=require('mongoose');
const slugify=require('slugify');
const validator=require('validator');
const User=require('./user_model');

// -------------SCHEMA-----------------------
const tourSchema=new mongoose.Schema({
    name:{
        //using validator such as
        //  1)MaxLength
        //  2) MinLength 

        type:String,
        required:[true,"A Tour must have a name"],
        unique:true,
        maxLegth:[40,"Name must be in 40 letters"],
        minLength:[9 ,"Name must have atleat 10 letters"],
        //validate:validator.isAlpha
    },
    slug:String,
    duration:{
        type:Number,
        required:[true,"A tour must have a duration"]
    },
    maxGroupSize:{
        type:Number,
        required:[true, " A tour must have a max numbe of people"]
    },
    difficulty:{
        type:String,
        required:[true," A tour must have difficulty"],
        //enum:['easy','medium','difficult'],
        enum:{
            values:['easy','medium','difficult'],
            message:"You can only have these 3 cateogaries"
        }
    },
    ratingAverage:{
        type:Number,
        default:4.5,
        min:[1,'Enter a positive Rating'],
        max:[5,"Enter correct reading"],
        set:val =>Math.round(val*10)/10
    },
    ratingQuantity:{
        type:Number,
        default:0
    },
    price:{
        type:Number,
        required:[true, "A Tour must have a price"]
    },
    prizeDiscount:{
        type:Number,
        //here val is the prize Discount 
        validate:{
            validator:function(val){
            return val<this.price;
            },
            message:"Discount price cannot be higher than or equal to the original price"

        }
    },

    summary:{
        type:String,
        trim:true,
        required:true
    },
    description:{
        type:String,
        trim:true
    },
    imageCover:{
        type:String,
        required:[true,"A tour must have a cover image"]
    },
    images:[String],
    createdAt:{
        type:Date,
        default:Date.now(),
        select:false
    },
    startDates:[Date],
    secretTour:{
        type:Boolean,
        default:false
    },
    
    //* here we are giving the geospatial data nd like above this wont be a part of the user schema
    //here type and coordinates are compalsory
    startLocation:{
        type:{
            type:String,
            default:'Point',
            enum:['Point']
        },
        //here we are supposed to give the array of coordinates
        coordinates:[Number],
        address:String,
        description:String
    },

    //* Using an array here means we can store multiple embedded location subdocuments within the parent document
    locations:[
        {
            type:{
                type:String,
                default:'Point',
                enum:['Point']
            },
            coordinates:[Number],
            address:String,
            description:String,
            day:Number
        }
    ],
    // this is for embedding --> guides:Array
    //this is for referencing
    guides:[
        {
            type:mongoose.Schema.ObjectId, // this means that we expect a valid Mongoose user id
            ref:'User' // This is how we build connection wiht different datasets 
        }
    ],
    },
    {
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    } 
);

// Implementing Explain()
tourSchema.index({price:1})

//Implementing the Findig the nearby Tours using explain
tourSchema.index({startLocation:'2dsphere'})

//-----------THIS IS DOCUMENTAION MIDDLEWARE
tourSchema.pre('save',function(next){
    this.slug=slugify(this.name,{lower:true});
    next();
})

//@exp here we are implementing virtual populent 
tourSchema.virtual('reviews',{
    ref:'Review',
    foreignField:'tour',
    localField:"_id"
})
//@exp Implementing Embedding
// tourSchema.pre('save', async function(next){
//     const guidesPromises=this.guides.map(async id => User.findById(id));
//     this.guides=await Promise.all(guidesPromises);
//     next();
// })

//------------------THIS IS QUERY MIDDLEWARE------------------------------

// tourSchema.pre('find',function (next){
//     this.find({secretTour:{$ne:true}});
//     next();
// })

// /^find/---> this means that anything which start with find will trigger this middleware 
//cuz if we give only 'find' , then it will show tour in findById
tourSchema.pre(/^find/,function (next){
    this.find({secretTour:{$ne:true}});
    this.time=Date.now();
    next();
})  

//? Implementing Populating ,this will help us to get user info 
tourSchema.pre(/^find/ , function(next){
    this.populate('guides');
    next()
})

tourSchema.post('find',function(docs,next){
    //console.log(docs);
    console.log(`It took ${(Date.now()-this.time)/1000} Seconds`);
    next();
})

//-------------------------AGGREGATION MIDDLEWARE---------------------
tourSchema.pre('aggregate',function(next){

    //to write anything in the start of the array then we do it by using unshift() and 
    // to add anything at the end of the array is added by shift()
    this.pipeline().unshift({$match:{secretTour:{$ne:true}}})
    console.log(this.pipeline());
    next();
});

const tourModel=mongoose.model("Tour",tourSchema);

module.exports=tourModel;