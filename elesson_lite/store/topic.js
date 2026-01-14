export const state = () => ({
    topic:[]
});

export const getters = {
    topic(state){
        return state.topic;
    }
};

export const mutations = {
    updateTopic(state,payload){
        state.topic = payload;
    }
};

export const actions ={
    getTopic({commit}){
        this.$axios.get('topic')
        .then((response)=>{
            commit('updateTopic', response.data.data);
        }).finally(()=>{
            commit('updateIsLoadingState', false, { root: true });
        })
    }
};