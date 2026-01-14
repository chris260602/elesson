<template>
    <v-container>
        <v-card>
            <v-card-title class="d-flex align-center">
                <span class="mb-2">
                Archived E-lessons Period 
                </span>
                <v-select v-model="selected_year" :items="years" label="Years" class="mx-5 mb-5" @change="getData()" hide-details/>
               
                <v-text-field
                    v-model="search"
                    append-icon="mdi-magnify"
                    label="Search"
                    single-line
                    hide-details
                    class="mx-5 mb-5"
                ></v-text-field>
            </v-card-title>
            <v-card-text>
                <v-data-table :headers="headers" :items="archive" :search="search" :loading="isLoading||paginateLoad">
                    <template v-slot:item.published="{item}">
                        {{item.published|published}}
                    </template>
                    <template v-slot:item.option="{ item }">
                        <v-icon small class="mx-1" @click="seeItem(item)">mdi-eye</v-icon>
                    </template>
                </v-data-table>
                <v-dialog v-model="dialog" fullscreen>
                <v-card>
                    <v-toolbar dark color="primary">
                        <v-btn icon dark @click="closeAll();resetAll()">
                            <v-icon>mdi-close</v-icon>
                        </v-btn>
                        <v-toolbar-title>{{(topical)?'View Topical Tests Plan':'View E-Lesson Plan'}}</v-toolbar-title>
                        <v-spacer></v-spacer>
                    </v-toolbar>


                    <v-layout justify-center class="mt-8">
                        <v-stepper v-model="e6" vertical>
                            <v-stepper-step :complete="e6 > 1" step="1" :editable="step1Editable">
                                {{(topical)?'View Topical Tests Plan':'View E-Lesson Plan'}}
                            </v-stepper-step>

                            <v-stepper-content step="1">
                                <v-form data-vv-scope="formYear">
                                    <v-card class="mb-12" width="700px" height="auto" outlined>
                                        <v-row>
                                            <v-col>
                                                    <span class="layout justify-start ml-2">
                                                        Year :
                                                    </span>
                                            </v-col>
                                            <v-col>
                                                <v-text-field
                                                        v-model="eLessonForm.year"
                                                        class="mr-2"
                                                        solo
                                                        dense
                                                        :readonly="true"
                                                ></v-text-field>
                                            </v-col>
                                        </v-row>
                                        <v-row>
                                            <v-col>
                                                    <span class="layout justify-start ml-2">
                                                        Level :
                                                    </span>
                                            </v-col>
                                            <v-col>
                                                <v-text-field
                                                        v-model="eLessonForm.level"
                                                        class="mr-2"
                                                        solo
                                                        :readonly="true"
                                                        dense
                                                >
                                                </v-text-field>
                                            </v-col>
                                        </v-row>

                                        <v-row v-if="!topical" >
                                            <v-col>
                                                    <span class="layout justify-start ml-2">
                                                        Term :
                                                    </span>
                                            </v-col>
                                            <v-col>

                                                <v-text-field
                                                        v-model="eLessonForm.term"
                                                        class="mr-2"
                                                        solo
                                                        dense
                                                        :readonly="true"
                                                >
                                                </v-text-field>
                                            </v-col>
                                        </v-row>

                                    </v-card>
                                </v-form>
                                <v-card-actions class="mb-1">
                                    <v-btn color="primary" @click="continueLesson()">Continue</v-btn>
                                    <v-btn color="error" @click="closeAll();resetAll()">Cancel</v-btn>
                                </v-card-actions>
                            </v-stepper-content>

                            <v-stepper-step :complete="e6 > 2" step="2" :editable="editable">{{(topical)?'Topical Tests':'E-Lesson'}}</v-stepper-step>

                            <v-stepper-content step="2">
                                <v-card class="mb-12" width="1200" height="auto" outlined :loading="tabLoading">
                                    <v-tabs vertical v-model="selectedTab">
                                        <v-tab v-if="!topical">
                                            <v-icon left>mdi-view-list</v-icon>
                                            <span class="layout justify-start">Review</span>
                                        </v-tab>
                                        <v-tab key="second">
                                            <v-icon left>mdi-newspaper</v-icon>
                                            <span class="layout justify-start">{{(topical)?'Topical Tests':'Main'}}</span>
                                        </v-tab>
                                        <v-tabs-items v-model="selectedTab">
                                            <v-tab-item v-if="!topical">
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
                                                    <v-card flat>
                                                        <v-card-text>
                                                            <v-data-table :headers="review"
                                                                        :items="eLessonForm.review_lesson">
                                                                <template v-slot:item.option="{ item }">
                                                                    <v-icon small @click="seeItemReview(item)">
                                                                        mdi-eye
                                                                    </v-icon>
                                                                </template>
                                                            </v-data-table>
                                                        </v-card-text>
                                                    </v-card>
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
                                                    <v-card flat>
                                                        <template v-if="topical">
                                                            <v-data-table :headers="topicalHeaders"
                                                                        :items="eLessonForm.main_lesson">
                                                                <template v-slot:item.option="{ item }">
                                                                    <v-icon small @click="seeItemMain(item)">mdi-eye
                                                                    </v-icon>
                                                                </template>
                                                            </v-data-table>
                                                        </template>
                                                        <template v-else>
                                                            <v-data-table :headers="mainHeaders"
                                                                        :items="eLessonForm.main_lesson">
                                                                <template v-slot:item.option="{ item }">
                                                                    <v-icon small @click="seeItemMain(item)">mdi-eye
                                                                    </v-icon>
                                                                </template>
                                                            </v-data-table>
                                                        </template>
                                                    </v-card>
                                                </template>
                                            </v-tab-item>
                                        </v-tabs-items>
                                    </v-tabs>

                                </v-card>
                            </v-stepper-content>
                        </v-stepper>

                    </v-layout>


                    <!-- dialog2 -->
                    <v-dialog v-model="dialog2" width="800" persistent>
                        <v-card>
                            <v-form data-vv-scope="formReviewLesson">
                                <v-card-title>
                                    View Review Lesson
                                </v-card-title>
                                <v-card-text>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start mt-5 ml-3">
                                        Instruction:
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-textarea
                                                    v-model="lesson_review.instruction"
                                                    :readonly="true"
                                                    outlined
                                            ></v-textarea>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start mt-5 ml-3">
                                        Title:
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="lesson_review.title"
                                                    :readonly="true"
                                                    outlined
                                            ></v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Level :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="lesson_review.level.code"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Topic :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="lesson_review.topic.name"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Tags :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="lesson_review.tags"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Worksheet :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="lesson_review.worksheet.title"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Materials :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-data-table :headers="reviewHeader" :items="lesson_review.materials"
                                                        sort-by='sequence'>
                                                <template v-slot:item.select="{ item }">
                                                    <v-checkbox
                                                            v-model="item.select"
                                                            label="select"
                                                            
                                                            :readonly="true"
                                                    ></v-checkbox>
                                                </template>
                                                <template v-slot:item.link_title="{item}">
                                                        <v-text-field
                                                                v-model="item.link_title"
                                                                class="mt-2"
                                                                outlined
                                                                :readonly="true"
                                                        ></v-text-field>
                                                </template>
                                            
                                            </v-data-table>
                                        </v-col>
                                    </v-row>
                                </v-card-text>
                                <v-card-actions class="layout justify-end">
                                    <v-btn color="error" @click="closeReview()">cancel</v-btn>
                                </v-card-actions>
                                
                            </v-form>
                        </v-card>
                    </v-dialog> 
                    <!-- end dialog2  -->

                    <!-- dialog3 -->
                    <v-dialog v-model="dialog3" width="1200" persistent>
                        <v-card>
                            <v-form data-vv-scope="formMainLesson">
                                <v-card-title>
                                    {{(topical)?'View Topical Tests':'View Main Lessons'}}
                                </v-card-title>
                                <v-card-text>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Lesson Title :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="main_lesson.title"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Main Instruction :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-textarea
                                                    v-model="main_lesson.main_instruction"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-textarea>
                                        </v-col>
                                    </v-row>
                                    <v-row v-if="topical">
                                        <v-col class="col-3 mt-5">
                                          <span class="layout justify-start ml-2">
                                            Passcode :
                                          </span>
                                        </v-col>
                                        <v-col class = "d-flex align-start">
                                          <v-checkbox v-model="main_lesson.enable_passcode">
                                          </v-checkbox>
                                          <v-text-field  
                                            v-model="main_lesson.passcode"
                                            class="mt-3 mr-2"
                                            type="number"
                                            v-validate="`${((main_lesson.enable_passcode)?'required|max:4|min:4|min_value:0':'')}`"
                                            :error-messages="errors.collect('main_lesson.passcode|Passcode')"
                                            data-vv-name="main_lesson.passcode|Passcode"
                                            solo
                                            dense
                                            :disabled="!main_lesson.enable_passcode"
                                          />
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Level :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="eLessonForm.level_primary.code"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row v-if="!topical">
                                        <v-col class="col-3">
                                        <span class="layout justify-start ml-2">
                                            Term and Week:
                                        </span>
                                        </v-col>
                                        <v-col>
                                            <v-select
                                                    v-model="eLessonForm.term"
                                                    label="Please select the Term"
                                                    class="mr-2"
                                                    :items="schedule.items"
                                                    solo
                                                    readonly
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('main_lesson.term|Term')"
                                                    data-vv-name="main_lesson.level|Term"
                                            >
                                            </v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Topic :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="main_lesson.topic.name"
                                                    label="Please select the Topic"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Tags :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="main_lesson.tags"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Worksheet :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="main_lesson.worksheet.title"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Materials :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-data-table :headers="mainLessonHeader" :items="main_lesson.materials"
                                                        sort-by='sequence'>
                                                <template v-slot:item.select="{ item }">
                                                    <v-checkbox
                                                            v-model="item.select"
                                                            label="select"
                                                            outlined
                                                            :readonly="true"
                                                    ></v-checkbox>
                                                </template>
                                                <template v-slot:item.instruction="{ item }">
                                                    <v-textarea
                                                            v-model="item.instruction"
                                                            class="mt-7"
                                                            row-height="18"
                                                            auto-grow
                                                            outlined
                                                            :readonly="true"
                                                    ></v-textarea>
                                                </template>
                                                <template v-slot:item.link_title="{ item }">
                                                    <v-text-field
                                                            v-model="item.link_title"
                                                            outlined
                                                            class="mt-7"
                                                            :readonly="true"
                                                    ></v-text-field>
                                                </template>
                                            </v-data-table>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Conclusion :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-text-field
                                                    v-model="main_lesson.conclusion"
                                                    class="mr-2"
                                                    outlined
                                                    :readonly="true"
                                            >
                                            </v-text-field>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2 mt-5">
                                        Given as homework :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-checkbox
                                                    v-model="main_lesson.homework"
                                                    :readonly="true"
                                            ></v-checkbox>

                                        </v-col>
                                    </v-row>
                                </v-card-text>
                                <v-card-actions class="layout justify-end">
                                    <v-btn color="error" @click="closeMain()">cancel</v-btn>
                                </v-card-actions>
                            
                            </v-form>
                        </v-card>
                    </v-dialog> 
                    <!-- end dialog3 -->
                </v-card>
                </v-dialog>
            </v-card-text>
        </v-card>
    </v-container>
