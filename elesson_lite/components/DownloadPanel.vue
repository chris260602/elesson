<template>
<v-layout>
    <div
        v-if="preparingList.length > 0"
        style="position: fixed;
              bottom: 28px;
              right: 20px;
              width: 400px;"
    >
        <v-expansion-panels dark>
        <v-expansion-panel>
          <v-btn
              text
              icon
              :loading="isLoading"
              style="position: absolute;
                  z-index: 1000;
                  top: 5px;
                  left: 180px;"
              @click="initialize(true)"
          >
            <v-icon>cached</v-icon>
          </v-btn>
          <v-expansion-panel-header color="primary" style="min-height: 48px!important;">
            <div>
              Preparing download
            </div>
          </v-expansion-panel-header>
           <v-expansion-panel-content color="white" class="black--text pt-3" style="max-height: 250px; overflow: auto;">
            <v-list two-line light>
              <template v-for="(item, index) in preparingList">
                <v-list-item :key="index" class="px-0">
                  <v-list-item-avatar>
                    <v-icon>source</v-icon>
                  </v-list-item-avatar>

                  <v-list-item-content>
                    <v-list-item-title v-text="item.name"></v-list-item-title>
                    <v-list-item-subtitle
                        v-if="item.status !=='completed'"
                        v-text="item.status+' '+item.prepared + ' of ' + item.total"
                    ></v-list-item-subtitle>
                    <v-list-item-subtitle
                        v-else
                        v-text="item.status"
                    ></v-list-item-subtitle>
                  </v-list-item-content>
                  <v-list-item-action>
                    <template v-if="item.status == 'completed'">
                      <v-layout>
                        <v-btn icon @click="download(item)">
                          <v-icon color="teal">
                            mdi-download
                          </v-icon>
                        </v-btn>
                        <v-btn icon @click="destroy(item)">
                          <v-icon color="red darken-1">
                            mdi-delete
                          </v-icon>
                        </v-btn>
                      </v-layout>
                    </template>
                    <template v-else>
                      <v-progress-circular
                          
                          :rotate="-90"
                          :size="40"
                          :width="3"
                          :value="getPercentage(item)"
                          color="teal"
                      >
                        <span style="font-size: 13px">{{ getPercentage(item) }}%</span>
                      </v-progress-circular>
                    </template>
                  </v-list-item-action>
                </v-list-item>
              </template>
            </v-list>
          </v-expansion-panel-content>
        </v-expansion-panel>
        </v-expansion-panels>
    </div>
</v-layout>
</template>
<script>
import { mapGetters } from 'vuex'
export default {
    name: 'download-panel',
    data() {
        return {    
        }
    },
    computed: {
    ...mapGetters({
      preparingList: 'downloads/getList',
    }),
    isLoading: {
        get() {
            return this.$store.getters.isLoading
        },
        set() {}
        }
    },
    mounted() {
        this.initialize()
    },
    methods: {
        initialize(refresh = false) {
            this.$store.dispatch('downloads/getList')
        },
        getPercentage(item){
          var number = Math.floor((item.prepared / item.total) * 100);
          if(number == 100 )
          {
            number = 99;
          }
            return number;
        },
        download(item) {
        this.$axios
            .post('/download/zipped/download/' + item.id, { status: 'downloaded' })
            .then((resp) => {
                const token = this.$auth
                    .getToken('local')
                    .toString()
                    .replace('Bearer ', '')

                const url = process.env.MAIN_URL + 'download/' + resp.data.name

                const params = encodeURIComponent(window.btoa(resp.data.download_url))
                window.setTimeout(function() {
                const link = document.createElement('a')
                link.href = url + '?token=' + token + '&smlsi21=' + params
                link.target = '_blank'
                link.click()
                }, 500)

                const index = this.preparingList.indexOf(item)
                this.preparingList.splice(index, 1)
            })
        },
        destroy(item) {
            this.$axios
                .post('/download/zipped/download/' + item.id, { status: 'removed' })
                .then((resp) => {
                    const index = this.preparingList.indexOf(item)
                    this.preparingList.splice(index, 1)
                })
        },
    }
}
</script>