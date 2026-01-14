import { getLocalUser } from  '@/plugins/mixins/auth-general'

var users = getLocalUser();

export const state = () => ({
    token: null,
    users: {},
    currentUser: users,
    loggedIn :false,
    isRefresh : false,
});

export const getters = {
    errors(state) {
        return state.errors;
    },
    loading(state) {
        return state.submit_loading;
    },
    loggedIn(state) {
        return state.loggedIn;
    },
    getUser(state){
        return state.currentUser;
    }
};

export const mutations = {
    setCurrentUser(state,auth){
        this.$axios.setHeader('Authorization', 'Bearer ' + auth.token)
        state.currentUser = auth
        state.loggedIn = true
        localStorage.setItem("auth", JSON.stringify(auth));
    },
    updateCurrentUserDetails(state,data){
        if (localStorage.getItem('auth')) {
            var authOld = JSON.parse(localStorage.getItem('auth'));

            var auth = {
                expires_in  : authOld.expires_in,
                token       : authOld.token,
                token_type  : authOld.token_type,
                user        : data,
            }
        }
        localStorage.setItem("auth", JSON.stringify(auth));
    },
    refreshToken(state){
        if (localStorage.getItem('auth')) {
            var auth = JSON.parse(localStorage.getItem('auth'));
            if(new Date().getTime() >= +auth.refresh_in && new Date().getTime() <= +auth.expired_in && !state.isRefresh){
                console.log('refresh auth');
                state.isRefresh = true;
                this.$axios.get('auth/refresh') .then((response) => {
                    response.data.logged_on = new Date().getTime();
                    response.data.refresh_in = new Date().getTime() + response.data.expired_in * 500;
                    response.data.expired_in = new Date().getTime() + response.data.expired_in * 1000;

                    localStorage.setItem("auth", JSON.stringify(response.data));

                    this.$axios.setHeader('Authorization', 'Bearer ' + response.data.token);
                    state.currentUser = response.data;
                    state.isRefresh = false;
                });
            }
        }
    },
    logout(state) {
        localStorage.removeItem("auth");
        state.loggedIn = false;
        state.currentUser = false;
        this.$axios.get('auth/logout')
        this.$axios.setHeader('Authorization', {})
    },
};

export const actions = {
    setAuth({commit}, auth){
        commit('setCurrentUser', auth);
    },
    updateUser({commit}, data){
        commit('updateCurrentUserDetails', data);
    },
    checkAuth({commit}){
        commit('refreshToken');
    },
    logout({commit}){
        commit('logout');
    },
    redirectLogin({commit}){
        commit('logout');
    }
};

