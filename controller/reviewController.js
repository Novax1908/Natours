const ExpressMongoSanitize = require('express-mongo-sanitize');
const Review=require('../model/reviewModel');
const catchAsync=require('../utils/catchAsynch');
const factory=require('./handlerFactory');

//This was actually in CreateReviews but since we are making it in a function from Factory we are seprating it
// and this is a middleware which will work before CreateReviews as we will give this in Review Routes
exports.setTourUserId=(req,res,next) =>{
    //checking whether tour_id is provided in the params
    if(!req.body.tour){
        req.body.tour=req.params.tourId;
    }
     if(!req.body.user){
        req.body.user=req.user.id; // here we are getting req.user.id from protect route of authController
    }
    next();
}

exports.createReviews= factory.createOne(Review);
    //checking whether tour_id is provided in the params
    //* if(!req.body.tour){
    //*     req.body.tour=req.params.tourId;
    //* }
    //*  if(!req.body.user){
    //*     req.body.user=req.user.id;  ------> //here we are getting req.user.id from protect route of authController
    //* }
    
//! Getting all the Reviews
exports.getAllRoutes=factory.getAll(Review);

exports.deleteRewiew=factory.deleteOne(Review);
exports.updateReview=factory.updateOne(Review);
// for getting the review and its a single one
exports.getReview=factory.getOne(Review);