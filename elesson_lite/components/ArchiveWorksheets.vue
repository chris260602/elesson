<template>
<div>
    <div class="d-flex justify-end">
    <v-btn color="primary" class="ma-2" @click="openClone()">Clone Worksheet</v-btn>
    </div>
    <v-card-title class="d-flex align-center">
        <span class="mb-2">
        Archived Worksheets Period
        </span>
        <v-select v-model="selected_year" class="mx-5 mb-5" :items="years" label="Years"  @change="getData()" hide-details/>
        <div class="d-flex flex-column" style="width: 100%;">
            <div class="px-4 d-flex mb-2">
                <v-select v-model="filterData.primary_level" :items="levels" item-text="name" item-value="id" class="mr-2" label="Primary Level" @change="getMainTopic" outlined dense hide-details></v-select>
                <v-select v-model="filterData.topic" :items="mainTopic" item-text="name" item-value="id" label="Topic" outlined dense hide-details> </v-select>
            </div>
            <div class="d-flex justify-center my-4">
                <v-btn color="primary" @click="resetFilter">reset</v-btn>
            </div>
        </div>
    </v-card-title>
    <v-text-field
        v-model="search"
        append-icon="mdi-magnify"
        label="Search"
        single-line
        hide-details
        class="mb-5 mx-5"
    ></v-text-field>

    <v-card-text>
        <v-data-table :headers="worksheet_headers" :items="worksheet" :search="search" :loading="isLoading||paginateLoad">
            <template v-slot:item.published="{item}">
                {{item.published|published}}
            </template>
            <template v-slot:item.option="{ item }">
                <v-icon small class="mx-1" @click="seeWorksheetItem(item)">mdi-eye</v-icon>
                <v-tooltip bottom>
                <template v-slot:activator="{ on, attrs }">
                    <v-icon small class="mx-1" @click="cloneItem(item)" v-bind="attrs" v-on="on">mdi-content-copy</v-icon>
                </template>
                <span> Clone </span>
                </v-tooltip>
                <v-icon small @click="worksheetQr(item)">mdi-qrcode</v-icon>
            </template>
        </v-data-table>
     </v-card-text>
    <v-dialog v-model="worksheet_dialog" width="700px" persistent>
        <v-stepper v-model="e7" vertical>
            <v-stepper-step step="1" :editable="true">
                Worksheet Form
            </v-stepper-step>
            <v-stepper-content step="1">
                <v-card class="mb-12" width="auto" height="auto" outlined>
                    <v-form data-vv-scope="formLevel">
                        <v-row>
                            <v-col class="ml-4 col-4">
                                <span class="layout justify-start ml-2 ">
                                    Level :
                                </span>
                            </v-col>
                            <v-col>
                                <v-select
                                    v-model="form.level"
                                    label="Please select the level"
                                    class="mr-2 col-11"
                                    :items="level"
                                    item-value="id"
                                    item-text="code"
                                    solo
                                    dense
                                    readonly
                                >
                                </v-select>
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col class="ml-4 col-4">
                                <span class="layout justify-start ml-2">
                                    Worksheet Title :
                                </span>
                            </v-col>
                            <v-col>
                                <v-text-field
                                    v-model="form.title"
                                    class="mr-2 col-11"
                                    label="Please input the worksheet title"
                                    solo
                                    dense
                                    readonly
                                ></v-text-field>
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col class="ml-4 col-4">
                                <span class="layout justify-start ml-2">
                                    Year :
                                </span>
                            </v-col>
                            <v-col>
                                <v-text-field
                                    v-model="form.year"
                                    class="mr-2 col-11"
                                    type="number"
                                    label="Please input the worksheet year"
                                    solo
                                    dense
                                    readonly
                                ></v-text-field>
                            </v-col>
                        </v-row>
                        <v-row>
                            <v-col class="ml-4 col-4">
                                <span class="layout justify-start ml-2">
                                    Topic :
                                </span>
                            </v-col>
                            <v-col>
                            <v-select
                                v-model="form.topic"
                                label="Please select the topic"
                                class="mr-2 col-11"
                                :items="topic"
                                item-value="id"
                                item-text="name"
                                solo
                                dense
                                readonly
                            >
                            </v-select>

                            </v-col>
                        </v-row>
                    </v-form>
                </v-card>
                <v-btn color="primary" @click="e7=2" >next</v-btn>
                <v-btn color="error" @click="closeWorksheet()">Cancel</v-btn>
            </v-stepper-content>

            <v-stepper-step step="2" :editable="true">Uploaded Worksheet File
            </v-stepper-step>

            <v-stepper-content step="2">
                <v-card class="mb-12" width="auto" height="auto" outlined>
                    <v-form data-vv-scope="formFile">
                        <v-row>
                            <v-col class="col-4">
                                <span class="layout justify-start mt-5 ml-3">
                                    Upload PDF Worksheet :
                                </span>
                            </v-col>
                            <v-col>
                                <v-card outlined class="mt-6" width="370px">
                                    <v-list class="transparent">
                                        <v-list-item-content>
                                            <template v-if="form.pdf.name">
                                                <v-list-item>
                                                    <v-list-item-avatar>
                                                        <v-icon >mdi-file-pdf</v-icon>
                                                    </v-list-item-avatar>
                                                    <v-row class="flex-column justify-start ml-4">
                                                        <div class="d-flex">
                                                            <v-chip @click="viewPdf(form)"
                                                                    :ripple="true">
                                                                {{(form.pdf.name) ? form.pdf.name : ``|truncate}}
                                                            </v-chip>
                                                        </div>
                                                        <div class="ml-3">
                                                        <span class="file-timestamp" v-if="form.pdf.percentage == 100">Uploaded at : {{form.pdf.uploaded_at}}</span>
                                                        </div>
                                                    </v-row>
                                                    <v-tooltip bottom>
                                                        <template v-slot:activator="{ on,attrs}">
                                                        <v-btn icon @click="viewQr(form.pdf,'pdf')"  v-bind="attrs" v-on="on">
                                                            <v-icon>mdi-qrcode</v-icon>
                                                        </v-btn>
                                                        </template>
                                                        <span>View QR</span>
                                                    </v-tooltip>
                                                </v-list-item>
                                            </template>
                                        <v-textarea v-if="form.pdf.name" v-model="form.pdf.descriptions" label="Descriptions" outlined rows="1" class="mx-3" hide-details dense disabled>
                                        </v-textarea>
                                        </v-list-item-content>
                                    </v-list>
                                </v-card>
                            </v-col>
                        </v-row>
                        <v-row class="layout justify-end mr-5">
                            <v-btn color="success" disabled>Add File</v-btn>
                        </v-row>
                        <v-row>
                            <v-col class="col-4">
                                <span class="layout justify-start mt-5 ml-3">
                                    Video :
                                </span>
                            </v-col>
                            <v-col>
                                <v-card outlined width="370px" class="mt-6">
                                    <v-list class="transparent">
                                        <v-list-item-content>
                                        <template  v-for="(item,index) in form.videos">
                                            <v-list-item
                                                    :key="index"
                                                    avatar
                                            >
                                            <v-list-item-avatar>
                                                    <v-icon >mdi-video
                                                    </v-icon>
                                            </v-list-item-avatar>
                                                <v-row class="d-flex justify-start ml-4 mt-2">
                                                <div class="d-flex">
                                                    <v-chip @click="previewFile(form,item)"
                                                            :ripple="true">
                                                        {{item.name|truncate }}
                                                    </v-chip>
                                                </div>
                                                    <div class="ml-3">
                                                    <span class="file-timestamp" v-if="item.percentage == 'completed'">Uploaded at : {{item.timestamp | convert_date}}</span>
                                                    </div>
                                                </v-row>
                                                <v-tooltip bottom>
                                                        <template v-slot:activator="{ on,attrs}">
                                                        <v-btn icon @click="viewQr(item,'videos')"  v-bind="attrs" v-on="on">
                                                            <v-icon>mdi-qrcode</v-icon>
                                                        </v-btn>
                                                        </template>
                                                        <span>View QR</span>
                                                </v-tooltip>
                                            </v-list-item>

                                            <v-textarea v-model="form.videos[index].descriptions" label="Descriptions" outlined rows="1" class="mx-3 mt-2" hide-details :key="'v'+index" dense disabled>
                                            </v-textarea>

                                        </template>
                                        </v-list-item-content>
                                    </v-list>
                                </v-card>
                            </v-col>
                        </v-row>
                        <v-row class="layout justify-end mr-5">
                            <v-btn color="success" disabled>Add File</v-btn>
                        </v-row>
                        <v-row>
                            <v-col class="col-4">
                                <span
                                        class="layout justify-start mt-5 ml-3">
                                    Graphics :
                                </span>
                            </v-col>
                            <v-col>
                                <v-card outlined width="370px" class="mt-6">
                                    <v-list class="transparent">
                                        <v-list-item-content>
                                        <template v-for="(item,index) in form.graphics">
                                            <v-list-item
                                                :key="index"
                                                avatar
                                            >

                                            <v-list-item-avatar>
                                                <v-icon>mdi-file-image
                                                </v-icon>
                                            </v-list-item-avatar>

                                                <v-row class="flex-column justify-start ml-4 mt-2">
                                                <div class="d-flex">
                                                    <v-chip @click="previewFile(form,item)"
                                                            :ripple="true">
                                                        {{item.name|truncate }}
                                                    </v-chip>
                                                </div>
                                                <div class="ml-3">
                                                    <span class="file-timestamp" v-if="item.percentage == 100">Uploaded at : {{item.timestamp | convert_date}}</span>
                                                </div>
                                                </v-row>
                                                <v-tooltip bottom>
                                                <template v-slot:activator="{ on,attrs}">
                                                    <v-btn icon @click="viewQr(item,'graphics')"  v-bind="attrs" v-on="on">
                                                    <v-icon>mdi-qrcode</v-icon>
                                                    </v-btn>
                                                </template>
                                                <span>View QR</span>
                                                </v-tooltip>
                                            </v-list-item>
                                            <v-textarea v-model="form.graphics[index].descriptions" label="Descriptions" outlined rows="1" class="mx-3 mt-2" hide-details :key="'g'+index" dense disabled>
                                            </v-textarea>
                                        </template>
                                        </v-list-item-content>
                                    </v-list>
                                </v-card>
                            </v-col>
                        </v-row>
                        <v-row class="layout justify-end mr-5">
                            <v-btn color="success" disabled>Add File</v-btn>
                        </v-row>
                        <v-row>
                            <v-col class="col-4">
                                <span class="layout justify-start mt-5 ml-3">
                                    Teacher's Copy :
                                </span>
                            </v-col>
                            <v-col>
                                <v-card outlined width="370px" class="mt-6">
                                    <v-list class="transparent">
                                        <v-list-item-content>
                                        <template v-for="(item,index) in form.latest_worksheets">
                                            <v-list-item
                                                :key="index"
                                                avatar
                                            >
                                            <v-list-item-avatar>
                                                <v-icon>mdi-file-pdf
                                                </v-icon>
                                            </v-list-item-avatar>
                                                <v-row class="flex-column justify-start ml-4 mt-2">

                                                    <div class="d-flex">
                                                    <v-chip @click="previewFile(form,item)"
                                                            :ripple="true">
                                                        {{item.name|truncate }}
                                                    </v-chip>
                                                    </div>

                                                </v-row>
                                                <v-tooltip bottom>
                                                <template v-slot:activator="{ on,attrs}">
                                                    <v-btn icon @click="viewQr(item,'latest_worksheets')"  v-bind="attrs" v-on="on">
                                                    <v-icon>mdi-qrcode</v-icon>
                                                    </v-btn>
                                                </template>
                                                <span>View QR</span>
                                                </v-tooltip>
                                            </v-list-item>
                                            <v-textarea v-model="form.latest_worksheets[index].descriptions" label="Descriptions" outlined rows="1" class="mx-3 mt-2" hide-details :key="'t'+index" dense disabled>
                                            </v-textarea>
                                        </template>
                                        </v-list-item-content>
                                    </v-list>
                                </v-card>
                            </v-col>
                        </v-row>
                        <v-row class="layout justify-end mr-5 mb-2">
                            <v-btn color="success" disabled>Add File</v-btn>
                        </v-row>
                    </v-form>
                </v-card>
                <v-btn color="primary" class="text-right" @click="e7=1">back</v-btn>
                <v-btn color="error" class="text-right" @click="closeWorksheet()">close</v-btn>
            </v-stepper-content>
        </v-stepper>
    </v-dialog>
    <!-- iframe -->
        <template v-if="preview_type == 'videos'">
        <view-video :forbidden="forbidden" :stillLoad="stillLoad" :source_url="playerOptions" :dialog="frameDialog" @close-video="closeVideo" />
        </template>
        <template v-else>
        <view-file :forbidden="forbidden" :stillLoad="stillLoad" :preview_type="preview_type" :file_source="file_source" :dialog="frameDialog" @close-dialog="closeVideo"/>
        </template>
    <!-- end of iframe -->
        <!-- qrcode dialog -->
        <qr-dialog
            :modal="qr_dialog"
            :qr_loading="qr_loading"
            :qr_content="qr_content"
            :reload_image="reload_image"
            remove-download='yes'
            @update-dialog="closeQr"
            @update-loading="imageLoaded"
            @update-error="imageUrlAlt"
            @download-qr="downloadQr"
            @reload-qr="reloadQr"
        />
    <!-- clone dialog -->
        <v-dialog v-model="clone_dialog" width="400" persistent>
            <v-card>
                <v-card-title>
                    Clone Worksheet By
                </v-card-title>
                <v-divider/>
                <v-card-text class="mt-5">
                    <ValidationObserver ref="clone">
                        <ValidationProvider rules="required" v-slot="{ errors }" name="Year">
                            <v-select :items="years" v-model="cloneForm.year" label="Please select the Year" :error-messages="errors" outlined dense @change="checkLevel()"/>
                        </ValidationProvider>
                    </ValidationObserver>
                        <template v-if="clone_level.length>0">
                            <v-select :items="clone_level" v-model="cloneForm.level" label="Please select the Level" outlined dense />
                        </template>
                </v-card-text>
                <v-divider/>
                <v-card-actions class="d-flex justify-end">
                    <v-btn color="primary" @click="bulkClone()">clone</v-btn>
                    <v-btn color="gray lighten-1" @click="closeClone()">close</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
