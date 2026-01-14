<template>
    <div id="Dashboard-page">
        <v-container>

            <v-toolbar dark color="primary">
                <v-toolbar-title>Select the E-lesson</v-toolbar-title>
                <v-autocomplete
                    v-model="select"
                    :loading="isLoading"
                    :items="template"
                    :search-input.sync="search"
                    item-text="title_label"
                    item-value="id"
                    class="mx-4"
                    flat
                    hide-no-data
                    hide-details
                    label="Please select the E-Lesson"
                    solo-inverted
                    @change="openUp()"
                >
                </v-autocomplete>
            </v-toolbar>

            <template v-if="this.visible == true">
                <v-card class="mt-2" :loading="tabLoading">
                    <v-card-title>
                        {{this.search}}
                    </v-card-title>
                    <v-card-text>
                        <v-tabs vertical v-model="selectedTab">
                            <template v-if="!disableTab">
                                <template v-if="!(topical||activeRevision)" >
                                    <v-tab>
                                        <v-icon left>mdi-clipboard-text</v-icon>
                                        <span class="layout justify-start">Review</span>
                                    </v-tab>
                                <v-tab>
                                    <v-icon left>mdi-book</v-icon>
                                    <span class="layout justify-start">Main Lesson</span>
                                </v-tab>
                                </template>
                                <template v-else>
                                    <v-tab>
                                        <v-icon left>mdi-book</v-icon>
                                        <span class="layout justify-start">{{ (!topical) ? 'Active Revision' : 'Topical Test' }}</span>
                                    </v-tab>
                                </template>
                            </template>
                            <v-tabs-items v-model="selectedTab">
                                <template v-if="!(topical||activeRevision)" >
                                    <v-tab-item>
                                        <template v-if="disableTab">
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
                                        <template v-if="checkLessons(selected,'review')">
                                            <v-card class="pa-2" flat outlined>
                                                <v-card-title>REVIEW OF PREVIOUS LESSON</v-card-title>
        
                                                <span class="font-weight-black ml-4">List Of Worksheets:</span>
        
                                                <div
                                                    class="mt-3 ml-4"
                                                    v-for="(item,index) in selected.review_lesson"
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
                                                                    small
                                                                    color="primary"
                                                                    @click="download('review',item.worksheet_id,value)"
                                                                >{{value.link_title}}</v-btn>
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
                                        <template v-if="disableTab">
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
                                            <template v-if="checkLessons(selected,'main')">
                                                <v-card outlined>
                                                    <v-card-title>MAIN LESSONS</v-card-title>
                                                    <v-card-text>
                                                        <!-- remove -->
                                                        <!-- <template v-if="!$auth.user.child_id">
                                                            <v-expansion-panels class="mb-2">
                                                                <v-expansion-panel>
                                                                    <v-expansion-panel-header class="font-weight-bold">
                                                                        Worksheets to be printed out before the start of the lesson
                                                                    </v-expansion-panel-header>
                                                                    <v-expansion-panel-content>
                                                                    <p class="font-weight-light "><span class="font-weight-bold"> Instruction :</span> Print the worksheets below:</p>
                                                                    <template v-if="this.selected.main_lesson">
                                                                        <v-list-item
                                                                            v-for="(item,index) in this.selected.main_lesson"
                                                                            :key="`home-1-`+index"
                                                                        >
                                                                            <p>
                                                                                {{index+1}}
                                                                                <v-btn
                                                                                    text
                                                                                    color="primary"
                                                                                    @click="download('pdf',item.worksheet_id,item.worksheet.pdf.name)"
                                                                                >{{item.worksheet.pdf.name}}</v-btn>
                                                                            </p>
                                                                        </v-list-item>
                                                                    </template>
                                                                    <template v-else>There is no worksheet.</template>
                                                                    </v-expansion-panel-content>
                                                                </v-expansion-panel>
                                                            </v-expansion-panels>
                                                        </template> -->
                                                        <!--  -->
                                                        <v-expansion-panels v-model="panels" multiple>
                                                            <template v-for="(value,i) in selected.main_lesson">
                                                                <v-expansion-panel @click="openPanel(value)"
                                                                    :key="`home-2-`+i"
                                                                    :readonly="lockPanel"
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
                                                                                                small
                                                                                                color="primary"
                                                                                                @click="watchVideo('main',value.worksheet_id,item)"
                                                                                            >{{item.link_title}}</v-btn>
                                                                                </template>
                                                                                <template v-else>
                                                                                        <p>
                                                                                            <span class="blue--text font-weight-bold">Step {{item.sequence}}</span>:
                                                                                            {{item.instruction}}
                                                                                        </p>
                                                                                        <p>
                                                                                            <v-btn
                                                                                                small
                                                                                                color="primary"
                                                                                                @click="download('main',value.worksheet_id,item)"
                                                                                            >{{item.link_title}}</v-btn>
                                                                                        </p>
                                                                                </template>
                                                                            </template>
                                                                        </span>
                                                                        <p><span class="font-weight-bold subtitle-1">{{value.conclusion}}</span>  </p>
                                                                    </v-expansion-panel-content>
                                                                </v-expansion-panel>
                                                            </template>
                                                        </v-expansion-panels>
        
                                                        <!--                                           -->
                                                        <p class="mt-4 font-weight-bold">Homework List :</p>
                                                        <template v-if="this.selected.homework.length > 0">
                                                            <v-list-item
                                                                v-for="(element,index) in this.selected.homework"
                                                                :key="`home-3-`+index"
                                                            >
                                                                <p>
                                                                    ({{index+1}})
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
                                                        <span class="layout justify-center">There is no main lessons.</span>
                                                    </v-card-text>
                                                </v-card>
                                            </template>
                                        </template>
                                    </v-tab-item>   

                                </template>
                                <template v-else>
                                    <v-tab-item>
                                        <template v-if="disableTab">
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
                                            <template v-if="checkLessons(selected,'main')">
                                                <v-card outlined>
                                                    <v-card-title>{{(topical)?'TOPICAL TEST':'ACTIVE REVISION'}}</v-card-title>
                                                    <v-card-text>
                                                        <!-- remove -->
                                                        <!-- <template v-if="!$auth.user.child_id">
                                                            <v-expansion-panels class="mb-2">
                                                                <v-expansion-panel>
                                                                    <v-expansion-panel-header class="font-weight-bold">
                                                                        Worksheets to be printed out before the start of the lesson
                                                                    </v-expansion-panel-header>
                                                                    <v-expansion-panel-content>
                                                                    <p class="font-weight-light "><span class="font-weight-bold"> Instruction :</span> Print the worksheets below:</p>
                                                                    <template v-if="this.selected.main_lesson">
                                                                                <v-list-item
                                                                                    v-for="(item,index) in this.selected.main_lesson"
                                                                                    :key="`home-1-`+index"
                                                                                >
                                                                                    <p>
                                                                                        {{index+1}}
                                                                                        <v-btn
                                                                                            text
                                                                                            color="primary"
                                                                                            @click="download('pdf',item.worksheet_id,item.worksheet.pdf.name)"
                                                                                        >{{item.worksheet.pdf.name}}</v-btn>
                                                                                    </p>
                                                                                </v-list-item>
                                                                    </template>
                                                                    <template v-else>There is no worksheet.</template>
                                                                    </v-expansion-panel-content>
                                                                </v-expansion-panel>
                                                            </v-expansion-panels>
                                                        </template> -->
                                                        <!--  -->
                                                        <v-expansion-panels v-model="panels" multiple>
                                                            <template v-for="(value,i) in selected.main_lesson">
                                                                <v-expansion-panel @click="openPanel(value)"
                                                                    :key="`home-2-`+i"
                                                                    :readonly="lockPanel"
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
                                                                                                small
                                                                                                color="primary"
                                                                                                @click="watchVideo('main',value.worksheet_id,item)"
                                                                                            >{{item.link_title}}</v-btn>
                                                                                </template>
                                                                                <template v-else>
                                                                                        <p>
                                                                                            <span class="blue--text font-weight-bold">Step {{item.sequence}}</span>:
                                                                                            {{item.instruction}}
                                                                                        </p>
                                                                                        <p>
                                                                                            <v-btn
                                                                                                small
                                                                                                color="primary"
                                                                                                @click="download('main',value.worksheet_id,item)"
                                                                                            >{{item.link_title}}</v-btn>
                                                                                        </p>
                                                                                </template>
                                                                            </template>
                                                                        </span>
                                                                        <p><span class="font-weight-bold subtitle-1">{{value.conclusion}}</span>  </p>
                                                                    </v-expansion-panel-content>
                                                                </v-expansion-panel>
                                                            </template>
                                                        </v-expansion-panels>
        
                                                        <!--                                           -->
                                                        <p class="mt-4 font-weight-bold">Homework List :</p>
                                                        <template v-if="this.selected.homework.length > 0">
                                                            <v-list-item
                                                                v-for="(element,index) in this.selected.homework"
                                                                :key="`home-3-`+index"
                                                            >
                                                                <p>
                                                                    ({{index+1}})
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
                                                        <span class="layout justify-center">There is no {{(topical)?'topical tests':'active revision'}}.</span>
                                                    </v-card-text>
                                                </v-card>
                                            </template>
                                        </template>
                                    </v-tab-item>
                                </template>
                                
                            </v-tabs-items>
                        </v-tabs>
                    </v-card-text>
                </v-card>
                <v-snackbar v-model="snack2" :timeout="3000" :color="snackColor2">
                    {{ snackText2 }}
                    <v-btn text @click="snack = false">Close</v-btn>
                </v-snackbar>
                <view-video :source_url="playerOptions" :dialog="dialog" @close-video="closeVideo" />
            </template>
            <div v-else class="d-flex justify-center mt-12">
              <div class="font-weight-bold" style="max-width:700px ">
                <h2 class="text-decoration-underline">RESOURCES</h2>
                Content for the week’s lesson resource will be uploaded every Wednesday at 12 noon. Students can gain access to the 3 most recent weeks of content.
                To gain access to content before that, please download the Math Mavens app (available only on apple store - iPad) and scan the QR code printed on the worksheet.

                <h2 class="text-decoration-underline mt-10">MM LIVE</h2>
                MM LIVE (Learning with Integrated Vizualizer Enhanced) Classroom is an integrated system to enhance the online learning experience of our students.
              </div>
            </div>
        </v-container>
        <v-dialog v-model="passcodeDialog" persistent width="250">
            <v-card>
                <v-toolbar flat elevation="0" dense color="primary" dark>
                    <v-toolbar-title>Passcode</v-toolbar-title>

                    <v-spacer></v-spacer>

                    <v-btn icon @click="closePasscode()"> 
                        <v-icon>close</v-icon>
                    </v-btn>
                </v-toolbar>
                <v-card-text class="pt-8">
                    <v-text-field 
                        :loading="passcodeLoading" 
                        :error-messages="errorPasscode" 
                        v-model="passcode" 
                        solo 
                        dense 
                        placeholder="Enter Passcode" 
                        @keyup.enter="submitPasscode()"
                    />
                </v-card-text>
                <v-card-actions class="d-flex justify-end">
                    <v-btn color="success" @click="submitPasscode()">submit</v-btn>
                </v-card-actions>
            </v-card>

        </v-dialog>
    </div>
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
import Logo from "~/components/Logo.vue";
import VuetifyLogo from "~/components/VuetifyLogo.vue";
import awsS3 from "~/plugins/s3.js";
import { collect } from "collect.js";
import viewVideo from '@/components/ViewVideo';


