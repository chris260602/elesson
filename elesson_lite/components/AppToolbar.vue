<template>
    <div id="inspire">

        <v-app-bar
                app
                clipped-right
                color="primary"
                dark
        >
<!--            <template v-if="$auth.user.child_id">-->
<!--                <img src="../static/logo.png" height="45" alt="Vue Material Admin Template">-->
<!--            </template>-->
<!--            <template v-else>-->
                <v-app-bar-nav-icon @click.stop="drawer = !drawer"></v-app-bar-nav-icon>
<!--            </template>-->
                <h2 style="margin-left:32px"> E-Learning </h2>

<!--            <v-toolbar-title>Toolbar</v-toolbar-title>-->
            <v-spacer></v-spacer>
            <v-btn icon @click="handleFullScreen()">
                <v-icon>mdi-fullscreen</v-icon>
            </v-btn>
<!--            <v-menu offset-y origin="center center" class="elelvation-1" :nudge-right="140" :nudge-bottom="14"-->
<!--                    transition="scale-transition">-->
<!--                <template v-slot:activator="{ on }">-->
<!--                    <v-btn icon v-on="on">-->
<!--                        <v-badge color="primary" overlap>-->
<!--                            <span slot="badge">3</span>-->
<!--                            <v-icon medium>mdi-bell</v-icon>-->
<!--                        </v-badge>-->
<!--                    </v-btn>-->
<!--                </template>-->
<!--                <notification-list></notification-list>-->
<!--            </v-menu>-->
<!--            <v-menu offset-y origin="center center" :nudge-right="140" :nudge-bottom="10" transition="scale-transition">-->
<!--                <template v-slot:activator="{ on }">-->
                    <v-btn
                            dark
                            icon
                            @click="logout()"
                    >
                        <v-icon>forward</v-icon>

<!--                        <v-icon medium>mdi-account</v-icon>-->
<!--                        <v-avatar size="30px" v-if="user.avatar">-->
<!--                            <v-img :src="user.avatar | fullURL" @error="imageLoadError"/>-->
<!--                        </v-avatar>-->
<!--                        <v-progress-circular v-else-->
<!--                                indeterminate-->
<!--                                color="amber"-->
<!--                        ></v-progress-circular>-->
                    </v-btn>
<!--                </template>-->

<!--                <v-list>-->
<!--                    <v-list-item-->
<!--                            v-for="(item, i) in items"-->
<!--                            :key="item.title"-->
<!--                            :to="item.href"-->
<!--                            link-->
<!--                    >-->
<!--                        <v-list-item-action>-->
<!--                            <v-icon>{{ item.icon }}</v-icon>-->
<!--                        </v-list-item-action>-->
<!--                        <v-list-item-title>{{ item.title }}</v-list-item-title>-->

<!--                    </v-list-item>-->
<!--                    <v-list-item @click="logout()" :to="'#'">-->
<!--                        <v-list-item-action>-->
<!--                            <v-icon>mdi-fullscreen-exit</v-icon>-->
<!--                        </v-list-item-action>-->
<!--                        <v-list-item-title>Logout</v-list-item-title>-->
<!--                    </v-list-item>-->
<!--                </v-list>-->
<!--            </v-menu>-->
        </v-app-bar>
<!--        <template v-if="!$auth.user.child_id">-->
        <v-navigation-drawer
                v-model="drawer"
                app
        >
            <v-toolbar color="primary" class="d-flex justify-center" dark>
                <img src="../static/MMLogoTag.png" height="32" alt="Vue Material Admin Template">
