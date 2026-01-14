const objectAssignDeep = require(`object-assign-deep`);

export const state = () => ({
    list:[],
    url: '',
    listSortByDesc: '',
    listSortBy: '',
    options: {
        itemsPerPage: 5,
        totalItems: 0,
        page: 1,
        refresh: false,
        meta: {
            total: 0
        }
    },
    paginateLoad: false
});

export const getters = {
    getList(state){
        return state.list;
    },
    getOptions(state) {
        return state.options
    },
    getPaginateLoad(state) {
        return state.paginateLoad
    }
};

export const mutations = {
    updateWorksheet(state,payload){
        state.list = payload;
    },
    mergeArray(state, payload) {
        state[payload.property] = state[payload.property].concat(payload.with)
    },
    mutate(state, payload) {
        state[payload.property] = payload.with
    },
    commitStore(state, payload) {
        if (state.listSortBy !== '') {
            state.list = collect(state.list)
              .push(payload.data)
              .sortBy(state.listSortBy)
              .all()
        } else {
            state.list = collect(state.list)
              .push(payload.data)
              .sortByDesc(state.listSortByDesc)
              .all()
        }
    },
    commitInsert(state,payload){
        collect(state.list).prepend(payload.data)
    },
    commitUpdate(state, payload) {
        const index = state.list.indexOf(
          collect(state.list)
            .where('id', payload.data.id)
            .first()
        )
        objectAssignDeep(state.list[index], payload.data)
    },
    commitDestroy(state, payload) {
        const index = state.list.indexOf(
          collect(state.list)
            .where('id', payload.data.id)
            .first()
        )
        state.list.splice(index, 1)
    },
};

export const actions ={
    initialize({ commit, state }, payload) {
        const year = payload.year
        if (state.list.length == 0 || payload.loading) {
            commit('updateIsLoadingState', true, { root: true })

            commit('mutate', {
                property: 'list',
                with: []
            })

            commit('mutate', {
                property: 'options',
                with: {
                    itemsPerPage: 5,
                    totalItems: 0,
                    refresh: true,
                    page: 1,
                    meta: {
                        total: 0
                    }
                }
            })
        }

        commit('mutate', {
            property: 'paginateLoad',
            with: true
        })

        let items = payload.loading ? [] : state.list
        let total = payload.loading ? 0 : state.options.totalItems
        let page = payload.loading ? 1 : state.options.page
        let meta = payload.loading ? {} : state.options.meta
       
        const vm = state
        new Promise((resolve, reject) => {
            const { sortBy, sortDesc, page, itemsPerPage } = vm.options
            
            const limit = 200
            let url = 'e-lesson/archived/template/'+year+'?limit=' + limit + '&page=' + vm.options.page

            let items = []
            let meta = []
            let total = 0
            let targetPage = vm.options.page

            this.$axios
              .get(url)
              .then((response) => {
                  items = response.data.data
                  meta = response.data.meta
                  total = response.data.meta.total
              })
              .catch((e) => {
                  if (this.$axios.isCancel(e)) {
                      console.warn('post Request canceled')
                  }
                  console.error(e)
              })
              .finally(() => {
                  resolve({
                      items,
                      total,
                      meta,
                      targetPage
                  })
              })
        })
          .then((data) => {
              items = data.items
              total = data.total
              meta = data.meta
              page = data.targetPage
          })
          .finally(() => {
              let options = objectAssignDeep({}, state.options)
              options.totalItems = total
              options.page = page + 1
              commit('mutate', {
                  property: 'options',
                  with: {
                      refresh: true,
                      page: options.page
                  }
              })
              options.meta = meta
              options.refresh = false
              commit('mergeArray', {
                  property: 'list',
                  with: items
              })
              // }
              commit('updateIsLoadingState', false, { root: true })

              if (options.meta && options.meta.total > state.list.length) {
                  const commit2 = commit
                  setTimeout(function() {
                      commit2('mutate', {
                          property: 'options',
                          with: options
                      })
                  }, 300)
              } else {
                  commit('mutate', {
                      property: 'paginateLoad',
                      with: false
                  })

              }
          })
    },
    setOptions({ commit }, payload) {
        commit('mutate', {
            property: 'options',
            with: payload
        })
    },
    manualStore({ commit }, item) {
        commit('commitStore', item)
    },
    manualInsert({ commit }, item) {
        commit('commitInsert', item)
    },
    manualUpdate({ commit }, item) {
        commit('commitUpdate', item)
    },
    manualDestroy({ commit }, item) {
        commit('commitDestroy', item)
    }
};