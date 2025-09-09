const tour_controller=require("../controller/tour_controller");
const express=require('express');
const { resolve6 } = require('dns');
const reviewRouter=require('../Routes/reviewRoutes')
const router=express.Router(); 
const authController=require('../controller/authController')

//? We are giving this to get the User and tour on their own 
// this means that this route given will use reviewRouter 
router.use("/:tourId/reviews",reviewRouter);

router.
    route('/top5-Cheapest-tours')
    .get(tour_controller.aliasTopTours,tour_controller.getAllRoutes); 


router.
    route("/tour-stats").
    get(tour_controller.getTourStats);

router.
    route("/MonthlyPlan/:year").
    get(authController.protect,authController.restrictTo('admin','lead-guide'),tour_controller.getMonthlyPlan);

// random route
router
    .route("/Best-Cheapest")
    .get(tour_controller.getCheapestPrice);

//! making route for Geospatial data like  we can get the tours within some range
router
    .route('/tours-within/:distance/center/:latlng/unit/:unit')
    .get(tour_controller.getTourWithin);

router.route('/distance/:latlng/unit/:unit').get(tour_controller.getNearbyLocation);
router
    .route('/')
    //!here we are Protecting the GetAllRoutes by checking the JWT token
    //here if the user is not authenticated then it wont go the the next middleware 
    // and we wont show ALLROUTES to the user
    .get(tour_controller.getAllRoutes)
    //here below we are chaining two middlewares
    .post(authController.protect,authController.restrictTo('admin','lead-guide'),tour_controller.uploadTourImages,tour_controller.resizeTourImages,tour_controller.postAllRoutes);

router
    .route("/:id")
    .get(tour_controller.getEndPoints)
    .patch(authController.protect,authController.restrictTo('admin','lead-guide'),tour_controller.patchAllRoutes)
    .delete(authController.protect,authController.restrictTo('admin','lead-guide') ,tour_controller.deleteRoutes)

//! We are creating this for getting the Tour and User from itself
    //! but here we are sending this data to top
    // POST /tour/234dsf/reviews -->so here that number is the tourId
   //router.
    // route('/:tourId/reviews')
    // .post(authController.protect,
    //     authController.restrictTo('user'),
    //     reviewController.createReviews
    // );
module.exports=router;