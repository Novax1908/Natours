//! We basically created this to get the data from the front end and using it
    //*Here instead of 'require' we are using js so we use import
    //* so what is happening is 
        //* 1) We are exporting the login file nd we are importing the files 

import '@babel/polyfill'
import {login,logout} from'./login'; 
import { updateData } from './update'; 
import { updatePass } from './update';

//DOM ELEMENTS
const loginForm=document.querySelector('.form--login');
const logoutBtn=document.querySelector('.nav__el--logout');
const userDataForm=document.querySelector('.form-user-data');
const userPasswordForm=document.querySelector('.form-user-password');

//VALUES


if(loginForm){
    loginForm.addEventListener('submit',e=>{
        e.preventDefault();
        const email=document.getElementById('email').value;
        const password=document.getElementById('password').value;  
        login(email,password);
    });
}

    //! This is for logout
if(logoutBtn){
    logoutBtn.addEventListener('click',logout);
}

//! This is for reading the values from the Front end for details changes using api
if(userDataForm){
    userDataForm.addEventListener('submit',e=>{
        e.preventDefault();
        //Here we are creating a form for sending the imgaes
        const form=new FormData();
        form.append('name',document.getElementById('name').value);
        form.append('email',document.getElementById('email').value);
        form.append('photo',document.getElementById('photo').files[0]);
        // const email=document.getElementById('email').value;
        // const name=document.getElementById('name').value;
        console.log(form);
        updatePass(form,'data');
        // updatePass({name,email},'data');
    })
}

//! This is for changing the pasword with the help of an api like we did for user info changes
if(userPasswordForm){
    userDataForm.addEventListener('submit',e=>{
        e.preventDefault();
        const new_password=document.getElementById('password').value;
        const password=document.getElementById('password-current').value;
        const passwordConfirm=document.getElementById('password-confirm').value;
        updatePass({password,passwordConfirm,new_password},'password');
    })
}
