const express=require('express');
const router=express.Router();
const viewController=require('../controller/viewController');
const authController=require('../controller/authController');

//here we are checking whether user is loged in
// router.use(authController.LogedIn); // this will make sure that the user is logged in

//here we are making a webpage for overview of all pages
router.get('/',authController.LogedIn,viewController.getOverview);

//her we are making a webpage for a single tour
router.get('/tour/:slug',authController.LogedIn,viewController.getSingleTour);

//Making a route for LOGIN
router.get('/login',authController.LogedIn,viewController.login);

//For getting a poftfolio page
router.get('/me',authController.protect,viewController.getAccount)

//This is for updating the details in /me
router.post('/submit-user-data',authController.protect,viewController.updateData)

module.exports=router