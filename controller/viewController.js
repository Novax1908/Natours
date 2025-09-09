const tourModel=require('../model/tour_model');
const User=require('../model/user_model');
const catchAsync=require('../utils/catchAsynch');
const AppError=require('../utils/appError');

//todo -------Here the data is coming from the ViewRoutes and in that the data is coming from the RefactorRoutes 

//* This is for the overview page
exports.getOverview=catchAsync(async(req,res) =>{
    //?here we are building the tour overview
    // 1) Get the tour data from the collection
    const tours=await tourModel.find();
    // 2)Build template
    // 3) Render that that using the tour data from step 1) 
    res.status(200).render('overview',{
        title:'All Tours',
        AllTours:tours
        // here to get the data in the pug we are first getting the all tour data from the file ,then we are sending it as the res(response)
    })
})

//* This page is for a single tour
exports.getSingleTour=catchAsync(async (req,res,next)=>{
    //1)Getting the data for the requested tour(including the reviews and guides)
    const tour=await tourModel.findOne({slug:req.params.slug}).populate({
        path:'reviews', // so usually reviews field in tours contains the id of the reviews created by user but by 
        // giving path:reviews we are here expanding it to the selected fields so instead of just id we will have like 
        //  reviews:{
        //              review:'Amazing tour',
        //              rating:5
        //}             user:12421421(_id)
        select:'review rating user'

    });
    // IF tour is not found 
    if(!tour){
        return next(new AppError('There is no tour with this name',404))
    }

    //2)Build template
        //This is done in tour.pug
    //3)Render the template using the data from step 1
    res.status(200).render('tour',{
        title:'The Forest Hiker Tour',
        tour
    })
});

//* This is for the LOGIN PAGE
// exports.getLoginForm = (req, res) => {
//     res.status(200)
//         .set(
//             'Content-Security-Policy',
//             "connect-src 'self' http://127.0.0.1:3000/"
//         )
//         .render('login', {
//             title: 'Log into your account',
//         });
// };

//! Here we are making a DashBoard page
exports.getAccount=(req,res) =>{
    res.status(200).render('account',{
        title:'Your Account'
    });
}

//! Here we are taking the detials in /me
exports.updateData=catchAsync(async(req,res,next) =>{
    const updateUser=await User.findByIdAndUpdate(req.user.id,{
        name:req.body.name,
        email:req.body.email
    },{
        new:true,
        runValidators:true
    });
    res.status(200).render('account',{
        title:'Your Account',
        user:updateUser // here we are giving user:updateUser as if we dont give this then it'll pass user coming from the login f() 
    });
});

exports.login = (req, res, next) => {
  res
    .status(200)
    .set(
      'Content-Security-Policy',
      "connect-src 'self' ws://127.0.0.1:52379 ws://127.0.0.1:58010; " +
      "script-src 'self' https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js https://cdnjs.cloudflare.com https://api.mapbox.com 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; " +
      "font-src https://fonts.gstatic.com;"
    )
    .render('login', {
      title: 'Login',
    });
};

