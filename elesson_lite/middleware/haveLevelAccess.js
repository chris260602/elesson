export default function ({ store, redirect }) {
    // If the user is not authenticated

    if(!store.state.authentication.currentUser.have_access.split(',').includes('levels')) return redirect('/');

    return redirect;
}
