// here p denotes the result we are getting the element
    //* Here export is from js not from node
import axios from "axios";
import { showAlert } from "./alert";

export const login= async (email,password)=>{
    console.log("this here is login function being called");
    try{
        const res = await axios({
            method:'POST',
            url: '/api/v1/users/login',
            data:{
                email,
                password
            }
        });
        if(res.data.status==='success'){
            showAlert('success',"DONE SUCCESSFULLYYYY!!!!!!!");
            window.setTimeout(()=>{
                location.assign('/')
            },1500);
        }
    }catch(err){
        showAlert('error',err.response.data.message);
    }
}

//! writing a LOGOUT function
export const logout=async()=>{
    try{
        const res=await axios({
            method:'GET',
            url:'http://127.0.0.1:3000/api/v1/users/logout'
        });
        if(res.data.status==='success'){
            location.reload(true);
        }
    }catch(err){
        console.log(err.response);
        showAlert('success',"Error logging out! Tryy Again")
    }
}
