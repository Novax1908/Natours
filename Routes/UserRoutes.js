const user_controller=require("../controller/users_controller")
const authController=require("../controller/authController")
const AppError=require('../utils/appError')
const express=require('express');
const router=express.Router();
exports.router = router;

//This is for Signup
router.post("/signup",authController.signup);
//This is for Login
router.post("/login",authController.login);
//This is for LOGOUT   //!Here we are doing get as we only need cookie and not sending any data (so no post)
router.get("/logout",authController.logout);
//This is for forgetting password
router.post("/forgot_password",authController.forgotPassword);
//This is for reset password
router.patch("/reset_password/:token",authController.resetPassword);


//This is for getting the About_Me info
    // here we are doing authcontroller.protect to get the req.user or in simpler terms to get the current login user
router.get('/me',user_controller.getMe,user_controller.GetUser);
//this is for the updating the details of the user(Lecture-139)
router.patch('/UpdateMe',authController.protect,user_controller.uploadUserPhoto,user_controller.resizeUserPhoto ,user_controller.UpdateMe); 

//this is for Deleting the user
router.delete('/deleteMe',user_controller.deleteMe);
// This is for Updating the password
router.patch('/update_password',authController.protect,authController.updatePassword);

router
    .route("/")
    .get(user_controller.GetAllUsers)
    .post(user_controller.createUser);

    //! what this will do is to protect all the routes ,which come after this router.use()
router.use(authController.protect);

router
    .route("/:id")
    .get(user_controller.GetUser)
    .patch(user_controller.updateUser)
    .delete(user_controller.deleteUser)

module.exports=router;
