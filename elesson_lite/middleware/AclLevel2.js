import collect from 'collect.js';

export default function ({ store, redirect }) {
    // If the user is not authenticated
    var roles = store.state.auth.user.roles
   
    if(store.state.auth.user.child_id){
        return redirect('/errors/404');
    }
    
}
