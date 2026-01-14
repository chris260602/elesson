export const state = () => ({
  list: []
})

export const getters = {
  getList(state) {
    return state.list
  }
}

export const mutations = {
  updateList(state, payload) {
    state.list = payload
  }
}

export const actions = {
  async getList({ commit }) {
    await this.$axios.get('download/zipped/list').then((resp) => {
      commit('updateList', resp.data.data)
      // commit('updateIsLoadingState', false, { root: true })
    })
  }
}
