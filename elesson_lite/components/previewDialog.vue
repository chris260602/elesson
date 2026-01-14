<template>
    <v-dialog v-model="dialogDataProp" persistent>
        <v-card class="mt-2" :loading="$attrs.loading">
            <v-card-title>
                Preview {{ $attrs.topical ? 'Topical Test' : ($attrs.activeRevision ? 'Active Revision' : 'E-Lesson') }}
            </v-card-title>
            <v-card-text>
                <v-tabs vertical v-model="selectedTab">
                    <v-tab v-if="!($attrs.topical||$attrs.activeRevision)">
                        <v-icon left>mdi-clipboard-text</v-icon>
                        <span class="layout justify-start">Review</span>
                    </v-tab>
                    <v-tab>
                        <v-icon left>mdi-book</v-icon>
                        <span class="layout justify-start">{{($attrs.topical)?'Topical Tests': ($attrs.activeRevision ? 'Active Revision' : 'Main Lesson')}}</span>
                    </v-tab>
                    <v-tabs-items v-model="selectedTab">
                        <v-tab-item v-if="!($attrs.topical||$attrs.activeRevision)">
                            <template v-if="$attrs.disable_tab">
                                <v-sheet
                                    color="greylighten-4"
                                    class="px-3 pt-3 pb-3"
                                >
                                    <v-skeleton-loader
                                    class="mx-auto"
                                    max-width="500"
                                    type="card"
                                    ></v-skeleton-loader>
                                </v-sheet>
                            </template>
                            <template v-else>
                            <template v-if="$attrs.items.review_lesson && $attrs.items.review_lesson.length > 0">
                                <v-card class="pa-2" flat outlined>
                                    <v-card-title>REVIEW OF PREVIOUS LESSON</v-card-title>

                                    <span class="font-weight-black ml-4">List Of Worksheets:</span>

                                    <div
                                        class="mt-3 ml-4"
                                        v-for="(item,index) in $attrs.items.review_lesson"
                                        :key="`home`+index"
                                    >
                                    <v-expansion-panels>
                                        <v-expansion-panel>
                                            <v-expansion-panel-header :class="item.tags">
                                                <span class="font-weight-black">  {{index+1}}. {{item.title}} ({{item.tags}})</span>
                                            </v-expansion-panel-header>
                                            <v-expansion-panel-content :class="item.tags">
                                                <template v-if="item.instruction">
                                                    {{ item.instruction}}
                                                </template>
                                                <v-row>
                                            <span
                                                v-for="(value,index) in item.materials"
                                                :key="`materialsss`+index"
                                                class="ml-3 my-4"
                                            >
                                                <template v-if="value.select == true">
                                                    <template v-if="value.type == 'videos'">
                                                                <v-btn
                                                                    small
                                                                    color="primary"
                                                                    @click="watchVideo('review',item.worksheet_id,value)"
                                                                >{{value.link_title}}</v-btn>
                                                    </template>
                                                    <template v-else>
                                                    <v-btn
                                                        @click="previewFile('review',item.worksheet_id,value)"
                                                        small
                                                        color="primary"
                                                    >{{value.link_title}} </v-btn>
                                                    </template>
                                                </template>
                                            </span>
                                        </v-row>
                                            </v-expansion-panel-content>
                                        </v-expansion-panel>
                                    </v-expansion-panels>
                                    </div>
                                </v-card>
                            </template>
                            <template v-else>
                                <v-card outlined>
                                    <v-card-text>
                                        <span class="layout justify-center">There is no review lesson.</span>
                                    </v-card-text>
                                </v-card>
                            </template>
                            </template>
                        </v-tab-item>

                        <v-tab-item>
                            <template v-if="$attrs.disable_tab">
                                <v-sheet
                                    color="greylighten-4"
                                    class="px-3 pt-3 pb-3"
                                >
                                    <v-skeleton-loader
                                    class="mx-auto"
                                    max-width="500"
                                    type="card"
                                    ></v-skeleton-loader>
                                </v-sheet>
                            </template>
                            <template v-else>
                                
                                <template v-if="$attrs.items.main_lesson && $attrs.items.main_lesson.length > 0">
                                    <v-card outlined>
                                        <v-card-title>{{($attrs.topical)?'TOPICAL TESTS':($attrs.activeRevision ? 'ACTIVE REVISION' : 'MAIN LESSON')}}</v-card-title>
                                        <v-card-text>
                                            <!-- <template v-if="!$auth.user.child_id">
                                                <v-expansion-panels class="mb-2">
                                                    <v-expansion-panel >
                                                        <v-expansion-panel-header class="font-weight-bold">
                                                            Worksheets to be printed out before the start of the lesson
                                                        </v-expansion-panel-header>
                                                        <v-expansion-panel-content>
                                                        <p class="font-weight-light "><span class="font-weight-bold"> Instruction :</span> Print the worksheets below:</p>
                                                        <template v-if="$attrs.items.main_lesson">
                                                                    <v-list-item
                                                                        v-for="(item,index) in $attrs.items.main_lesson"
                                                                        :key="`home-1-`+index"
                                                                    >
                                                                        <p>
                                                                            {{index+1}}
                                                                            <v-btn
                                                                                text
                                                                                color="primary"
                                                                                @click="previewFile('pdf',item.worksheet_id,item.worksheet.pdf.name)"
                                                                            >{{item.worksheet.pdf.name}}</v-btn>
                                                                        </p>
                                                                    </v-list-item>
                                                        </template>
                                                        <template v-else>There is no worksheet.</template>
                                                        </v-expansion-panel-content>
                                                    </v-expansion-panel>
                                                </v-expansion-panels>
                                            </template> -->
                                            <v-expansion-panels>
                                                <v-expansion-panel
                                                    v-for="(value,i) in $attrs.items.main_lesson"
                                                    :key="`home-2-`+i"
                                                >
                                                    <v-expansion-panel-header class="font-weight-bold" :class="value.tags">{{value.title}} ({{value.tags}})</v-expansion-panel-header>
                                                    <v-expansion-panel-content :class="value.tags">
                                                        <p><span class="font-weight-bold subtitle-1">{{value.main_instruction}}</span></p>
                                                        <span
                                                            v-for="(item,index) in value.materials"
                                                            :key="`material`+index"
                                                        >
                                                            <template v-if="item.select">
                                                                <template v-if="item.type == 'videos'">
                                                                    <p>
                                                                        <span class="blue--text font-weight-bold"> Step {{item.sequence}}</span>:
                                                                            {{item.instruction}}
                                                                    </p>
                                                                    <v-btn
                                                                        @click="watchVideo('main',value.worksheet_id,item)"
                                                                        small
                                                                        color="primary"
                                                                    >{{item.link_title}}</v-btn>
                                                                </template>
                                                                <template v-else>
                                                                        <p>
                                                                            <span class="blue--text font-weight-bold">Step {{item.sequence}}</span>:
                                                                            {{item.instruction}}
                                                                        </p>
                                                                        <p>
                                                                            <v-btn
                                                                                @click="previewFile('main',value.worksheet_id,item)"
                                                                                small
                                                                                color="primary"
                                                                            >{{item.link_title}}</v-btn>
                                                                        </p>
                                                                </template>
                                                            </template>
                                                        </span>
                                                        <p><span class="font-weight-bold subtitle-1">{{value.conclusion}}</span>  </p>
                                                    </v-expansion-panel-content>
                                                </v-expansion-panel>
                                            </v-expansion-panels>

                                            
                                            <p class="mt-4 font-weight-bold">Homework List :</p>
                                            <template v-if="$attrs.items.homework && $attrs.items.homework.length > 0">
                                                <v-list-item
                                                    v-for="(element,index) in $attrs.items.homework"
                                                    :key="`home-3-`+index"
                                                >
                                                    <p>
                                                        {{index+1}}
                                                        {{getFileName(element.worksheet.pdf.name)}}
                                                    </p>
                                                </v-list-item>
                                            </template>
                                            <template v-else>There is no homework.</template>
                                        </v-card-text>
                                    </v-card>
                                </template>
                                <template v-else>
                                    <v-card outlined>
                                        <v-card-text>
                                            <span class="layout justify-center">There is no {{($attrs.topical)?'topical tests':($attrs.activeRevision ? 'active revision' : 'main lesson')}}.</span>
                                        </v-card-text>
                                    </v-card>
                                </template>
                            </template>
                        </v-tab-item>
                    </v-tabs-items>
                </v-tabs>
            </v-card-text>
            <v-card-actions class="d-flex justify-end">
                    <v-btn :small="$vuetify.breakpoint.smAndDown" color="error" text @click="close">Close</v-btn>
            </v-card-actions>
        </v-card>
        <template v-if="preview_type == 'videos'">

            <view-video :forbidden="forbidden" :stillLoad="stillLoad" :source_url="playerOptions" :dialog="dialog" @close-video="closeVideo" />
        </template>
        <template v-else>
            <view-file :forbidden="forbidden" :stillLoad="stillLoad" :preview_type="preview_type" :file_source="file_source" :dialog="dialog" @close-dialog="closeVideo"/>
        </template>
    </v-dialog>
