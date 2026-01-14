export default function({ store }){
   const user = store.state.authentication.currentUser

   if (user){
       store.dispatch('authentication/setAuth', user);
   }
}