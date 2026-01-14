<template>
    <div style="height: 80vh">
        <v-container
                class="fill-height"
                fluid
        >
            <v-row
                    align="center"
                    justify="center"
            >
                <p class="font-weight-black title indigo--text">You are not able to access this page</p>
            </v-row>
        </v-container>
    </div>
</template>

<script>
    import Logo from '~/components/Logo.vue'
    import VuetifyLogo from '~/components/VuetifyLogo.vue'

    export default {
        layout: 'dashboard',
        components: {
            Logo,
            VuetifyLogo
        }
    }
</script>
