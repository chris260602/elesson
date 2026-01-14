<template>
    <v-container grid-list-xl fluid pl-5>
        <v-layout row wrap>
            <nuxt-link class="home-button" to="/"><v-icon>mdi-home</v-icon></nuxt-link>
            <v-breadcrumbs v-if="breadcrumbs" class="pl-3 pt-5" :items="breadcrumbs" divider=">"></v-breadcrumbs>
            <v-breadcrumbs v-else class="pl-3 pt-5" :items="breadcrumbsManual" divider=">"></v-breadcrumbs>
            <v-spacer></v-spacer>
        </v-layout>
    </v-container>
</template>

<style>
    .home-button{
        text-decoration: none;
        margin-top: 15px;
    }
</style>
<script>
    import {mapGetters} from 'vuex';
    import menu from '@/api/menu';

    export default {
        middleware: 'authenticated',
        data() {
            return {
                title: ''
            };
        },
        computed: {
            ...
              mapGetters({
                  breadcrumbsManual: 'breadcrumbs',
              }),
            breadcrumbs: function () {
                let breadcrumbs = [];
                menu.forEach(item => {
                    if (item.items) {
                        let child = item.items.find(i => {
                            return i.href === this.$route.path;
                        });
                        if (child) {
                            breadcrumbs.push({text: item.title});
                            breadcrumbs.push({text: child.title, disabled: true});
                            this.title = child.title;
                        }
                    } else {
                        if (item.href === this.$route.path) {
                            this.title = item.title;
                            breadcrumbs.push({text: item.title});
                        }
                    }
                });
                return breadcrumbs;
            },
        }
    };
</script>
