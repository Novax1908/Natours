//here we are making a api call from the front-end
import {showAlert} from './alert';
import axios from 'axios';

export const updateData=async (name,email)=>{
    try{
        const res=await axios({
            method:'PATCH',
            url:'http://127.0.0.1:3000/api/v1/users/UpdateMe',
            data:{
                name,
                email
            }
        });
        if(res.data.status==='success'){
            showAlert('success',"Data Updated successfully");
        }
    }
    catch(err){
        showAlert('error',err.response.data.message);
    }
};

export const updatePass=async (data,type)=>{
    try{
        const url=type==='password'?'http://127.0.0.1:3000/api/v1/users/update_password':'http://127.0.0.1:3000/api/v1/users/UpdateMe';
        const res=await axios({
            method:'PATCH',
            url,
            data
        });
        if(res.data.status==='success'){
            showAlert('success',`${type.toUpperCase()}`);
        }
    }
    catch(err){
        showAlert('error',err.response.data.message);
    }
};