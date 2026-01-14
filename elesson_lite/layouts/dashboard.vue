<template>
    <v-app dark>

        <app-toolbar class="app--toolbar"></app-toolbar>

        <v-content>
            <v-container>
                <page-header></page-header>
                <nuxt/>
            </v-container>
            <v-dialog
                    v-model="isLoading"
                    persistent
                    width="300"
            >
                <v-card
                        color="primary"
                        dark
                >
                    <v-card-text>
                        <p class="mb-0 pt-2">Loading...</p>
                        <v-progress-linear
                                indeterminate
                                color="white"
                                class="mb-0"
                        ></v-progress-linear>
                    </v-card-text>
                </v-card>
            </v-dialog>
        </v-content>
    </v-app>
</template>
<style>
    th[role="columnheader"]{
        font-size: 15px!important;
        font-weight: 900!important;
        color: #353535!important;
    }
    .swal2-container{
        font-family: sans-serif!important;
    }
    page-enter-active, .page-leave-active {
        transition: all .30s ease-out;
    }
    .page-enter, .page-leave-active {
        opacity: 0;
        transform-origin: 50% 50%;
    }
    .swal2-styled:focus{
        box-shadow: 0 0 0 0px #fff, 0 0 0 0px #fff!important;
    }
</style>
<script>
    import {mapGetters} from 'vuex';
    import Loading from 'vue-loading-overlay';
    // Import stylesheet
    import 'vue-loading-overlay/dist/vue-loading.css';
    import AppToolbar from '@/components/AppToolbar'
    import AppDrawer from '@/components/AppDrawer'
    import PageHeader from '@/components/PageHeader'

    export default {
        middleware : ['auth'],
        components: {
            AppToolbar,
            AppDrawer,
            PageHeader,
            Loading
        },
        mounted(){
        },
        watch: {
            isLoading (val) {
                if (!val) return
            },
        },
        data() {
            return {
                dialog: true,
                fullPage: true,
                clipped: false,
                drawer: false,
                fixed: false,
                items: [
                    {
                        icon: 'mdi-apps',
                        title: 'Welcome',
                        to: '/'
                    },
                    {
                        icon: 'mdi-chart-bubble',
                        title: 'Inspire',
                        to: '/inspire'
                    }
                ],
                miniVariant: false,
                right: true,
                rightDrawer: false,
                title: 'Vuetify.js'
            }
        },
        computed: {
            ...
              mapGetters({
                  isLoading: 'isLoading',
                  authUser: 'authentication/getUser',
              }),
        }
    }
</script>
