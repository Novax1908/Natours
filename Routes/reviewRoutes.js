const express=require('express');
const reviewController= require('../controller/reviewController');
const authController=require('../controller/authController');
const router=express.Router({mergeParams:true}); // Here we are giving mergeParams true as we are getting that route from the TourRoutes

//! This is going to proect all routes after this ,and we will be neaded to log into the user before execuitng any query 
router.use(authController.protect)
// Doesnt matter what type of code is there it will get directed to this route
// POST /tour/234dsf/reviews or
// POST /reviews
router
    .route('/')
    .get(reviewController.getAllRoutes)
    .post(
        authController.protect,
        authController.restrictTo('user'),
        reviewController.setTourUserId,// here this is a middleware for checking whether tour nd user id is provided or not ,if not then we will get data with the help of this
        reviewController.createReviews
    );

router
    .route('/:id')
    .get(reviewController.getReview)
    .delete(authController.restrictTo('user','admin'),reviewController.deleteRewiew) // This means that only user and admin can change and delete the data
    .patch(authController.restrictTo('user','admin'),reviewController.updateReview);

module.exports=router  