export default {
    filters: {
        translate: function(value) {
            if (value) {
                let cut = value.substring(1, 2);
                let term = "TERM " + cut;
                let cut2 = value.substring(3);
                let week = "WEEK " + cut2;
                let name = term + " " + week;
                return name;
            }
        }
    },
    layout: "dashboard",
    components: {
        Logo,
        VuetifyLogo,
        viewVideo
    },
    data() {
        return {
            snack2: false,
            snackColor2: "",
            snackText2: "",
            urlVideo:"",
            dialog:false,
            topical:false,
            activeRevision:false,
            panels:[],
            lockPanel:true,
            passcodeDialog:false,
            passcodeLoading:false,
            passcode:"",
            errorPasscode:"",
            selectedLesson:"",
            video:{},
            homework: [],
            not_homework: [],
            select: null,
            selectedTab: null,
            search: null,
            visible: false,
            selected_review: [],
            selected: {},
            tabLoading:false,
            disableTab:false,
            playerOptions: {
                            muted: false,
                            pause : false,
                            language: 'en',
                            height: '360',
                            playbackRates: [0.7, 1.0, 1.5, 2.0],
                            preload : 'auto',
                            sources: [{
                                src: "",
                                type: 'video/mp4',
                            }],
            }
        };
    },
    mounted() {
        this.$store.dispatch("template/getTemplate");
    },
    methods: {
        openUp() {
            this.panels = [];
            this.visible = true;
            this.tabLoading = true;
            this.disableTab = true;
            this.topical = false;
            this.activeRevision = false;
            const index = collect(this.template)
                .where("id", this.select)
                .first();

            this.$axios.get('e-lesson/template/'+index.id)
              .then((response)=>{
                Object.assign(this.selected, response.data.data);
                if(response.data.data.topical_label=="Yes"){
                    this.topical = true
                }
                if(response.data.data.active_revision_label=="Yes"){
                    this.activeRevision = true
                }
                
                if (this.selected.homework) {
                    var take = collect(this.selected.homework)
                        .values()
                        .all();
                    this.homework.push(take);
                }

                if (this.selected.not_homework) {
                    var task = collect(this.selected.not_homework)
                        .values()
                        .all();
                    this.not_homework.push(task);
                }

                this.selected.main_lesson = collect(this.selected.main_lesson).sortBy('sequence').all()
                this.selected.review_lesson = collect(this.selected.review_lesson).sortBy('sequence').all()

                this.selected.review_lesson.forEach(value => {
                    value.materials.forEach(item => {
                        if (item.select == true) {
                            this.selected_review.push(item);
                        }
                    });
                });
                this.disableTab= false;
                this.tabLoading= false;
              }).catch((error)=>{
                console.log(error)
                this.disableTab= false;
                this.tabLoading= false;
              })

        },
        download(type, worksheet_id, uid) {
            switch (type) {
                    case "pdf":
                        window.open(process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/pdf/" +
                        uid)
                        break;
                    case "main":
                        window.open(process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/graphics/" +
                        uid.name)
                        break;
                    case "review":
                        window.open(process.env.AWS_URL +
                        '/'+
                        process.env.AWS_ENV+
                        "/worksheets/" +
                        worksheet_id +
                        "/graphics/" +
                        uid.name)
                        break;
                    default :
                        window.open(
                        process.env.MAIN_URL +
                            "worksheet/download/" +
                            type +
                            "/" +
                            worksheet_id +
                            "/" +
                            uid.uid,
                        "_blank"
                    );
                }

        },
        watchVideo(type,id,item){
            // var extention = item.name.split('.').pop().toLowerCase()
            // this.playerOptions.sources[0].type = `video/${extention}`;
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
            this.dialog = false;
        },
        getFileName(item){
            var fileName = item.split(".").shift();
            return fileName;
        },
        checkLessons(item,param){
            if(param == 'review'){
                var checking = collect(item.review_lesson).isNotEmpty()
            }else{
                var checking = collect(item.main_lesson).isNotEmpty()
            }

            return checking
        },
        openPanel(item){
            var index = this.selected.main_lesson.indexOf(item)
            if(item.enable_passcode){
                if(!this.panels.includes(index)){
                    //reserve if user dont want to input the passcode all the time
                    // if(this.$auth.user.child_id){
                        this.passcodeDialog = true;
                    // }else{
                    //     this.panels.push(index)
                    // }
                }else{
                    var indexPanel = this.panels.indexOf(index)
                    this.panels.splice(indexPanel,1)
                }
            }else{
                if(!this.panels.includes(index)){
                    this.panels.push(index)
                }else{
                    var indexPanel = this.panels.indexOf(index)
                    this.panels.splice(indexPanel,1)
                }
            }
            
            this.selectedLesson={
                itemIndex:index,
                selectedItem:item
            }
        },
        closePasscode(){
            this.passcodeDialog = false
            this.passcode = ""
            this.errorPasscode =""
        },
        submitPasscode(){
            this.passcodeLoading = true
            this.$axios.post('e-lesson/template/passcode',{passcode:this.passcode,main_lesson_id:this.selectedLesson.selectedItem.id})
                .then((response)=>{
                    this.passcodeLoading = false
                    if(response.data.status){
                        this.panels.push(this.selectedLesson.itemIndex)
                        this.closePasscode()
                    }else{
                        this.errorPasscode="Wrong Passcode"
                    }
                })
                .catch((err)=>{
                    this.passcodeLoading = false
                    console.log(err.response)
                    this.errorPasscode="Server Error"
                })
        }
    },
    created() {
        this.$store.dispatch("isLoading", true);
        this.visible = false;
    },
    head() {
        return {
            title: "Dashboard"
        };
    },
    computed: {
        template() {
            return this.$store.getters["template/template"];
        },
        isLoading: {
            get: function() {
                return this.$store.getters["isLoading"];
            },
            set: function() {}
        },
        player() {
            return this.$refs.videoPlayer.player
        }
    }
};
</script>