</div>
</template>
<script>
import moment from 'moment'
import { mapGetters } from 'vuex'
import 'video.js/dist/video-js.css';
import { videoPlayer } from 'vue-video-player';
import QrDialog from '@/components/QrDialog';
import viewVideo from '@/components/ViewVideo';
import viewFile from '@/components/ViewFile';
import collect from 'collect.js';
import { ValidationProvider } from 'vee-validate'
import { ValidationObserver } from 'vee-validate'


const objectAssignDeep = require(`object-assign-deep`)

export default {
    name: 'ArchiveWorksheets',
    filters: {
      published: function (value) {
        var cut = 'Not Published'
        if (value == true) {
          var cut = 'Published'
        }
        return cut
      },
      truncate: function (value) {
        if (value && value.length > 20) {
          var matches = value.match(/[\u4E00-\u9FCC\u3400-\u4DB5\uFA0E\uFA0F\uFA11\uFA13\uFA14\uFA1F\uFA21\uFA23\uFA24\uFA27-\uFA29]|[\ud840-\ud868][\udc00-\udfff]|\ud869[\udc00-\uded6\udf00-\udfff]|[\ud86a-\ud86c][\udc00-\udfff]|\ud86d[\udc00-\udf34\udf40-\udfff]|\ud86e[\udc00-\udc1d]/);
          if(matches){
            var cut = value.substring(0, 10) + '...'
          }else{
            cut = value.substring(0, 20) + '...'
          }
          return cut
        } else {
          return value
        }
      },
      convert_date(value){
        var time = moment.unix(value).format("YYYY-MM-DD h:mm:ss");
        return time
      }
    },
    async fetch() {
        await this.$store.dispatch('worksheet/getClonedYears').then(()=>{
            var years = this.$store.getters['worksheet/cloned_years']
            var current_year =  2024
            var index = years.indexOf(current_year.toString());
            if(index > -1){
                this.selected_year = years[index]
            }else{
                this.selected_year = years[0]
            }
            this.getData(true)
        })

        this.$axios.get('level').then((response)=>{
            this.levels = response.data.data  
            this.getMainTopic(this.filterData.primary_level)
        }).catch((err)=>{
            console.log(err)  
        })
    },
    components:{
        videoPlayer,
        QrDialog,
        viewVideo,
        viewFile,
        ValidationProvider,
        ValidationObserver
    },
    data(){
        return{
            search:"",
            topic:[],
            worksheet_dialog:false,
            frameDialog:false,
            qr_dialog:false,
            e7: 1,
            tab:0,
            qr_content:[],
            qr_loading:false,
            qr_target:null,
            qr_string:"",
            frameDialog:false,
            imageSource:null,
            fileSource:null,
            pdfSource:null,
            stillLoad:false,
            forbidden:null,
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
            form: {
                id: '',
                title: '',
                level: '',
                year: '',
                topic: '',
                created_by: '',
                pdf: [],
                videos: [],
                graphics: [],
                latest_worksheets: [],
            },
            cloneForm:{
                year:"",
                level:""
            },
            defaultCloneForm:{
                year:"",
                level:""
            },
            preview_type:"",
            file_source:"",
            selected_year:"",
            clone_dialog:false,
            clone_level:[],
            reload_image:false,
            filterData:{
                primary_level:0,
                topic:0
            },
            levels: [],
            mainTopic:[],
            }
    },
    watch: {
        // $route(to, from) {
        // var id = to.hash.substring(1)
        //     this.$store.commit('archive-worksheets-limits/updateWorksheet',[])
        //     this.initialize(id,false)
        // },
        options: {
            handler () {
            const id =  this.$route.hash.substring(1)
            if (!this.options.refresh) {
                this.initialize(id,false)
            }
            },
        },
        filterData: {
            handler() {
            this.initialize(true)
            },
            deep:true
        },
    },
    mounted(){
    },
    computed:{
        options: {
            get () {
            return this.$store.getters['archive-worksheets-limits/getOptions']
            },
            set (value) {
            // this.$store.dispatch('students-limits/setOptions', value)
            }
        },
        isLoading: {
            get: function () {
            return this.$store.getters['isLoading']
            },
            set: function () {

            }
        },
        years: {
            get: function () {
                var years = this.$store.getters['worksheet/cloned_years']
                var current_year =   new Date().getFullYear()-1
                var index = years.indexOf(current_year.toString());
                if(index > -1){
                    this.selected_year = years[index]
                }else{
                    this.selected_year = years[0]
                }
                return years
            },
            set: function () {

            }
        },
        ...mapGetters({
            worksheet: 'archive-worksheets-limits/getList',
            paginateLoad: 'archive-worksheets-limits/getPaginateLoad',
        }),
        worksheet_headers () {
            return [
            {
                text: 'Worksheet Title',
                align: 'left',
                sortable: false,
                value: 'title'
            },
            { text: 'Year', value: 'year' },
            { text: 'Level', value: 'levelName' },
            { text: 'Topic', value: 'topicName' },
            { text: 'Created By', value: 'created_by' },
            { text: 'Option', value: 'option', sortable: false }
            ]
        },
        level () {
            return this.$store.getters['level/level']
        },
    },
    methods:{
        initialize (refresh = false) {
            // Build filterData for level and topic_id
            const filterData = {};
            if (this.filterData && this.filterData.primary_level) {
                filterData.primary_level = this.filterData.primary_level;
            }
            if (this.filterData && this.filterData.topic) {
                filterData.topic = this.filterData.topic;
            }
            if (this.worksheet.length === 0 || refresh || this.paginateLoad) {
                this.$store.dispatch('archive-worksheets-limits/initialize', { year:this.selected_year , loading:refresh, filter:filterData })
            } else {
                // this.$store.dispatch('isLoading', false)
            }
        },
        getMainTopic(level){
            this.$axios.get(`topic?level=${level}`).then((response)=>{
            this.mainTopic = response.data.data  
            }).catch((err)=>{
            console.log(err)  
            })
        },
        resetFilter() {
            this.filterData = {
                primary_level: 0,
                topic: 0
            };
        },
        seeWorksheetItem(item){
            this.worksheet_dialog = true
            this.$store.dispatch('isLoading', true)
            this.$axios
            .get('e-lesson/worksheet/' + item.id)
            .then((response) => {
                // this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                this.form = objectAssignDeep({}, response.data.data)
                this.loadTopic()
                this.$validator.reset()
            })
            .catch(err => {
                console.log('error')
                console.log(err)
            })
            .finally(() => {
                this.$store.dispatch('isLoading', false)
            })
        },
        cloneItem(item){
            this.$swal({
            title: 'Clone Worksheets',
            text:  'Do you want to Clone this worksheet?',
            type: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, clone it!',
            cancelButtonText: 'No, cancel!',
            reverseButtons: true,
            }).then((result) => {
                if (result.value) {
                    this.$store.dispatch('isLoading', true)
                    this.$axios.get('e-lesson/clone/worksheet/' + item.id)
                    .then((response) => {
                        this.$store.dispatch('isLoading', false)
                        this.$swal.fire({
                            type: 'success',
                            title: 'Clone Worksheet Successfully',
                        })
                    }).catch((err)=>{
                        console.log(err.response.data)
                        this.$swal.fire({
                            type: 'error',
                            title: 'Something went Wrong',
                            text: err.response.data.error
                        })
                        this.$store.dispatch('isLoading', false)
                    })
                }
            })

        },
        loadTopic () {
            var level_id = (this.form.level) ? this.form.level : 0
            this.$axios.get('topic?level=' + level_id)
            .then((response) => {
                this.topic = response.data.data
            }).finally(() => {

            })
        },
        closeWorksheet () {
            this.qr_string = ""
            this.worksheet_dialog = false
            Object.assign(this.form, {})
            this.e7 = 1
        },
        previewFile(item,file){
        var file_type = file.name.split('.').pop().toLowerCase()
        const acceptedImageTypes = ['gif', 'jpeg','jpg','png'];
        const acceptedVideoTypes = ['mp4','mov','m4v','avi','mpg','mkv'];
        var str1 =  process.env.AWS_URL +'/'+process.env.AWS_ENV+"/worksheets/"+item.id
        var str2 =  file.name

        if (acceptedImageTypes.includes(file_type)){
            this.stillLoad = true
            this.preview_type = "graphics"
            this.file_source = str1 + "/graphics/" +str2
            this.frameDialog = true
            this.checkUrl(this.file_source)
        } else if (acceptedVideoTypes.includes(file_type)){
            this.stillLoad = true
            this.preview_type = "videos"
            this.playerOptions.sources[0].src = str1+"/videos/"+str2
            this.frameDialog = true
            this.checkUrl(this.playerOptions.sources[0].src)
        }else{
          if(file.type == "graphics"){
            this.stillLoad =true
            this.preview_type = file_type
            var url = str1+"/graphics/"+str2
            this.file_source = url
            this.frameDialog = true
            this.checkUrl(url)
          }else{
            this.stillLoad =true
            this.preview_type = file_type
            var url = str1+"/latest_worksheets/"+str2
            this.file_source = url
            this.frameDialog = true
            this.checkUrl(url)
          }
        }
      },
      checkUrl(item){
        var comp = this;
        var req = new XMLHttpRequest();
        req.open('HEAD',item, true);
        req.onreadystatechange = function () {
              if (this.readyState === XMLHttpRequest.DONE) {
                  if (this.status === 200) {
                    if(comp.preview_type=="pdf"||comp.preview_type=="graphics"){
                      setTimeout(function() {
                         comp.stillLoad = false
                      },380)
                    }else{
                      comp.stillLoad = false
                    }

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
      viewPdf(item){
        this.stillLoad = true
        this.frameDialog = true
        var url = process.env.AWS_URL+'/'+process.env.AWS_ENV+"/worksheets/"+item.id +"/pdf/"+item.pdf.name
        this.preview_type = "pdf"
        this.file_source = url
        this.checkUrl(url)
      },
      closeFrame(){
          this.fileSource = null
          this.playerOptions.sources[0].src = null
          this.imageSource = null
          this.pdfSource = null
          this.frameDialog = false
          this.forbidden = null
          if(this.$refs.videoPlayer){
            this.$refs.videoPlayer.options.pause = true;
            this.$refs.videoPlayer.options.muted = true;
          }
      },
       viewQr(item,string){
            this.qr_loading = true
            this.qr_target = item
            this.qr_string = string

            var data = {
            worksheet_id : this.form.id,
            type : string,
            name : item.name
            }
            const token = this.$auth
                .getToken('local')
                .toString()
                .replace('Bearer ', '')

            if(!item.qrcode){
                this.generateQr(data,string)
            }else{
                this.qr_dialog = true
                this.qr_content = item.qrcode+'?token='+token
            }
        },
        generateQr(item,string){
            this.$axios.post('e-lesson/qrcode/generate',item)
                .then((response) => {
                this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                this.form = objectAssignDeep({}, response.data.data)
                this.qr_dialog = true
                const token = this.$auth
                    .getToken('local')
                    .toString()
                    .replace('Bearer ', '')

                if(string == 'pdf'){
                    var url =this.form[string]
                }else{
                    url = collect(this.form[string]).where("timestamp",this.qr_target.timestamp).first()
                }
                this.qr_content = url.qrcode+'?token='+token

                }).catch((err)=>{
                if(err.response.status == 404){
                    this.$toast('File not found. Please reupload the file', {
                    position: 'top-right',
                    type: 'error',
                    timeout: 3000,
                    closeOnClick: true,
                    pauseOnFocusLoss: true,
                    pauseOnHover: true,
                    draggable: true,
                    draggablePercent: 0.6,
                    hideCloseButton: false,
                    hideProgressBar: false,
                    icon: true
                    })
                }
                console.log("error")
            })
        },

        imageLoaded(e){
            this.qr_loading = false
        },
        imageUrlAlt(e){
        if(this.qr_dialog == true){
            var data = {
                worksheet_id : this.form.id,
                type : this.qr_string,
                name : this.qr_target.name
            }
            if(this.qr_string==""){
                this.reload_image = true
            }else{
                var data = {
                worksheet_id : this.form.id,
                type : this.qr_string,
                name : this.qr_target.name
                }
                this.generateQr(data,this.qr_string)
            }

            console.log("qr code not found on spaces and regenerate new one")
            }
        },
        downloadQr(){

        },
        closeQr(){
                this.qr_dialog = false
                this.qr_content = ""
                this.qr_target = null
                this.qr_loading = false
                this.reload_image = false
                if(this.qr_string == ""){
                    Object.assign(this.form, {})
                }
        },
        reloadQr(){
            this.qr_loading = true
            var data = {
                worksheet_id : this.qr_target.id,
                }
            this.$axios.post('e-lesson/qrcode/worksheet/generate',data)
            .then((response) => {
                this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                this.qr_dialog = true
                this.form = objectAssignDeep({}, response.data.data)
                const token = this.$auth
                    .getToken('local')
                    .toString()
                    .replace('Bearer ', '')
                this.qr_content = this.form.qrcode+'?token='+token
                this.reload_image = false
                this.qr_loading = false
            }).catch((err)=>{
            this.qr_loading = false
            console.log("error")
            })
        },
        worksheetQr(item){
            this.qr_dialog = true
            this.qr_loading = true
            this.qr_target = item
            this.$axios.get('e-lesson/qrcode/worksheet/'+item.id)
            .then((response) => {
            const token = this.$auth
                .getToken('local')
                .toString()
                .replace('Bearer ', '')
            this.qr_content = response.data.qr_code+'?token='+token
            }).catch((err)=>{
                if(err.response.status == 404){
                this.$toast('File not found. Please try to regenerate the file', {
                    position: 'top-right',
                    type: 'error',
                    timeout: 3000,
                    closeOnClick: true,
                    pauseOnFocusLoss: true,
                    pauseOnHover: true,
                    draggable: true,
                    draggablePercent: 0.6,
                    hideCloseButton: false,
                    hideProgressBar: false,
                    icon: true
                })
                }
                console.log("error")
            })
        },
        closeVideo(){
            this.file_source ="v/"
            this.preview_type=""
            this.playerOptions.sources[0].src = null
            this.forbidden=false
            this.stillLoad=false
            this.playerOptions.sources[0].src=""
            this.frameDialog = false;
            if(this.$refs.videoPlayer){
                this.$refs.videoPlayer.options.pause = true;
                this.$refs.videoPlayer.options.muted = true;
            }
        },
        getData(item){
            this.resetList()
            this.$store.dispatch('level/getLevel')
            this.$store.dispatch('schedule/getSchedule')
            // if(item == true){
            //     this.$axios
            //     .get('e-lesson/archived-years/worksheets')
            //         .then((response) => {
            //             var year = collect(response.data.data).reverse().first()
            //             this.$store.dispatch('archive-worksheets-limits/initialize', { year:year , loading:false })
            //         })

            // }else{
                console.log(this.selected_year)
                this.$store.dispatch('archive-worksheets-limits/initialize', { year:this.selected_year , loading:false })
            // }

        },
        resetList(){
            this.$store.commit('archive-worksheets-limits/updateWorksheet', [])

        },
        openClone(){
            this.clone_dialog = true
        },
        closeClone(){
            this.$refs.clone.reset()
            this.cloneForm = Object.assign(this.cloneForm,this.defaultCloneForm)
            this.clone_dialog = false
            this.clone_level = []
        },
        checkLevel(){
            this.$axios.get('e-lesson/level-by/archived-years/worksheets/'+this.cloneForm.year)
                .then((response) => {
                    this.clone_level = response.data.data
            })
        },
        bulkClone(){
            this.$refs.clone.validate().then((success)=>{
                if(!success){
                    return
                }else{
                    this.$swal({
                    title: 'Clone Worksheets',
                    text:  'Do you want to Clone the worksheet by selected option?',
                    type: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Yes, clone it!',
                    cancelButtonText: 'No, cancel!',
                    reverseButtons: true,
                    }).then((result) => {
                        if (result.value) {
                            this.$store.dispatch('isLoading', true)
                            this.$axios.post('e-lesson/clone/worksheets',this.cloneForm)
                            .then((response) => {
                                    this.$store.dispatch('isLoading', false)
                                    this.$swal.fire({
                                        type: 'success',
                                        title: 'Mass Clone Worksheets Successfully',
                                    })
                                    this.closeClone()
                                    this.initialize(true)
                                }).catch((err)=>{
                                    console.log(err.response.data)
                                    this.$swal.fire({
                                        type: 'error',
                                        title: 'Something went Wrong',
                                        text: err.response.data.error
                                    })
                            })
                        }
                    })
                }
            })
        }
    }
}
</script>
<style>
.file-timestamp{
  font-size: 10px;
}
</style>
