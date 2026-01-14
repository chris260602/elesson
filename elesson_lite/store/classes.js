export const state = () => ({
    list:[]
});

export const getters = {
    getList(state){
        return state.list;
    }
};

export const mutations = {
    updateList(state,payload){
        state.list = payload;
    }
};

export const actions ={
    initList(context){
        this.$axios.get('classes')
        .then((response)=>{
            context.commit('updateList', response.data.data);
            context.commit('updateIsLoadingState', false, { root: true });
        })
    }
};