</template>
<script>
import moment from 'moment'
import { mapGetters } from 'vuex'
import ArchiveWorksheets from '../../components/ArchiveWorksheets.vue'

const objectAssignDeep = require(`object-assign-deep`)

export default {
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
    middleware: ['isStudent','AclLevel2'],
    layout: 'dashboard',
    components:{
        ArchiveWorksheets
    },
    async fetch() {
        await this.$store.dispatch('worksheet/getClonedYears').then(()=>{
            this.getData(true)
        })
    },
    data(){
        return {
            worksheet:[],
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
            dialog:false,
            dialog2:false,
            dialog3:false,
            step1Editable: true,
            disableTab:false,
            selectedTab:0,
            btnLoading:true,
            e6:1,
            editable:true,
            search:null,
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
            eLessonForm:{
                level_primary:{code:""}
            },
            lesson_review:
                {
                    level:{code:""},
                    topic:{name:""},
                    worksheet:{title:""}
                }
            ,
            main_lesson: 
                {
                    level:{code:""},
                    topic:{name:""},
                    worksheet:{title:""}
                },
            levelField:false,
            tabLoading:false,
            selected_year:"",
            topicalHeaders: [
                {
                    text: 'Lesson Title',
                    align: 'left',
                    sortable: false,
                    value: 'title'
                },
                { text: 'Level', value: 'level.code' },
                { text: 'Topic', value: 'topic.name' },
                { text: 'Tags', value: 'tags' },
                { text: 'Worksheet', value: 'worksheet.title' },
                { text: 'Option', value: 'option', sortable: false }
            ],
            topical:false
        }
    },
    watch: {
        // $route(to, from) {
        // var id = to.hash.substring(1)
        //     this.$store.commit('archive-limits/updateWorksheet',[])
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
    },
    mounted(){
        this.$store.dispatch('template/getClonedYears')
        this.getData(true)
        // const id =  this.$route.hash.substring(1)
        // this.initialize(id,false)
    },
    computed:{
        options: {
            get () {
            return this.$store.getters['archive-limits/getOptions']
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
                var years = this.$store.getters['template/cloned_years']
                var current_year = 2024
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
            archive: 'archive-limits/getList',
            paginateLoad: 'archive-limits/getPaginateLoad',
        }),
        level () {
            return this.$store.getters['level/level']
        },
        schedule () {
            return this.$store.getters['schedule/schedule']
        },
        headers () {
            return [
            {
                text: 'Year',
                align: 'left',
                sortable: false,
                value: 'year'
            },
            { text: 'Title', value: 'title' },
            { text: 'Term', value: 'term' },
            { text: 'Topical', value: 'topical_label' },
            { text: 'Level', value: 'level_primary.code' },
            { text: 'Published', value: 'published' },
            { text: 'Option', value: 'option', sortable: false }
            ]
        },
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
        mainHeaders(){
            return [
            {
                text: 'Lesson Title',
                align: 'left',
                sortable: false,
                value: 'title'
            },
            { text: 'Level', value: 'level.code' },
            { text: 'Term & Week', value: 'term' },
            { text: 'Topic', value: 'topic.name' },
            { text: 'Tags', value: 'tags' },
            { text: 'Worksheet', value: 'worksheet.title' },
            { text: 'Option', value: 'option', sortable: false }
                ]
        }, 
        review(){ 
            return [
                {
                    text: 'Level',
                    align: 'left',
                    sortable: false,
                    value: 'level.code'
                },
                { text: 'Title', value: 'title' },
                { text: 'Topic', value: 'topic.name' },
                { text: 'Tags', value: 'tags' },
                { text: 'Worksheet', value: 'worksheet.title' },
                { text: 'Option', value: 'option', sortable: false }
            ]
        },
        reviewHeader () {
            return [
                {
                    text: 'Select',
                    align: 'left',
                    sortable: false,
                    value: 'select'
                },
                { text: 'Materials', value: 'name', sortable: false },
                { text: 'Link Title', value: 'link_title', sortable: false },
                { text: 'Sequence', value: 'sequence', sortable: false }
            ]
        },
        mainLessonHeader(){
            return [
                {
                    text: 'Select',
                    align: 'left',
                    sortable: false,
                    value: 'select'
                },
                { text: 'Materials', value: 'name', sortable: false },
                { text: 'Instruction', value: 'instruction', sortable: false },
                { text: 'Link Title', value: 'link_title', sortable: false },
                { text: 'Sequence', value: 'sequence', sortable: false }
            ]
        },
    },
    methods:{
        initialize (id , refresh = false) {
            this.$store.dispatch('level/getLevel')
            this.$store.dispatch('schedule/getSchedule')
            // this.$store.dispatch('isLoading', true)
            if (this.worksheet.length === 0 || refresh || this.paginateLoad) {
                this.$store.dispatch('archive-limits/initialize', { year:this.selected_year , loading:refresh })
            } else {
                // this.$store.dispatch('isLoading', false)
            }
        },
       
        seeItem(item){
            this.$store.dispatch('isLoading', true)
            if(item.topical === 'Yes'){
                this.topical = true
            }
            this.tabLoading = true
            this.disableTab = true
            this.$axios.get('e-lesson/template/' + item.id)
            .then((response) => {
                this.eLessonForm = response.data.data
                this.disableTab = false
                this.tabLoading = false
                this.dialog = true
            }).catch((error) => {
                console.log(error)
                this.disableTab = false
                this.tabLoading = false
            }).finally(() => {
                this.$store.dispatch('isLoading', false)
            })
        },
        closeAll () {
            this.dialog = false
        },
        closeReview () {
            this.dialog2 = false
            this.resetAll('review')
        },
        closeMain(){
            this.dialog3 = false
            this.resetAll('main')
        },
        resetAll (item) {
            if(item == 'review'){
                this.e6 = 2
                this.lesson_review =  {
                    level:{code:""},
                    topic:{name:""},
                    worksheet:{title:""}
                }
            }else if (item == 'main'){
                this.e6 = 2
                this.main_lesson = {
                    level:{code:""},
                    topic:{name:""},
                    worksheet:{title:""}
                }
            }else{
                this.e6 = 1
                this.topical = false
                this.eLessonForm={
                    level_primary:{code:""}
                }
                this.$validator.reset()
                this.selectedTab = 0
            }
            
        },
        continueLesson(){
                //send to backend Api
                this.btnLoading = true
                this.e6 = 2
        },
        seeItemMain(item){
            this.dialog3 = true
            this.main_lesson =  item
        },
        seeItemReview(item){
            this.dialog2 = true
            this.lesson_review =  item
        },
        getData(item){
            this.resetList()
            this.$store.dispatch('level/getLevel')
            this.$store.dispatch('schedule/getSchedule')
            // if(item == true){
            //     this.$axios 
            //     .get('e-lesson/archived-years/template')
            //         .then((response) => {
            //             var year = collect(response.data.data).reverse().first()
            //             this.$store.dispatch('archive-limits/initialize', { year:year , loading:false })
            //         })
            // }else{
                this.$store.dispatch('archive-limits/initialize', { year:this.selected_year , loading:false })
            // }   
           
        },
        resetList(){
            this.$store.commit('archive-limits/updateWorksheet', [])
        }
    }
    
    
}
</script>

<style>
.file-timestamp{
  font-size: 10px;
}
</style>