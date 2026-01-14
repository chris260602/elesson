<template>
  <div class="mt-10">
    <v-card>
      <v-card-title>
          <div>
            <span class="mr-5">Revision Word Problems</span>
          </div>
          <v-spacer />
          <v-btn tile :small="$vuetify.breakpoint.smAndDown" color="primary" dark class="mb-2" @click="newItem()">New
            Item
          </v-btn>
      </v-card-title>
      <div class="px-4 d-flex">
        <v-select v-model="filterData.primary_level" :items="levels" item-text="name" item-value="id" class="mr-2" label="Primary Level" @change="getMainTopic" outlined dense hide-details></v-select>
        <v-select v-model="filterData.main_topic" :items="mainTopic" item-text="name" item-value="subject_id" label="Topic" outlined dense hide-details> </v-select>
      </div>
      <v-card-text>
        <v-data-table :headers="tableHeader" :items="tableItems" mobile-breakpoint="300" :loading="false"
          loading-text="Loading... Please wait" :search="search">
          <template v-slot:top>
            <v-toolbar flat>
              <v-btn text icon :small="$vuetify.breakpoint.smAndDown" color="primary" :loading="false"
                @click="getTableData(true)">
                <v-icon>mdi-cached</v-icon>
              </v-btn>
              <v-text-field v-model="search" append-icon="mdi-magnify" label="Search" single-line
                hide-details></v-text-field>
            </v-toolbar>
          </template>
          <template v-slot:item.option="{ item }">
            <v-icon small @click="editItem(item)">
              mdi-pencil
            </v-icon>
            <v-icon small @click="deleteItem(item)">
              mdi-delete
            </v-icon>
            <v-icon small @click="swapItem(item)">
              mdi-swap-vertical-bold
            </v-icon>
            <v-icon small @click="viewItem(item)">
              mdi-eye
            </v-icon>
          </template>
          <template v-slot:item.difficulty="{ item }">
            <v-rating readonly hover length="3" v-model="item.difficulty"></v-rating>
          </template>
          <template v-slot:no-data>
            No data is available
          </template>
        </v-data-table>
        <v-dialog v-model="dialog" max-width="930" persistent>
          <v-stepper v-model="step" vertical>
            <v-stepper-step :complete="step > 1" step="1" complete-icon="mdi-pencil-outline" :editable="editableStep">
              {{ formTitle }}
            </v-stepper-step>
            <v-stepper-content step="1">
              <v-card>
                <ValidationObserver ref="form1" tag="form">
                  <v-card-text>
                    <v-select-validate v-model="form.level_id" :items="levels" label="Level" rules="required"
                      item_text="name" item_value="id" @change="getQuestionNoLevel"></v-select-validate>
                    <v-select-validate v-model="form.subject_id" :items="mainTopic" label="Topic" rules="required"
                      item_text="name" item_value="subject_id" @change="getQuestionNoTopic" :loading = "questionTopicLoading"></v-select-validate>
                    <v-text-field-validate v-model="form.question_no" type="number" name="question_number"
                      label="Question No." rules='required' :readonly="true" :loading = "questionNoLoading"/>
                    <v-select-validate v-model="form.difficulty" :items="difficultyDropdown" label="Difficulty"
                      rules="required" item_value="id" item_text="name"></v-select-validate>
                    <v-textarea label="Comment" v-model="form.comment" outlined hide-details/>
                  </v-card-text>
                </ValidationObserver>
                <v-card-actions class="d-flex justify-end">
                  <v-btn :small="$vuetify.breakpoint.smAndDown" color="error" @click="close">Cancel</v-btn>
                  <v-btn :small="$vuetify.breakpoint.smAndDown" color="primary"
                    @click="() => handleContinue(2)">Continue</v-btn>
                </v-card-actions>
              </v-card>
            </v-stepper-content>
            <v-stepper-step :complete="step > 2" step="2" :editable="editableStep">
              Upload Revision Word Problems File
            </v-stepper-step>
            <v-stepper-content step="2">
              <v-card>
                <ValidationObserver ref="form2" tag="form">
                  <v-card-text>
                    <v-alert
                      dense
                      text
                      type="warning"
                    >
                      Please dont refresh or close the page when uploading
                    </v-alert>
                      <p class="mb-0">Question Text <span :style="{color: remainingLength >= 0 ?  '' :'red', fontWeight: 'bold'}">{{ remainingLength }} characters remaining</span>, Maximum <span :style="{color: remainingEnters >= 0 ?  '' :'red', fontWeight: 'bold'}">{{ maxEnter }} </span> Lines</p>
                      <vue-editor ref="quillQuestion" v-model="form.question_text" :editorToolbar="customToolbar"
                      :class="((trySubmit && !checkTextAvail(form.question_text)) || remainingEnters < 0) ? 'error' : ''" id="question_text"></vue-editor>
                      <div class="d-flex" style="gap: 0.5rem; font-weight: bold; font-size: 1.2rem">
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#8736')">&#8736</p>
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#9651')">&#9651</p>
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#8776')">&#8776</p>
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#162')">&#162</p>
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#176')">&#176</p>
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#10003')">&#10003</p>
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#10178')">&#10178</p>
                        <p class="mb-0 symbolButton" @click="insertSymbol('&#960;')">&#960;</p>
                      </div>
                      <template v-if="trySubmit">
                          <p v-if="!checkTextAvail(form.question_text)" class="red--text mt-1 ml-2">Question Text is required.</p>
                      </template>
                        <p v-if="remainingEnters < 0" class="red--text mt-1 ml-2">Excedeed max lines</p>
                          <div class="d-flex align-center mt-10 mb-10">
                            <v-btn color="primary" @click="insertFractions">Insert Fractions</v-btn>
                            <div class="d-flex ml-5">
                              <input type="number" v-model="fraction.input_1" class="fraction_input mt-1 mb-1"/>
                              <div class="d-flex flex-column ml-3">
                                <input type="number" v-model="fraction.input_2" class="fraction_input mb-2"/>
                                <div style="width: 100%; height: 1px; border-top: 1px solid black"></div>
                                <input type="number" v-model="fraction.input_3" class="fraction_input mt-2"/>
                              </div>
                            </div>
                          </div>

                          <div>
                            <p>Select Layout</p>
                            <v-radio-group v-model="form.layout_code" :column="false" :disabled="changeLayoutLoading" mandatory class="pa-3 mb-10" style="border: 1px solid black; overflow: scroll;" @change="showChangeLayout">
                              <v-radio value="A" class="d-flex flex-column-reverse justify-center mr-5" style="gap: 0.5rem;">
                                <template v-slot:label>
                                  <div class="d-flex flex-column align-center">
                                    <div class="d-flex flex-column" style="color: black; font-size: 0.7rem; gap: 0.5rem">
                                      <div style="width: 110px; height: 30px; border: 1px solid black; display: flex; justify-content: center; align-items: center;">TEXT</div>
                                      <div style="width: 110px; height: 70px; border: 1px solid black; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                                        <span style="font-weight: bold">
                                          GRAPHIC
                                      </span>
                                      <span style="font-size: 10px; font-weight: bold;">952 x 326</span>
                                      <span style="font-size: 10px; font-weight: bold;">3:1</span>
                                    </div>
                                    </div>
                                    <p class="mt-3 mb-0">1</p>
                                  </div>
                                </template>
                              </v-radio>
                              <v-radio value="B" class="d-flex flex-column-reverse justify-center mr-5" style="gap: 0.5rem;">
                                <template v-slot:label>
                                  <div class="d-flex flex-column align-center">
                                    <div class="d-flex flex-column" style="color: black; font-size: 0.7rem; gap: 0.5rem">
                                      <div style="width: 110px; height: 30px; border: 1px solid black; display: flex; line-height: 15px; flex-direction: column; justify-content: center; align-items: center;">
                                      <span style="font-size: 10px; font-weight: bold;">952 x 88</span>
                                      <span style="font-size: 10px; font-weight: bold;">10:1</span></div>
                                      <div style="width: 110px; height: 70px; border: 1px solid black; display: flex; justify-content: center; align-items: center;">TEXT</div>
                                    </div>
                                    <p class="mt-3 mb-0">2</p>
                                  </div>
                                </template>
                              </v-radio>
                              <v-radio value="C" class="d-flex flex-column-reverse justify-center mr-5" style="gap: 0.5rem;">
                                <template v-slot:label>
                                  <div class="d-flex flex-column align-center">
                                    <div class="d-flex" style="color: black; font-size: 0.7rem; gap: 0.5rem">
                                      <div style="width: 60px; height: 100px; border: 1px solid black; display: flex; justify-content: center; align-items: center;">TEXT</div>
                                      <div style="width: 60px; height: 100px; border: 1px solid black; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                                        <span style="font-weight: bold">
                                          GRAPHIC
                                        </span>
                                        <span style="font-size: 10px; font-weight: bold;">342 x 366</span>
                                        <span style="font-size: 10px; font-weight: bold;">1:1</span></div>
                                    </div>
                                    <p class="mt-3 mb-0">3</p>
                                  </div>
                                </template>
                              </v-radio>
                              <v-radio value="D" class="d-flex flex-column-reverse justify-center mr-5" style="gap: 0.5rem;">
                                <template v-slot:label>
                                  <div class="d-flex flex-column align-center">
                                    <div class="d-flex" style="color: black; font-size: 0.7rem; gap: 0.5rem">
                                      <div style="width: 60px; height: 100px; border: 1px solid black; display: flex; flex-direction: column; justify-content: center; align-items: center;"><span style="font-weight: bold">
                                          GRAPHIC
                                        </span>
                                        <span style="font-size: 10px; font-weight: bold;">342 x 366</span>
                                        <span style="font-size: 10px; font-weight: bold;">1:1</span></div>
                                      <div style="width: 60px; height: 100px; border: 1px solid black; display: flex; justify-content: center; align-items: center;">TEXT</div>
                                    </div>
                                    <p class="mt-3 mb-0">4</p>
                                  </div>
                                </template>
                              </v-radio>
                              <v-radio value="E" class="d-flex flex-column-reverse justify-center mr-5" style="gap: 0.5rem;">
                                <template v-slot:label>
                                  <div class="d-flex flex-column align-center">
                                    <div class="d-flex flex-column" style="color: black; font-size: 0.7rem; gap: 0.5rem">
                                      <div style="width: 110px; height: 50px; border: 1px solid black; display: flex; justify-content: center; align-items: center;">TEXT</div>
                                      <div style="width: 110px; height: 50px; border: 1px solid black; display: flex; line-height: 15px; flex-direction: column; justify-content: center; align-items: center;">
                                        <span style="font-weight: bold">
                                          GRAPHIC
                                        </span>
                                        <span style="font-size: 10px; font-weight: bold;">952 x 176</span>
                                        <span style="font-size: 10px; font-weight: bold;">5:1</span></div>
                                    </div>
                                    <p class="mt-3 mb-0">5</p>
                                  </div>
                                </template>
                              </v-radio>
                              <v-radio value="F" class="d-flex flex-column-reverse justify-center mr-5" style="gap: 0.5rem;">
                                <template v-slot:label>
                                  <div class="d-flex flex-column align-center">
                                    <div class="d-flex flex-column" style="color: black; font-size: 0.7rem; gap: 0.5rem">
                                      <div style="width: 110px; height: 50px; border: 1px solid black; display: flex; line-height: 15px; flex-direction: column; justify-content: center; align-items: center;"><span style="font-weight: bold">
                                          GRAPHIC
                                        </span>
                                        <span style="font-size: 10px; font-weight: bold;">952 x 176</span>
                                        <span style="font-size: 10px; font-weight: bold;">5:1</span></div>
                                      <div style="width: 110px; height: 50px; border: 1px solid black; display: flex; justify-content: center; align-items: center;">TEXT</div>
                                    </div>
                                    <p class="mt-3 mb-0">6</p>
                                  </div>
                                </template>
                              </v-radio>
                            </v-radio-group>
                          </div>
                    <!-- <ValidationProvider name="Question Text" rules="required" v-slot="{ errors, valid }">
                      <v-textarea v-model="form.question_text" :error-messages="errors" v-bind="$attrs" v-on="$listeners"
                        name="question_text" label="Question Text" dense outlined />
                    </ValidationProvider> -->
                      <upload label="Question Graphic" type="question_graphic" :item="form" :layout-code="form.layout_code" :loading="changeLayoutLoading" @update-form="updateForm" @update-loading="updateBtnLoading"/>
                      <hr class="my-5"/>
                      <upload label="Video Solution" type="video_solution" :item="form" @update-form="updateForm" @update-loading="updateBtnLoading"/>
                      <hr class="my-5"/>
                      <upload label="Written Solution" type="written_solution" :item="form" @update-form="updateForm" @update-loading="updateBtnLoading"/>
                      <hr class="my-5"/>
                    <v-text-field-validate v-model="form.answer" type="text" name="answer" label="Answer" :disable_field="true"/>
                  </v-card-text>
                </ValidationObserver>
                <v-card-actions class="d-flex justify-end">
                  <v-btn :small="$vuetify.breakpoint.smAndDown" color="error" @click="step = 1" :loading="btnLoading">Back</v-btn>
                  <v-btn :small="$vuetify.breakpoint.smAndDown" color="primary" @click="save" :loading="btnLoading">Save</v-btn>
                </v-card-actions>
              </v-card>
            </v-stepper-content>
          </v-stepper>
        </v-dialog>
        <v-dialog v-model="previewDialog" width="1200">
          <v-card>
            <v-card-title>
              <span class="headline">Preview</span>
            </v-card-title>
            <v-card-text >
              <v-row class="d-flex" :style="getRowStyle">
                <v-col :cols="getColStyle">
                  <v-card class="d-flex text-center justify-center align-center" outlined dense :height="this.form.layout_code === 'A' ?180 : this.form.layout_code === 'B' ? 420 : 400">
                    <p v-if="!form.question_text">There is no question text</p>
                    <vue-editor v-else v-model="form.question_text" :editorToolbar="customToolbar" disabled
                      id="preview" class="preview_editor no-toolbar"></vue-editor>
                  </v-card>
                  <!-- <v-textarea class="text-center" v-model="" label="Question" dense outlined hide-details height="400" readonly/> -->
                </v-col>
                <v-col :cols="getColStyle" v-if="form.question_graphic">
                  <v-img :src="`${previewUrl}/e-resource/revision-word-problems/${form.id}/questionGraphic/${form.question_graphic}`" :height="this.form.layout_code === 'A' ? 420 : this.form.layout_code === 'B' ? 180 : 400" contain></v-img>
                </v-col>
              </v-row>
            </v-card-text>
            <v-card-actions>
              <v-btn :small="$vuetify.breakpoint.smAndDown" color="primary" text @click="closePreview">Close</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <v-dialog v-model="swapDialog" max-width="300" persistent>
        <v-card>
          <v-card-title> Swap Question Number</v-card-title>
          <ValidationObserver ref="swap">
          <v-card-text>
            <v-text-field-validate v-model="swapForm.question_no" label="Swap To Question No." rules="required" />
          </v-card-text>
          </ValidationObserver>
          <v-card-actions>
            <v-btn color="primary" @click="swapQuestionNo">Save</v-btn>
            <v-btn color="error" @click="closeSwap">close</v-btn>
          </v-card-actions>
        </v-card>
        </v-dialog>
      </v-card-text>
    </v-card>
  </div>
