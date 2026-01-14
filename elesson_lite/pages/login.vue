<template>
    <v-app id="login" class="primary">
        <v-content>
            <v-container fluid fill-height>
                <v-layout align-center justify-center>
                    <v-flex xs12 sm8 md4 lg4 style="margin-top: -100px">
                      <h1 class="text-center mt-10" style="font-size: 38px; line-height: 50px; color: #FFF">
                        Elearning Portal
                      </h1>
                        <v-form @submit.prevent="login()">
                            <v-card class="elevation-1 pa-3">
                                <v-card-text>
                                    <div class="layout column align-center">
                                        <img src="../static/MMlogoTagline.jpeg" height="140">
                                        <!--                  <h1 class="flex my-4 primary&#45;&#45;text">Material Admin Template</h1>-->
                                    </div>
                                    <v-text-field
                                            label="Login"
                                            name="login"
                                            color="primary"
                                            prepend-icon="mdi-account"
                                            type="text"
                                            autofocus
                                            v-model="model.username"
                                    ></v-text-field>
                                    <v-text-field
                                            id="password"
                                            label="Password"
                                            color="primary"
                                            name="password"
                                            prepend-icon="mdi-lock"
                                            :rules="passwordRules"
                                            type="password"
                                            v-model="model.password"
                                    ></v-text-field>
                                </v-card-text>
                                <v-card-actions>
                                    <v-row align="center">
                                        <v-spacer></v-spacer>
                                        <v-col class="text-center" cols="4" sm="4">
                                            <div>
                                                <v-btn block color="primary" dark type="submit" :loading="loading">
                                                    Login
                                                </v-btn>
                                            </div>
                                        </v-col>
                                    </v-row>
                                </v-card-actions>
                            </v-card>
                            <v-alert type="warning" class="mt-2" :value="auth_error">
                                {{auth_error_message}}
                            </v-alert>


                            <div class="">
                                <v-alert
                                        class="mt-3"
                                        border="top"
                                        :color="alertGlobal.color"
                                        dark
                                        v-if="alertGlobal.trigger"
                                >
                                    {{ alertGlobal.text }}
                                </v-alert>
                            </div>
                        </v-form>
                    </v-flex>
                </v-layout>
            </v-container>
        </v-content>
    </v-app>
</template>

<style>
    .fixed-bottom-center {
        position: fixed;
        left: 50%;
        bottom: 0%;
        transform: translate(-50%, -50%);
    }
</style>
<script>
    import {mapGetters} from 'vuex';

    export default {
        middleware: ['notAuthenticated'],
        props: {
            source: String,
        },
        layout: 'default',
        data: () => ({
            drawer: null,
            loading: false,
            auth_error: false,
            auth_error_message: "error",
            model: {
                username: '',
                password: ''
            },
            emailRules: [
                v => !!v || 'E-mail is required',
                v => /.+@.+/.test(v) || 'E-mail must be valid'
            ],
            passwordRules: [
                v => !!v || 'Password is required',
            ],
        }),
        methods: {
            async login() {
                this.auth_error = false;
                this.loading = true;
                this.$store.dispatch('validation/setLoading')

                this.$auth
                .loginWith('local', {
                    data: { username: this.model.username, password: this.model.password }
                })
                .then((response) => {
                    this.$auth.setUser(response.data.user)
                    this.$store.dispatch('validation/clearLoading');
                    setTimeout(() => {
                    this.model.username = this.model.password = ''
                    }, 300)
                })
                .catch((error) => {
                    if (error.response.data.error == 'Unauthorized') {
                        this.auth_error_message = "Incorrect username or password";
                        this.auth_error = true;
                        this.loading = false;
                    }
                    if (error.response.data.status == 402) {
                        this.auth_error_message = err.response.data.error;
                        this.auth_error = true;
                        this.loading = false;
                    }
                    if(error.response.data){
                        this.auth_error_message = error.response.data.error;
                        this.auth_error = true;
                        this.loading = false;
                    }
                    this.$store.dispatch('validation/clearLoading')

                })

            }
        },
        head() {
            return {
                title: 'Login',
                meta: [
                    // hid is used as unique identifier. Do not use `vmid` for it as it will not work
                    {hid: 'description', name: 'description', content: 'OIS Bizcraft portal login page.'}
                ]
            }
        },
        watch: {},
        computed: {
            ...
              mapGetters({
                  alertGlobal: 'getAlert'
              }),
        }

    };
</script>
<style scoped lang="css">
    #login {
        height: 50%;
        width: 100%;
        position: absolute;
        top: 0;
        left: 0;
        content: "";
        z-index: 0;
    }
</style>
