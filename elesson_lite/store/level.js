export const state = () => ({
    level:[],
    allowedLevel:[]
});

export const getters = {
    level(state){
        return state.level;
    },
    allowedLevel(state){
        return state.allowedLevel;
    }
};

export const mutations = {
    updateLevel(state,payload){
        state.level = payload;
    },
    updateAllowedLevel(state,payload){
        state.allowedLevel = payload;
    }
};

export const actions ={
    getLevel(context){
        this.$axios.get('level')
        .then((response)=>{
            context.commit('updateLevel', response.data.data);
        })
    },
    getAllowedLevel(context,item){
        if(item != "new"){
            this.$axios.get('e-lesson/allowed-level?edit='+item.id)
                .then((response)=>{
                context.commit('updateAllowedLevel', response.data.data);
            })
        }else{
            this.$axios.get('e-lesson/allowed-level')
            .then((response)=>{
                context.commit('updateAllowedLevel', response.data.data);
            })
        }
    }
};