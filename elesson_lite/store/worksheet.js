import {collect} from "collect.js";
export const state = () => ({
    worksheet:[],
    year:[],
    cloned_years:[]
});

export const getters = {
    worksheet(state){
        return state.worksheet;
    },
    year(state){
        return state.year;
    },
    cloned_years(state){
        return state.cloned_years
    }
};

export const mutations = {
    updateWorksheet(state,payload){
        state.worksheet = payload;
    },
    updateYear(state,payload){
        state.year = payload;
    },
    updateClonedYear(state,payload){
        state.cloned_years = collect(payload).reverse().all()
    }
};

export const actions ={
    async getWorksheet({commit}){
        await this.$axios.get('e-lesson/worksheet')
        .then((response)=>{
            commit('updateWorksheet', response.data.data);
            commit('updateIsLoadingState', false, { root: true });
        })
    },
    async getYear({commit}){
        await this.$axios.get('e-lesson/archiveable-years/worksheets')
        .then((response)=>{
            commit('updateYear', response.data.data);
        })
    },
    async getClonedYears({commit}){
        await this.$axios.get('e-lesson/archived-years/worksheets')
        .then((response)=>{
            commit('updateClonedYear', response.data.data);
        })
    }
};