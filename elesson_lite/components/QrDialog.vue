<template>
<v-dialog v-model="$attrs.modal" width="600" persistent>
    <v-card :loading="$attrs.qr_loading">
        <v-card-title>
        QR Code
        </v-card-title>
       <v-container class="pl-6" v-if="$attrs.data">
            <template v-if="$attrs.data.type">
                <v-row class="mt-0" dense align-content="center">
                    <v-col class="font-weight-bold " cols="2">Title</v-col>
                    <v-col >: {{$attrs.data.title}}</v-col>
                </v-row>
            </template>
            <template v-else>
                <v-row class="mt-0" dense align-content="center">
                    <v-col class="font-weight-bold " cols="2">Title</v-col>
                    <v-col >: {{$attrs.data.title}}</v-col>
                </v-row>
                <v-row class="mt-0" dense align-content="center">
                    <v-col class="font-weight-bold " cols="2">Year</v-col>
                    <v-col >: {{$attrs.data.year}}</v-col>
                </v-row>
                <v-row class="mt-0" dense align-content="center">
                    <v-col class="font-weight-bold " cols="2">Level</v-col>
                    <v-col >: P{{$attrs.data.level}}</v-col>
                </v-row>
                <v-row class="mt-0" dense align-content="center">
                    <v-col class="font-weight-bold " cols="2">Topic</v-col>
                    <v-col >: {{$attrs.data.topicName}}</v-col>
                </v-row>
            </template>
        </v-container>
        <v-card-text v-if="$attrs.qr_content != ''">
        <div class="d-flex flex-column justify-center align-center">
            <img
            @load="imageLoaded"
            @error="imageUrlAlt"
            ref="image_props"
            :src="$attrs.qr_content"
            width="100"
            />
            <div class="mt-2">
                <span class="font-weight-bold ">File name : </span> {{$attrs.qr_filename}}
            </div>
        </div>
        </v-card-text>
        <v-card-text class="d-flex flex-column justify-center" v-if="$attrs.reload_image == true">
                <span class="display-1 mx-auto my-3"> Qr Code not found </span>
                <v-btn class="mx-auto" icon color="green" elevation="2"  @click="reloadQr()"> 
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on,attrs}">
                        <v-icon v-bind="attrs" v-on="on">mdi-cached</v-icon>
                      </template>
                      <span>Regenerate Qr Code</span>
                    </v-tooltip>
                </v-btn>
        </v-card-text>
        <v-card-actions class="d-flex justify-end">
        <v-btn v-if="$attrs.remove_download == 'no'" color="primary" @click="downloadQr()" >download</v-btn>
        <v-btn color="error" @click="closeQr()">close</v-btn>
        </v-card-actions>
    </v-card>
</v-dialog>

</template>
<script>
export default {
    methods:{
        downloadQr(){
            this.$emit('download-qr')
        },
        closeQr(){
            this.$emit('update-dialog')
        },
        imageLoaded(){
            this.$emit('update-loading')
        },
        imageUrlAlt(){
            this.$emit('update-error')
        },
        reloadQr(){
            this.$emit('reload-qr')
        }
    }
}
</script>