</template>
<script>
// import { DefaultSuccessToast } from "../../utils/DefaultToast";
import { ValidationObserver, ValidationProvider } from 'vee-validate'
import vSelectValidate from '~/components/inputs/vSelectValidate.vue'
import Upload from '../../components/Upload.vue'
import VTextFieldValidate from '../../components/inputs/vTextFieldValidate.vue'
import awsS3 from '~/plugins/s3.js'
import { VueEditor } from 'vue2-quill-editor'

export default {
  components: {ValidationObserver, VTextFieldValidate, vSelectValidate, ValidationProvider, Upload, VueEditor,},
  name: "RevisionWordProblems",
  layout: "dashboard",
  middleware:['isStudent'],
  data() {
    return {
      isNewItem:false,
      maxEnter:0,
      remainingEnters:0,
      remainingLength:0,
      currentLayoutCode:null,
      dialog: false,
      previewDialog: false,
      swapDialog: false,
      editableStep:false,
      editedIndex: -1,
      search: '',
      step: 1,
      swapForm:{
        question_no:""
      },
      defaultSwapForm:{
        question_no:""
      },
      form: {
        level_id:"",
        subject_id:'',
        question_no:'',
        difficulty:'',
        comment:'',
        question_text:""
      },
      defaultForm: {
        level_id:"",
        subject_id:'',
        question_no:'',
        difficulty:'',
        comment:'',
        question_text:""
      },
      tableHeader: [
        { text: 'Options', value: 'option', sortable: false },
        { text: 'Comment', value: 'comment' },
        { text: 'Level', value: 'level_label' },
        { text: 'Topic', value: 'subject_label' },
        { text: 'Question No.', value: 'question_no' },
        { text: 'Difficulty', value: 'difficulty' },
        { text: 'Created By', value: 'created_by_label' },
      ],
      tableItems: [],
      levels: [],
      mainTopic:[],
      difficultyDropdown: [
        { id: 1, name: '1' },
        { id: 2, name: '2' },
        { id: 3, name: '3' },
      ],
      questionNoLoading:false,
      questionTopicLoading:false,
      previewUrl:`${process.env.AWS_URL}/${process.env.AWS_ENV}`,
      changeLayoutLoading:false,
      btnLoading:false,
      filterData:{
        primary_level:0,
        main_topic:0
      },
      trySubmit:false,
      customToolbar: [[{ 'script': 'sub'}, { 'script': 'super'}],],
      fraction:{
        input_1:null,
        input_2:null,
        input_3:null
      },
    }
  },
  computed: {
    loading() {
      return this.$store.getters['isLoading'];
    },
    formTitle() {
      return this.editedIndex === -1 ? 'New Revision Word Problems Form' : 'Update Revision Word Problems Form'
    },
    getRowStyle(){
      if(this.form.layout_code === 'A' ) return {'flex-direction':'column','align-items':'center'}
      else if(this.form.layout_code === 'B') return {'flex-direction':'column-reverse','align-items':'center'}
      else if(this.form.layout_code === 'C') return {'flex-direction':'row','align-items':'center'}
      else if(this.form.layout_code === 'D' ) return {'flex-direction':'row-reverse','align-items':'center'}
      else if(this.form.layout_code === 'E' ) return {'flex-direction':'column','align-items':'center'}
      else if(this.form.layout_code === 'F' ) return {'flex-direction':'column-reverse','align-items':'center'}
    },
    getColStyle(){
      if(this.form.question_graphic && !this.form.layout_code) return '6';
      else if(!this.form.question_graphic && (this.form.layout_code === 'C' || this.form.layout_code === 'D')) return '12';
      else if((this.form.question_graphic && (this.form.layout_code === 'C' || this.form.layout_code === 'D'))) return '6';
      else return '12';
    }
  },
  async fetch() {
    await this.getTableData()

    this.$axios.get('level').then((response)=>{
      this.levels = response.data.data  
      this.getMainTopic(this.filterData.primary_level)
    }).catch((err)=>{
      console.log(err)  
    })
    
  },
  watch: {
    filterData: {
      handler() {
        this.getTableData()
      },
      deep:true
    },
    dialog: {
      handler(newVal,oldVal){
        if(newVal)
        this.$nextTick(()=>{
          this.calculateRemainingLength();
          this.calculateRemainingEnters();
        })
      }
    },
    step:{
      handler(newVal,oldVal){
        if(newVal === "2")
        this.$nextTick(()=>{
          this.calculateRemainingLength();
          this.calculateRemainingEnters();
        })
      }
    },
    'form.question_text': {
      handler(newVal,oldVal){
        if(newVal && this.dialog)
        this.$nextTick(()=>{
          this.calculateRemainingLength();
          this.calculateRemainingEnters();
        })
      }
    },
    'form.layout_code': {
      handler(newVal,oldVal){
        if(newVal && oldVal)
        this.$nextTick(()=>{
          this.calculateRemainingLength();
          this.calculateRemainingEnters();
        })
      }
    }
  },
  methods: {
    showChangeLayout(evt){
      if(this.dialog && !this.isNewItem){
        this.$swal.fire({
          title: "Change Layout",
          text: "Are you sure? This will delete your uploaded question graphic",
          showCancelButton: true,
          // confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: 'Confirm'
        }).then(async (result) => {
          if (result.value) {
            this.currentLayoutCode = evt;
            this.changeLayoutLoading = true;
            try {
              this.s3Delete("question_graphic",'/e-resource/revision-word-problems/' + this.form.id + '/'+'questionGraphic'+ '/',this.form.question_graphic)
            } catch (error) {
              this.changeLayoutLoading = false;
                console.error("Error Occured", error);
            } finally {
              this.$store.dispatch('isLoading', false);
            }
          }else{
            this.form.layout_code = this.currentLayoutCode;
          }
        })
      }
      return
    },
    async s3Delete(type, path, fileName) {
            var params = {
                Bucket: 'math-mavens',
                Key: process.env.AWS_ENV + path + fileName,
            };
            var vm = this;
            await awsS3.deleteObject(params, function (err, data) {
                if (err){
                    console.log(err, err.stack);
                }
                else {
                    console.log(data)
                    vm.deletedStatus(type);
                }
            });
        },
        deletedStatus(type) {
            this.$axios.patch(`revision-problem-sums/${this.form.id}/update-file`, { type: type, value: null })
            .then((response) => {
                this.updateForm({type:type , data:response.data.data});
                this.$toast('Content are deleted', {
                    position: 'bottom-right',
                    type: 'success',
                    timeout: 3000,
                    closeOnClick: true,
                    pauseOnFocusLoss: true,
                    pauseOnHover: true,
                    draggable: true,
                    draggablePercent: 0.6,
                    hideCloseButton: false,
                    hideProgressBar: false,
                    icon: true
                });
                this.changeLayoutLoading = false;
            }).catch(err => {
                console.log('error');
                console.log(err);
            })
        },
    calculateRemainingLength(){
      let maxLength;
      if(this.form.layout_code === 'A') maxLength = 555;
      if(this.form.layout_code === 'B') maxLength = 2260;
      if(this.form.layout_code === 'C' || this.form.layout_code === 'D') maxLength = 940;
      if(this.form.layout_code === 'E' || this.form.layout_code === 'F') maxLength = 1130;
      const t = this.$refs.quillQuestion;
      const quill = t.quill.selection.root.parentNode.__quill;
      this.remainingLength = maxLength - (quill.getLength()-1);
      return this.remainingLength;
    },
    calculateRemainingEnters(){
      
      if(this.form.layout_code === 'A') this.maxEnter = 5;
      if(this.form.layout_code === 'B') this.maxEnter = 14;
      if(this.form.layout_code === 'C' || this.form.layout_code === 'D') this.maxEnter = 22;
      if(this.form.layout_code === 'E' || this.form.layout_code === 'F') this.maxEnter = 8;
      const t = this.$refs.quillQuestion;
      const quill = t.quill.selection.root.parentNode.__quill;
      let scrollHeight = quill.root.scrollHeight;
      let totalEnters;
      if(scrollHeight>0){
        totalEnters = (scrollHeight - 24) / 40
      }
      this.remainingEnters = this.maxEnter - totalEnters;
      return this.remainingEnters
    },
    insertQuestionText(text){
      const t = this.$refs.quillQuestion;
      const quill = t.quill.selection.root.parentNode.__quill;
      const num = quill.getSelection(true);
      quill.pasteHTML(num.index,text);
    },
    insertSymbol(symbol){
      this.insertQuestionText(symbol)
    },
    checkTextAvail(text) {
      const regex = /(<([^>]+)>)/ig;
      return !!text.replace(regex, "").trim().length;
    },
    insertFractions(){
      if(!this.fraction.input_1 && !this.fraction.input_2 && !this.fraction.input_3) return;
      if(this.fraction.input_1 && this.fraction.input_2 && this.fraction.input_3){
        this.insertQuestionText(`<span class="ql-formula" data-value="${this.fraction.input_1}\\frac{${this.fraction.input_2}}{${this.fraction.input_3}}" contenteditable="false"><span class="katex"><span class="katex-mathml"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mn>${this.fraction.input_1}</mn><mfrac><mn>${this.fraction.input_2}</mn><mn>${this.fraction.input_3}</mn></mfrac></mrow><annotation encoding="application/x-tex">${this.fraction.input_1}\\frac{${this.fraction.input_2}}{${this.fraction.input_3}}</annotation></semantics></math></span><span class="katex-html" aria-hidden="true"><span class="base"><span class="strut" style="height: 2.3802em; vertical-align: -0.69em;"></span><span class="mord">${this.fraction.input_1}</span><span class="mord"><span class="mopen nulldelimiter"></span><span class="mfrac"><span class="vlist-t vlist-t2"><span class="vlist-r"><span class="vlist" style="height: 1.6902em;"><span class="" style="top: -5.31em;"><span class="pstrut" style="height: 6em;"></span><span class="sizing reset-size3 size3 mtight"><span class="mord mtight"><span class="mord mtight">${this.fraction.input_3}</span></span></span></span><span class="" style="top: -6.46em;"><span class="pstrut" style="height: 6em;"></span><span class="frac-line" style="border-bottom-width: 0.08em;"></span></span><span class="" style="top: -6.788em;"><span class="pstrut" style="height: 6em;"></span><span class="sizing reset-size3 size3 mtight"><span class="mord mtight"><span class="mord mtight">${this.fraction.input_2}</span></span></span></span></span><span class="vlist-s">​</span></span><span class="vlist-r"><span class="vlist" style="height: 0.69em;"><span class=""></span></span></span></span></span><span class="mclose nulldelimiter"></span></span></span></span></span></span> `)
        }
      else if(this.fraction.input_2 && this.fraction.input_3){
        this.insertQuestionText(`<span class="ql-formula" data-value="\\frac{${this.fraction.input_2}}{${this.fraction.input_3}}" contenteditable="false"><span class="katex"><span class="katex-mathml"><math xmlns="http://www.w3.org/1998/Math/MathML"><semantics><mrow><mfrac><mn>${this.fraction.input_2}</mn><mn>${this.fraction.input_3}</mn></mfrac></mrow><annotation encoding="application/x-tex">\\frac{${this.fraction.input_2}}{${this.fraction.input_3}}</annotation></semantics></math></span><span class="katex-html" aria-hidden="true"><span class="base"><span class="strut" style="height: 2.3802em; vertical-align: -0.69em;"></span><span class="mord"><span class="mopen nulldelimiter"></span><span class="mfrac"><span class="vlist-t vlist-t2"><span class="vlist-r"><span class="vlist" style="height: 1.6902em;"><span class="" style="top: -5.31em;"><span class="pstrut" style="height: 6em;"></span><span class="sizing reset-size3 size3 mtight"><span class="mord mtight"><span class="mord mtight">${this.fraction.input_3}</span></span></span></span><span class="" style="top: -6.46em;"><span class="pstrut" style="height: 6em;"></span><span class="frac-line" style="border-bottom-width: 0.08em;"></span></span><span class="" style="top: -6.788em;"><span class="pstrut" style="height: 6em;"></span><span class="sizing reset-size3 size3 mtight"><span class="mord mtight"><span class="mord mtight">${this.fraction.input_2}</span></span></span></span></span><span class="vlist-s">​</span></span><span class="vlist-r"><span class="vlist" style="height: 0.69em;"><span class=""></span></span></span></span></span><span class="mclose nulldelimiter"></span></span></span></span></span></span>`)
      }else{
        this.$swal.fire({
              type: 'error',
              title: 'Format Incorrect',
              text: "Please key in The fraction again"
          })
      }
      this.fraction.input_1 = null;
      this.fraction.input_2 = null;
      this.fraction.input_3 = null;
    },
    getTableData() {
      //get index data from api
      this.$store.dispatch('isLoading', true)
      this.$axios.get(`revision-problem-sums?primary_level_id=${this.filterData.primary_level}&main_topic_id=${this.filterData.main_topic}`).then((response)=>{
        this.tableItems = response.data.data  
        this.$store.dispatch('isLoading', false)
      }).catch((err)=>{
        console.log(err) 
        this.$store.dispatch('isLoading', false) 
      })
    },
    getQuestionNoLevel(e){
      if(this.form.subject_id !="" && this.editedIndex ===-1){
        this.$axios.get(`revision-problem-sums/get-question-no/${e}/${this.form.subject_id}`).then((response)=>{
          this.form.question_no = response.data.data  
          this.questionNoLoading = false
        }).catch((err)=>{
          this.questionNoLoading = false
          this.$swal.fire({
              type: 'error',
              title: 'Something went Wrong',
              text: err.response.data.error
          })
          console.log(err)  
        })
      }
      this.getMainTopic(e);
    },
    getMainTopic(level){
      this.questionTopicLoading=true
      this.$axios.get(`revision-problem-sums/filter-eresource-main-topics/${level}/5`).then((response)=>{
        this.questionTopicLoading=false
        this.mainTopic = response.data.data  
      }).catch((err)=>{
        this.questionTopicLoading=false
        console.log(err)  
      })
    },
    getQuestionNoTopic(e){
      this.questionNoLoading = true
      if(this.form.level_id !="" && this.editedIndex ===-1){
        this.$axios.get(`revision-problem-sums/get-question-no/${this.form.level_id}/${e}`).then((response)=>{
          this.form.question_no = response.data.data  
          this.questionNoLoading = false
        }).catch((err)=>{
          this.questionNoLoading = false
          this.$swal.fire({
              type: 'error',
              title: 'Something went Wrong',
              text: err.response.data.error
          })
          console.log(err)  
        })
      }
       
    },
    async editItem(item) {
      this.editedIndex = this.tableItems.indexOf(item)
      this.editableStep = true
      this.$store.dispatch('isLoading', true)
      await this.$axios.get('revision-problem-sums/'+item.id).then((response)=>{
        this.form = Object.assign({}, response.data.data)
        this.currentLayoutCode = this.form.layout_code;
        if(!this.form.question_text)this.form.question_text = "";
        this.getMainTopic(this.form.level_id)
        this.$store.dispatch('isLoading', false)
      }).catch((err)=>{
        console.log(err)
        this.$store.dispatch('isLoading', false)
      })
      this.isNewItem = false;
      this.dialog = true
    },
    updateForm(item){
      if(item.type === 'question_graphic'){
        this.form.question_graphic = item.data.question_graphic
      }
      if(item.type === 'video_solution'){
        this.form.video_solution = item.data.video_solution
      }
      if(item.type === 'written_solution'){
        this.form.written_solution = item.data.written_solution
      }
    },
    updateBtnLoading(item){
      this.btnLoading = item
    },
    newItem() {
      this.isNewItem = true;
      this.dialog = true
    },
    async viewItem(item) {
      await this.$axios.get('revision-problem-sums/'+item.id).then((response)=>{
        this.form = Object.assign({}, response.data.data)
        if(!this.form.question_text)this.form.question_text = "";
        this.$store.dispatch('isLoading', false)
      }).catch((err)=>{
        console.log(err)
        this.$store.dispatch('isLoading', false)
      })
      this.previewDialog = true;
    },
    swapItem(item){
      this.swapDialog = true
      this.swapForm = Object.assign({}, item)
    },
    swapQuestionNo(item){
      this.$refs.swap.validate().then((success) => {
        if (!success) {
          return
        } else {
          this.$store.dispatch('isLoading', true)
          this.$axios.patch('revision-problem-sums/'+this.swapForm.id+'/swap-question-no',this.swapForm).then((response)=>{
            this.$toast('Question No. Swap Successfully', {
              position: "bottom-right",
              type: "success",
              timeout: 3000,
              closeOnClick: true,
              pauseOnFocusLoss: true,
              pauseOnHover: true,
              draggable: true,
              draggablePercent: 0.6,
              hideCloseButton: false,
              hideProgressBar: false,
              icon: true
            });
            this.getTableData()
            this.$store.dispatch('isLoading', false)
            this.closeSwap()
          }).catch((err)=>{
            this.$toast(err.response.data.message, {
              position: "bottom-right",
              type: "error",
              timeout: 3000,
              closeOnClick: true,
              pauseOnFocusLoss: true,
              pauseOnHover: true,
              draggable: true,
              draggablePercent: 0.6,
              hideCloseButton: false,
              hideProgressBar: false,
              icon: true
            });
            this.$store.dispatch('isLoading', false)
          })
        }
      })
    },
    deleteItem(item) {
      this.$swal.fire({
        title: "Delete Data",
        text: "Are you sure?",
        showCancelButton: true,
        // confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Confirm'
      }).then(async (result) => {
        if (result && !result.dismiss) {
          this.$store.dispatch('isLoading', true)
          var path = '/e-resource/revision-word-problems/' + item.id 
          var params = {
              Bucket: 'math-mavens',
              Prefix: process.env.AWS_ENV + path ,
          };
          var vm = this;

          try {
              const data = await awsS3.listObjects(params).promise();

              // Use Promise.all to wait for all deleteObject promises to resolve
              await Promise.all(data.Contents.map((obj) => {
                return new Promise((resolve) => {
                    awsS3.deleteObject({ Bucket: 'math-mavens', Key: obj.Key }, (err, data) => {
                        if (err) {
                            console.log(err, err.stack);
                            vm.$toast('Failed Delete on space', {
                                position: "bottom-right",
                                type: "error",
                                timeout: 3000,
                                closeOnClick: true,
                                pauseOnFocusLoss: true,
                                pauseOnHover: true,
                                draggable: true,
                                draggablePercent: 0.6,
                                hideCloseButton: false,
                                hideProgressBar: false,
                                icon: true
                            });
                            console.error("Error deleting object:", obj.Key, err);
                        } else {
                            resolve();
                        }
                    });
                });
            }));

            vm.backendDeleteQuestion(item);
          } catch (error) {
              console.error("Error listing objects:", error);
          } finally {
              this.$store.dispatch('isLoading', false);
          }
        }
      })
      //delete api item.id
    },
    backendDeleteQuestion(item){
      this.$axios.delete('revision-problem-sums/'+item.id).then((response)=>{
        this.$toast('Question Deleted Successfully', {
          position: "bottom-right",
          type: "success",
          timeout: 3000,
          closeOnClick: true,
          pauseOnFocusLoss: true,
          pauseOnHover: true,
          draggable: true,
          draggablePercent: 0.6,
          hideCloseButton: false,
          hideProgressBar: false,
          icon: true
        });
        this.getTableData()
        this.$store.dispatch('isLoading', false)
      }).catch((err)=>{
        this.$swal.fire({
          type: 'error',
          title: 'Something went Wrong',
        })
        console.log(err)  
        this.$store.dispatch('isLoading', false)
      })
    },
    save() {
      this.$refs.form2.validate().then((success) => {
        if (!success || !this.checkTextAvail(this.form.question_text) || this.calculateRemainingLength()<0 || this.calculateRemainingEnters()<0) {
          this.trySubmit = true;
          this.$swal.fire({
              type: 'error',
              title: 'Question is too long',
              text: "Exceeded the maximum characters or lines"
          })
          return
        } else {
          // if (this.editedIndex > -1) {
            this.trySubmit = false;
            this.$store.dispatch('isLoading', true)
            this.$axios.patch('revision-problem-sums/'+this.form.id,this.form).then((response)=>{
              this.$toast('Question Updated Successfully', {
                position: "bottom-right",
                type: "success",
                timeout: 3000,
                closeOnClick: true,
                pauseOnFocusLoss: true,
                pauseOnHover: true,
                draggable: true,
                draggablePercent: 0.6,
                hideCloseButton: false,
                hideProgressBar: false,
                icon: true
              });
              this.getTableData()
              this.$store.dispatch('isLoading', false)
              this.close()
            }).catch((err)=>{
              this.$swal.fire({
                type: 'error',
                title: 'Something went Wrong',
                text: err.response.data.error
              })
              console.log(err)  
              this.$store.dispatch('isLoading', false)
            })
            // edit here
          // }
        }
      })
    },
    handleContinue(index) {
      this.$refs[`form${index - 1}`].validate().then((success) => {
        if (!success) {
          return
        } else {
          this.isNewItem = false;
          this.step = index;
          this.editableStep = true;
          if(this.editedIndex === -1){
            this.$store.dispatch('isLoading', true)
            this.$axios.post('revision-problem-sums',this.form).then((response)=>{
              this.$toast('Question Created Successfully', {
                position: "bottom-right",
                type: "success",
                timeout: 3000,
                closeOnClick: true,
                pauseOnFocusLoss: true,
                pauseOnHover: true,
                draggable: true,
                draggablePercent: 0.6,
                hideCloseButton: false,
                hideProgressBar: false,
                icon: true
              });
              this.getTableData()
              this.$store.dispatch('isLoading', false)
              let temp = response.data.data;
              temp.question_text = "";
              this.form = Object.assign({}, temp)
            }).catch((err)=>{
              this.$swal.fire({
                type: 'error',
                title: 'Something went Wrong',
                text: err.response.data.error
              })
              console.log(err)  
              this.$store.dispatch('isLoading', false)
            })
          }
        }
      })
    },
    close() {
      this.form = Object.assign({}, this.defaultForm)
      this.editableStep = false
      this.step = 1
      this.$refs['form1'].reset()
      this.$refs['form2'].reset()
      this.editedIndex = -1
      this.dialog = false
      this.btnLoading = false
    },
    closePreview(){
      this.form = Object.assign({}, this.defaultForm)
      this.previewDialog = false
    },
    closeSwap(){
      this.swapForm = Object.assign({}, this.defaultSwapForm)
      this.swapDialog = false
    }
  }
}
</script>
