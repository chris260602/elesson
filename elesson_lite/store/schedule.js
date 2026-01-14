import {collect} from "collect.js";

export const state = () => ({
    schedule:[]
});

export const getters = {
    schedule(state){
        return state.schedule;
    }
};

export const mutations = {
    updateSchedule(state,payload){
        state.schedule = collect(payload).pluck("display_val");
    }
};

export const actions ={
    getSchedule(context){
        this.$axios.get('schedule')
        .then((response)=>{
            context.commit('updateSchedule', response.data.data);
        })
    }
};