export const hideAlert=() =>{
    const el=document.querySelector('.alert');
    if(el){
        el.parentElement.removeChild(el);
    }
}

// Type is either 'success' or 'failure'
export const showAlert=(type,message) =>{
    hideAlert();
    const markup=`<div class="alert alert--${type}"> ${message} </div>`;
    // here afterbegin means that it will come after the body and at the top of the body
    document.querySelector('body').insertAdjacentHTML('afterbegin',markup);
    window.setTimeout(hideAlert,5000)
}