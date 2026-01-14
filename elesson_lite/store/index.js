window.collect = require("collect.js");


export const state = () => ({
    drawer: true,
    isLoading: false,
    alert: {
        color: "red lighten-2",
        text : "You session is expired, please relogin",
        trigger : false,
    },
    breadcrumbs: [
        {
            text: 'Dashboard'
        }
    ],
})

export const getters = {
    breadcrumbs(state) {
        return state.breadcrumbs;
    },
    isLoading(state) {
        return state.isLoading;
    },
    getAlert(state) {
        return state.alert;
    },
};

export const mutations = {
    updateBreadcrumbs(state, payload) {
        state.breadcrumbs = payload;
    },
    drawer(state, val) {
        state.drawer = val
    },
    updateIsLoadingState(state, val) {
        state.isLoading = val
    },
    setAlert(state, val) {
        state.alert = val
    }
};

export const actions = {
    updateBreadcrumbsList({commit}, item) {
        console.log(item);
        console.log(commit);
        commit('updateBreadcrumbs', true);
    },
    isLoading({commit}, item) {
        commit('updateIsLoadingState', item);
    },
    alertGlobal({commit}, item) {
        commit('setAlert', item);
    },
};


export const strict = false;