</template>
<style scoped>
    .Enriched{
        border-left: 9px solid #02e1ff;
        border-right: 9px solid #02e1ff;
    }
    .Core{
        border-left: 9px solid #1db895;
        border-right: 9px solid #24b884;
    }
    .Basic{
        border-left: 9px solid #f2fba2;
        border-right: 9px solid #f2fba2;
    }
</style>
<script>
import { collect } from 'collect.js';
import viewVideo from '@/components/ViewVideo';
import viewFile from '@/components/ViewFile';

export default {
    components:{
        viewVideo,
        viewFile
    },
    created(){
        // console.log(this.$attrs)
    },
    data(){
        return{
            selectedTab:null,
            dialog:false,
            playerOptions: {
                muted: false,
                pause : false,
                language: 'en',
                height: '600',
                playbackRates: [0.7, 1.0, 1.5, 2.0],
                preload : 'auto',
                sources: [{
                    src: "",
                    type: 'video/mp4',
                }],          
            },
            preview_type:"",
            file_source:"",
            stillLoad:false,
            forbidden:false
        }
    },
    watch: {
        dialogDataProp(newVal) {
            if(newVal==true){
                if(this.$refs.dialog1){
                    this.$refs.dialog1.reset();
                }
            }
        },
    },
    computed: {
        formTitle() {
            var title = 'View Item'
            if(this.$attrs.editedIndex === -1){
                return title = 'New Item'
            }else if (this.$attrs.editedIndex > -1){
                return title = 'Edit Item'
            }else{
                return title
            }
        },
        dialogDataProp: {
            get: function() {
                return this.$attrs.modal
            },
            set: function() {
            }
        }
    },
    methods:{
        close() {
            this.$emit('update-dialog', false)
        },
        getFileName(item){
            var fileName = item.split(".").shift();
            return fileName;
        },
        watchVideo(type,id,item){
            this.preview_type = 'videos'
            this.playerOptions.sources[0].src =  process.env.AWS_URL +
                    '/'+
                    process.env.AWS_ENV+
                    "/worksheets/" +
                    id +
                    "/videos/" +
                    item.name;
                    
            this.playerOptions.pause = false;
            this.playerOptions.muted = false;

            this.dialog = true;
        },
        closeVideo(){
            this.file_source ="v/"
            this.preview_type=""
            this.forbidden=false
            this.stillLoad=false
            this.playerOptions.sources[0].src=""
            this.dialog = false;
        },
        previewFile(type, worksheet_id, uid){
            this.stillLoad = true
            switch (type) {
                case "pdf":
                    this.preview_type=type
                    url =
                    process.env.AWS_URL +
                    '/'+
                    process.env.AWS_ENV+
                    "/worksheets/" +
                    worksheet_id +
                    "/pdf/" +
                    uid 
                    this.file_source = url
                    break;
                case "main":
                    var file_type = uid.name.split('.').pop().toLowerCase()
                    var acceptedImageTypes = ['gif', 'jpeg','jpg','png'];
                    var url = ""
                    if (acceptedImageTypes.includes(file_type)){
                        this.preview_type='graphics'
                        url = 
                        process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/graphics/" +
                        uid.name
                        this.file_source = url
                    }else{
                        this.preview_type=file_type
                        url = 
                        process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/graphics/" +
                        uid.name
                        this.file_source = url
                    }
                    break;
                case "review":
                    var file_type = uid.name.split('.').pop().toLowerCase()
                    var acceptedImageTypes = ['gif', 'jpeg','jpg','png'];
                    if (acceptedImageTypes.includes(file_type)){
                        this.preview_type='graphics'
                        url = 
                        process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/graphics/" +
                        uid.name
                        this.file_source = url
                    }else{
                        this.preview_type=file_type
                        url = 
                        process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/graphics/" +
                        uid.name
                        this.file_source =url
                    }
                   
                    break;
                default :
                    this.preview_type=type
                    url = 
                        process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/graphics/" +
                        uid.name
                    this.file_source = url
            }
            this.checkUrl(url)
            this.dialog=true
        },
        checkUrl(item){
            var comp = this;
            var req = new XMLHttpRequest();
            req.open('HEAD',item, true);
            req.onreadystatechange = function () {
                if (this.readyState === XMLHttpRequest.DONE) {
                    if (this.status === 200) {
                        comp.stillLoad = false
                    } else {
                        comp.forbidden = true
                        comp.stillLoad = false
                        console.log(this.status, this.statusText);
                        console.log("error")
                    }
                }
            };
            req.send();
        },
    }
    
}
</script>