<!--                <v-toolbar-title class="ml-0 pl-3">-->
<!--                    <span class="hidden-sm-and-down">OIS Bizcraft</span>-->
<!--                </v-toolbar-title>-->
            </v-toolbar>
            <v-list>
                <template v-for="(item, i) in menus">
                    <template v-if="isAllowed(item) && !item.items">
                        <div :key="item.title">
                        <v-list-item :to="item.to" color="primary" >
                            <v-list-item-action>
                            <v-icon>{{ item.icon }}</v-icon>
                            </v-list-item-action>
                            <v-list-item-content>
                            <v-list-item-title class="caption">{{ item.title }}</v-list-item-title>
                            </v-list-item-content>
                        </v-list-item>
                        </div>
                    </template>
                    <template v-else-if="item.items && isAllowed(item)">
                        <v-list-group :prepend-icon="item.icon" :value="false" :key="item.title">

                        <template v-slot:activator>
                            <v-list-item-title class="caption">{{item.title}}</v-list-item-title>
                        </template>

                        <template v-for="(value, i) in item.items">
                            <template v-if="!value.items">
                            <v-list-item :key="i" :to="value.to" color="primary">
                                <v-list-item-action>
                                <v-icon>{{ value.icon }}</v-icon>
                                </v-list-item-action>
                                <v-list-item-content>
                                <v-list-item-title  class="caption" >{{value.title}}</v-list-item-title>
                                </v-list-item-content>
                            </v-list-item>
                            </template>
                            <template v-else>
                            <v-list-group sub-group :key="i" :value="false" color="primary">
                                <template v-slot:activator>
                                <v-list-item-content>
                                    <v-list-item-title class="ml-2 caption">{{value.title}}</v-list-item-title>
                                </v-list-item-content>
                                </template>

                                <template v-if="value.reverse == true">
                                <template v-for="(element, index) in reverseItem(value.items)">
                                    <v-list-item :key="index" :to="element.to" color="primary">
                                    <v-list-item-action>
                                    <v-icon>{{ value.icon }}</v-icon>
                                    </v-list-item-action>
                                    <v-list-item-content>
                                    <v-list-item-title  class="caption">{{element.title}}</v-list-item-title>
                                    </v-list-item-content>
                                    </v-list-item>
                                </template>
                                </template>

                                <template v-else>
                                <template v-for="(element, index) in value.items">
                                    <v-list-item :key="index" :to="element.to" color="primary">
                                    <v-list-item-action>
                                    <v-icon>{{ value.icon }}</v-icon>
                                    </v-list-item-action>
                                    <v-list-item-content>
                                    <v-list-item-title class="caption">{{element.title}}</v-list-item-title>
                                    </v-list-item-content>
                                    </v-list-item>
                                </template>
                                </template>
                            </v-list-group>
                            </template>
                        </template>

                        </v-list-group>
                    </template>



                </template>
            </v-list>
        </v-navigation-drawer>

        <v-navigation-drawer
                v-model="left"
                fixed
                temporary
        ></v-navigation-drawer>
<!--        </template>-->
    </div>
</template>
<script>
    // import NotificationList from '@/components/widgets/list/NotificationList';
    import {mapGetters} from 'vuex';
    import menu from '@/api/menu';
    import Util from '@/util';
    import collect from 'collect.js';

    export default {
        name: 'app-toolbar',
        data: () => ({
            drawer: null,
            drawerRight: null,
            right: false,
            left: false,
            menus :  menu,
            items: [
                {
                    title: 'Profile',
                    group: 'apps',
                    icon: 'mdi-account',
                    name: 'Profile',
                    href: '/user-profile'
                }
            ],
        }),
        filters: {
            fullURL: function (value) {
                return process.env.MAIN_URL + '/files/avatars/avatar.png';
            },
            reversal: function (value) {
                return collect(value).slice().reverse().all();
            }
        },
        mounted(){
            // if(JSON.parse(localStorage.getItem("auth"))){
            // }else{
            //     this.$store.dispatch('authentication/logout');
            //     this.$router.push('/login');
            // }
        },
        computed: {
            toolbarColor() {
                return this.$vuetify.options.extra.mainNav;
            },
            ...
              mapGetters({
                  authUser: 'authentication/getUser',
              }),
        },
        methods: {
            isAllowed(item) {
                var status = [];

                if(item.roles.length == 0){
                  return true;
                }
                if(item.roles.length > 0){
                    if(this.$auth.user.child_id){
                        return false
                    }else {
                        if (item.roles.includes('excludeStudent')) {
                            return true
                        }else{
                            if (this.$auth.user.roles && this.$auth.user.roles.length > 0 && item.roles.length > 0) {
                                item.roles.map(item => {
                                    status.push(this.$auth.user.roles.includes(item));
                                });
                                return status.includes(true);
                            }else{
                                return false
                            }
                        }
                    }
                }
            },
            logout() {

                this.$auth.logout().then(() => {
                        this.$store.dispatch('alertGlobal', {
                        color: "primary",
                        text : "You have logged out",
                        border : "bottom",
                        trigger : true,
                    });
                    setInterval(() => {
                        this.$store.dispatch('alertGlobal', {
                            color: "primary",
                            text : "You have logged out",
                            border : "bottom",
                            trigger : false,
                        });
                    }, 4000)
                    // this.$store.dispatch('isLoading', false)
                })
                // this.$store.dispatch('authentication/logout').then((response) => {
                //     this.$router.push('/login');
                // });
            },
            imageLoadError(){

            },
            toggleDrawer() {
                this.$store.commit('toggleDrawer')
            },
            handleFullScreen() {
                Util.toggleFullScreen();
            },
            reverseItem(item){
                return collect(item).reverse().all()
            }
        }
    };
</script>
