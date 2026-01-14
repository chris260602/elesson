import collect from 'collect.js';

export default function ({ store, redirect }) {
    // If the user is not authenticated
    var roles = store.state.auth.user.roles
    
    var status = [];
    
    roles.map(item => {
        if(item == 'Admin'){
            status.push(true)
        }else if(item == 'Principal'){
            status.push(true)
        }
    });
   
    if(!status.includes(true)){
        return redirect('/errors/404');
    }
    
}
