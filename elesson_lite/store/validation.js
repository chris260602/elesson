export const state = () => ({
    errors: {},
    submit_loading: false,
});

export const getters = {
    errors(state) {
        return state.errors;
    },
    loading(state) {
        return state.submit_loading;
    }
};

export const mutations = {
    SET_VALIDATION_ERRORS(state, errors){
        state.errors = errors;
    },
    SET_LOADING(state, loading){
        state.submit_loading = loading;
    }
};

export const actions = {
    setErrors({ commit }, errors){
        commit('SET_VALIDATION_ERRORS', errors);
    },
    clearErrors({ commit }){
        commit('SET_VALIDATION_ERRORS', {});
    },
    setLoading({ commit }){
        commit('SET_LOADING', true);
    },
    clearLoading({ commit }){
        commit('SET_LOADING', false);
    },
    testItems({ commit }, test){
        localStorage.setItem("test", JSON.stringify(test));
        commit('SET_LOADING', false);
    }
};