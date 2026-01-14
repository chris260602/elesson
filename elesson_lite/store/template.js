
export const state = () => ({
    template:[],
    cloned_years:[]
});

export const getters = {
    template(state){
        return state.template;
    },
    cloned_years(state){
        return state.cloned_years
    }
};

export const mutations = {
    updateTemplate(state,payload){
        state.template = payload;
    },
    updateClonedYear(state,payload){
        state.cloned_years = collect(payload).reverse().all()
    }
};

export const actions ={
    getTemplate({commit}){
        commit('updateTemplate', []);
        this.$axios.get('e-lesson/template?limit=999')
        .then((response)=>{
            commit('updateTemplate', response.data.data);
        }).finally(()=>{
            commit('updateIsLoadingState', false, { root: true });
        })
    },
    async getClonedYears({commit}){
        await this.$axios.get('e-lesson/archived-years/template')
        .then((response)=>{
            commit('updateClonedYear', response.data.data);
        })
    }
};