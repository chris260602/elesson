<template>
    <v-card>
        <v-card-title>Worksheet {{currentUser}}
            <span class="layout justify-end">
                <v-text-field
                            v-model="searchWorksheet"
                            class="col-3"
                            append-icon="mdi-search"
                            label="Search"
                            single-line
                            hide-details
                ></v-text-field>
            <v-btn color="primary" class="mt-4" @click="addWorksheet()" :loading.sync="isLoading">Add Worksheet</v-btn>
            </span>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>

            <v-data-table :headers="headers"
                          :items="worksheet"
                          :search="searchWorksheet"
                          :loading.sync="isLoading"
                          loading-text="Loading... Please wait">
                <template v-slot:item.option="{ item }">
                    <v-icon small @click="deleteItem(item)">mdi-delete</v-icon>
                    <v-icon small @click="editItem(item)">mdi-pencil</v-icon>
                </template>
            </v-data-table>
            <v-dialog v-model="dialog" width="700px" persistent>

                <v-stepper v-model="e6" vertical>
                    <v-stepper-step :complete="e6 > 1" step="1" :editable="step1Editable">
                        <span v-if="editedIndex > -1">
                            Update Worksheet Form
                        </span>
                        <span v-else>
                            Create Worksheet Form
                        </span>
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
                                                @change="loadTopic()"
                                                solo
                                                dense
                                                v-validate="'required'"
                                                :error-messages="errors.collect('form.level|Level')"
                                                data-vv-name="form.level|Level"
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
                                                v-validate="'required'"
                                                :error-messages="errors.collect('form.title|Worksheet Title')"
                                                data-vv-name="form.title|Worksheet Title"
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
                                                v-validate="'required'"
                                                :error-messages="errors.collect('form.topic|Topic')"
                                                data-vv-name="form.topic|Topic"
                                        >
                                        </v-select>
                                    </v-col>
                                </v-row>
                            </v-form>
                        </v-card>
                        <v-btn color="primary" @click="continueStep" :loading="btnLoading">Continue</v-btn>
                        <v-btn color="error" @click="close()">Cancel</v-btn>
                    </v-stepper-content>

                    <v-stepper-step :complete="e6 > 2" step="2" :editable="editable">Upload Worksheet File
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
                                        <input
                                                id="pdf"
                                                type="file"
                                                ref="pdfFile"
                                                accept="application/pdf"
                                                style="display:none"
                                                @change="pickedPdfFile"
                                        >
                                        <v-text-field
                                            v-model="form.pdf.name"
                                            label="E-mail"
                                            v-validate="'required'"
                                            class="d-none"
                                            :error-messages="errors.collect('form.pdf|PDF')"
                                            data-vv-name="form.pdf|PDF"
                                            accept="application/pdf"
                                            data-vv-scope="pdf"
                                            required
                                        ></v-text-field>
                                        <v-card outlined class="mt-6" width="370px">
                                            <v-list class="transparent">
                                                <v-list-item-content>
                                                    <template v-if="form.pdf.name">
                                                        <v-list-item>
                                                            <v-list-item-avatar>
                                                                <v-icon>mdi-file-pdf</v-icon>
                                                            </v-list-item-avatar>
                                                            <v-row class="layout justify-start ml-4">
                                                                <v-chip
                                                                        :ripple="true">
                                                                    {{(form.pdf.name) ? form.pdf.name : ``|truncate}}
                                                                </v-chip>
                                                                <v-progress-circular
                                                                        v-if="form.pdf.percentage && form.pdf.percentage != 100 && form.percentage != 'completed' && form.pdf.percentage != 0"
                                                                        :indeterminate="false"
                                                                        :rotate="265"
                                                                        :size="30"
                                                                        :value="form.pdf.percentage"
                                                                        :width="4"
                                                                        class="mx-2"
                                                                        color="success"
                                                                ><span class="caption">{{ form.pdf.percentage }}</span></v-progress-circular>
                                                            </v-row>
                                                        </v-list-item>
                                                    </template>

                                                </v-list-item-content>
                                            </v-list>
                                        </v-card>
                                    </v-col>
                                </v-row>
                                <v-row class="layout justify-end mr-5" v-if="!this.form.pdf.name">
                                    <v-btn @click="pickPdfFile" color="success">Add File</v-btn>
                                </v-row>
                                <v-row class="layout justify-end mr-5" v-else>
                                    <v-btn @click="pickPdfFile" color="success">Change File</v-btn>
                                </v-row>
                                <v-row>
                                    <v-col class="col-4">
                                        <span class="layout justify-start mt-5 ml-3">
                                            Video :
                                        </span>
                                    </v-col>
                                    <v-col>
                                        <input type="file"
                                               ref="videoFile"
                                               style="display:none"
                                               @change="pickedVideoFile"
                                               v-validate="'ext:mp4,mov,m4v,avi,mpg,mkv'"
                                               :error-messages="errors.collect('form.videos|Video')"
                                               data-vv-name="form.videos|Video"
                                               accept="video/*"
                                               data-vv-scope="video"
                                        >
                                        <v-card outlined width="370px" class="mt-6">
                                            <v-list class="transparent">
                                                <v-list-item-content>
                                                    <v-list-item
                                                            v-for="(item,index) in form.videos"
                                                            :key="index"
                                                            avatar
                                                    >
                                                        <v-list-item-avatar>
                                                            <v-icon>mdi-video
                                                            </v-icon>
                                                        </v-list-item-avatar>
                                                        <v-row class="layout justify-start ml-4">
                                                            <v-chip close @click:close='deleteVideoFile(item,index)'
                                                                    :ripple="true">
                                                                {{item.name|truncate }}
                                                            </v-chip>
                                                            <v-progress-circular
                                                                    v-if="item.percentage && item.percentage != 100 && item.percentage != 'completed' && item.percentage != 0"
                                                                    :indeterminate="false"
                                                                    :rotate="265"
                                                                    :size="30"
                                                                    :value="item.percentage"
                                                                    :width="4"
                                                                    class="mx-2"
                                                                    color="success"
                                                            ><span class="caption">{{ item.percentage }}</span></v-progress-circular>
                                                        </v-row>

                                                    </v-list-item>
                                                </v-list-item-content>
                                            </v-list>
                                        </v-card>
                                    </v-col>
                                </v-row>
                                <v-row class="layout justify-end mr-5">
                                    <v-btn @click="pickVideoFile" color="success">Add File</v-btn>
                                </v-row>
                                <v-row>
                                    <v-col class="col-4">
                                        <span
                                                class="layout justify-start mt-5 ml-3">
                                            Graphics :
                                        </span>
                                    </v-col>
                                    <v-col>
                                        <input type="file"
                                               ref="imageFile"
                                               style="display:none"
                                               @change="pickedImageFile"
                                               v-validate="'required|ext:pdf,jpg,png,pps'"
                                               :error-messages="errors.collect('form.graphics|Image')"
                                               data-vv-name="form.graphics|Image"
                                               accept="image/*,.pdf,.pps"
                                               data-vv-scope="graphics"
                                        >
                                        <v-card outlined width="370px" class="mt-6">
                                            <v-list class="transparent">
                                                <v-list-item-content>
                                                    <v-list-item
                                                            v-for="(item,index) in form.graphics"
                                                            :key="index"
                                                            avatar
                                                    >
                                                        <v-list-item-avatar>
                                                            <v-icon>mdi-file-image
                                                            </v-icon>
                                                        </v-list-item-avatar>
                                                        <v-row class="layout justify-start ml-4">
                                                            <v-chip close @click:close='deleteImageFile(item,index)'
                                                                    :ripple="true">
                                                                {{item.name|truncate }}
                                                            </v-chip>
                                                            <v-progress-circular
                                                                    v-if="item.percentage && item.percentage != 100 && item.percentage != 'completed' && item.percentage != 0"
                                                                    :indeterminate="false"
                                                                    :rotate="265"
                                                                    :size="30"
                                                                    :value="item.percentage"
                                                                    :width="4"
                                                                    class="mx-2"
                                                                    color="success"
                                                            ><span class="caption">{{ item.percentage }}</span></v-progress-circular>
                                                        </v-row>

                                                    </v-list-item>
                                                </v-list-item-content>
                                            </v-list>
                                        </v-card>
                                    </v-col>
                                </v-row>
                                <v-row class="layout justify-end mr-5">
                                    <v-btn @click="pickImageFile" color="success">Add File</v-btn>
                                </v-row>
                                <v-row>
                                    <v-col class="col-4">
                                        <span class="layout justify-start mt-5 ml-3">
                                            Teacher's Copy :
                                        </span>
                                    </v-col>
                                    <v-col>
                                        <input type="file"
                                               ref="latestFile"
                                               style="display:none"
                                               @change="pickedLatestFile"
                                               v-validate="'required|ext:docx,doc,ppt,xls,xlst,pptx'"
                                               :error-messages="errors.collect('form.latest_worksheets|Latest Worksheets')"
                                               data-vv-name="form.latest_worksheets|Latest Worksheets"
                                               data-vv-scope="latest"
                                               accept=".docx,.doc,.ppt,.xls,.xlst,.pptx"
                                        >
                                        <v-card outlined width="370px" class="mt-6">
                                            <v-list class="transparent">
                                                <v-list-item-content>
                                                    <v-list-item
                                                            v-for="(item,index) in form.latest_worksheets"
                                                            :key="index"
                                                            avatar
                                                    >
                                                        <v-list-item-avatar>
                                                            <v-icon>mdi-file-pdf
                                                            </v-icon>
                                                        </v-list-item-avatar>
                                                        <v-row class="layout justify-start ml-4">
                                                            <v-chip close @click:close='deleteLatestFile(item,index)'
                                                                    :ripple="true">
                                                                {{item.name|truncate }}
                                                            </v-chip>
                                                            <v-progress-circular
                                                                    v-if="item.percentage && item.percentage != 100 && item.percentage != 'completed' && item.percentage != 0"
                                                                    :indeterminate="false"
                                                                    :rotate="265"
                                                                    :size="30"
                                                                    :value="item.percentage"
                                                                    :width="4"
                                                                    class="mx-2"
                                                                    color="success"
                                                            ><span class="caption">{{ item.percentage }}</span></v-progress-circular>
                                                        </v-row>
                                                    </v-list-item>
                                                </v-list-item-content>
                                            </v-list>
                                        </v-card>
                                    </v-col>
                                </v-row>
                                <v-row class="layout justify-end mr-5 mb-2">
                                    <v-btn @click="pickLatestFile" color="success">Add File</v-btn>
                                </v-row>
                            </v-form>
                        </v-card>
                        <v-btn color="success" class="text-right" @click="validateFile()"> Save</v-btn>
                        <v-btn color="error" class="text-right" @click="e6=1;editable=false"> Back</v-btn>
                    </v-stepper-content>
                </v-stepper>

            </v-dialog>
            <v-snackbar v-model="snack2" :timeout="3000" :color="snackColor2">
                {{ snackText2 }}
                <v-btn text @click="snack = false">Close</v-btn>
            </v-snackbar>
        </v-card-text>
    </v-card>
</template>
<script>
    import {Validator} from "vee-validate";
    import {collect} from "collect.js";
    import awsS3 from '~/plugins/s3.js'
    import moment from 'moment'

    const objectAssignDeep = require(`object-assign-deep`);

    export default {
        layout: 'dashboard',
        middleware : ['isStudent','isAdmin'],
        $_veeValidate: {
            validator: "new"
        },
        filters: {
            truncate: function (value) {
                if (value && value.length > 27) {
                    let cut = value.substring(0, 27) + "...";
                    return cut;
                }else{
                    return value;
                }
            }
        },
        data() {
            return {
                percentageINI: 0,
                snack2: false,
                step1Editable: true,
                uploadPercentage: 0,
                snackColor2: "",
                snackText2: "",
                editable: false,
                editedIndex: -1,
                searchWorksheet: "",
                dialog: false,
                btnLoading: false,
                e6: 1,
                dictionary: {
                    en: {
                        messages: {
                            required: (fieldName, params, data) => {
                                var field = fieldName;
                                var res = field.split("|");
                                return res[1] + " field is required.";
                            },
                            ext: (fieldName, params, data) => {
                                var field = fieldName;
                                var res = field.split("|");
                                return res[1] + " field must be a valid file.";
                            },
                            image: (fieldName, params, data) => {
                                var field = fieldName;
                                var res = field.split("|");
                                return res[1] + " field must be a valid file.";
                            }

                        }
                    }
                },
                topic: [],
                form: {
                    id: 0,
                    title: "",
                    level: "",
                    topic: "",
                    created_by:"",
                    pdf: [],
                    videos: [],
                    graphics: [],
                    latest_worksheets: [],
                },
                defaultForm: {
                    id: 0,
                    level: "",
                    title: "",
                    topic: "",
                    created_by:"",
                    pdf: [],
                    videos: [],
                    graphics: [],
                    latest_worksheets: [],
                },
                headers: [
                    {
                        text: "Worksheet Title",
                        align: "left",
                        sortable: false,
                        value: "title"
                    },
                    {text: "Level", value: "levelName"},
                    {text: "Topic", value: "topicName"},
                    {text: "Created By", value: "created_by"},
                    {text: "Option", value: "option", sortable: false}
                ],
                oldPDF : '',
            };
        },
        methods: {
            close() {
                this.dialog = false;
                this.reset();
            },
            reset() {
                Object.assign(this.form, this.defaultForm);
                this.$validator.reset();
                this.e6 = 1;
                this.editable = false;
            },
            validateFile() {
                this.$validator.validateAll("formLevel").then(() => {
                    if (this.$validator.errors.items.length > 0) {
                        this.$validator.validateAll("formLevel");
                        console.log("Error some field empty.");
                        this.snack2 = true;
                        this.snackColor2 = "error";
                        this.snackText2 = "Please check the required field that need to be fill.";
                        } else {
                            this.$validator.validateAll("pdf").then(() => {
                            if (this.$validator.errors.items.length > 0) {
                                this.$validator.validateAll("pdf");
                                console.log("Error some field empty.");
                                this.snack2 = true;
                                this.snackColor2 = "error";
                                this.snackText2 = this.$validator.errors.items[0].msg;
                                this.$validator.reset();
                            } else {
                                if (this.editedIndex > -1) {
                                    this.$axios
                                    .patch("e-lesson/worksheet/" + this.$data.form.id, this.$data.form)
                                    .then(response => {
                                        this.$data.form = response.data.data;
                                        this.btnLoading = false;
                                        this.$toast('Worksheet are updated', {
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
                                    })
                                    .catch(err => {
                                        console.log("error");
                                        console.log(err);
                                    })
                                    .finally(() => {
                                        this.$store.dispatch("worksheet/getWorksheet");
                                        this.close();
                                    });
                                }
                            }
                })
                    }
                })

            },
            continueStep() {
                this.$validator.validateAll("formLevel").then(() => {
                    if (this.$validator.errors.items.length > 0) {
                        this.$validator.validateAll("formLevel");
                        console.log("Error some field empty.");
                        this.snack2 = true;
                        this.snackColor2 = "error";
                        this.snackText2 = "Please check the required field that need to be fill.";
                    } else {
                        this.e6 = 2;
                        this.editable = true;
                        this.step1Editable = true;
                        this.$validator.reset();
                        //send to backend
                        this.btnLoading = true
                        if (this.editedIndex > -1) {
                            this.$axios
                              .patch("e-lesson/worksheet/" + this.$data.form.id, this.$data.form)
                              .then(response => {
                                  this.$data.form = response.data.data;
                                  this.btnLoading = false;
                              })
                              .catch(err => {
                                  console.log("error");
                                  console.log(err);
                              })
                              .finally(() => {
                                  this.$store.dispatch("worksheet/getWorksheet");

                              });
                        } else {
                            this.$axios
                              .post("e-lesson/worksheet", this.$data.form)
                              .then(response => {
                                  this.$store.dispatch("worksheet/getWorksheet");
                                  this.$data.form = response.data.data;
                                  this.btnLoading = false;
                                  this.editedIndex = this.$data.form.id
                                  this.$toast('New worksheet are created.', {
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
                              })
                              .catch(err => {
                                  console.log("error");
                                  console.log(err);
                              })
                              .finally(() => {

                              });
                        }

                    }
                })
            },
            loadTopic(){

                var level_id = (this.form.level) ? this.form.level : 0;
                this.$axios.get('topic?level='+level_id)
                  .then((response)=>{
                      this.topic = response.data.data;
                      this.form.topic = (collect(this.topic).where('id',this.form.topic).first())?this.form.topic:null;
                  }).finally(()=>{

                })
            },
            addWorksheet() {
                // this.$validator.reset();
                this.reset();
                this.editable = false;
                this.step1Editable = true;
                this.dialog = true;
                this.editedIndex = -1;
            },
            pickPdfFile() {
                this.$refs.pdfFile.click();
            },
            pickVideoFile() {
                this.$refs.videoFile.click();
            },
            pickImageFile() {
                this.$refs.imageFile.click();
            },
            pickLatestFile() {
                this.$refs.latestFile.click();
            },
            getDetails(fileName, type = null) {
                var data = {}
                data.name = fileName
                data.percentage = 0
                data.timestamp = moment().unix()

                if (type) {
                    data.type = type
                }

                return data;

            },
            pickedPdfFile(e) {
                const oldPDF = (this.form.pdf.name) ? this.form.pdf.name : '';
                const file = e.target.files[0];
                if(file){
                    var ext = file.name.split('.').pop();
                    console.log(ext);
                    if (ext != 'pdf') {
                            this.snack2 = true;
                            this.snackColor2 = "error";
                            this.snackText2 = 'The file type is not match.';
                    }
                    else{
                        this.form.pdf = this.getDetails(file.name);
                        this.uploadS3(file, file.name, '/worksheets/' + this.form.id + '/pdf/','pdf');
                        this.s3Delete('pdf','/worksheets/' + this.form.id + '/pdf/',oldPDF);
                    }
                }
            },
            pickedVideoFile(e) {
                this.$validator.validateAll("video").then(() => {
                      if (this.$validator.errors.items.length > 0) {
                          this.$validator.validateAll("video");
                          console.log("Error some field empty.");
                          this.snack2 = true;
                          this.snackColor2 = "error";
                          this.snackText2 = this.$validator.errors.items[0].msg;
                          this.$validator.reset()
                      } else {
                          const file = e.target.files[0];

                          var data = this.getDetails(file.name, 'videos');
                          if (!this.form.videos) {
                              this.form.videos = [];
                          }
                          this.form.videos.push(data);
                          const index = this.form.videos.indexOf(data);
                          this.uploadS3(file, file.name, '/worksheets/' + this.form.id + '/videos/','videos',index);
                      }
                  }
                );

            },
            pickedImageFile(e) {
                this.$validator.validateAll("graphics").then(() => {
                    if (this.$validator.errors.items.length > 0) {
                        this.$validator.validateAll("graphics");
                        console.log("Error some field empty.");
                        this.snack2 = true;
                        this.snackColor2 = "error";
                        this.snackText2 = this.$validator.errors.items[0].msg;
                        this.$validator.reset()
                    } else {
                        const file = e.target.files[0];

                        var data = this.getDetails(file.name, 'graphics');

                        if (!this.form.graphics) {
                            this.form.graphics = [];
                        }
                        this.form.graphics.push(data);
                        const index = this.form.graphics.indexOf(data);

                        this.uploadS3(file, file.name, '/worksheets/' + this.form.id + '/graphics/','graphics',index);
                    }
                })
            },
            pickedLatestFile(e) {
                this.$validator.validateAll("latest").then(() => {
                    if (this.$validator.errors.items.length > 0) {
                        this.$validator.validateAll("latest");
                        console.log("Error some field empty.");
                        this.snack2 = true;
                        this.snackColor2 = "error";
                        this.snackText2 = this.$validator.errors.items[0].msg;
                        this.$validator.reset()
                    } else {
                        const file = e.target.files[0];

                        var data = this.getDetails(file.name, 'latest_worksheets');

                        if (!this.form.latest_worksheets) {
                            this.form.latest_worksheets = [];
                        }
                        this.form.latest_worksheets.push(data);
                        const index = this.form.latest_worksheets.indexOf(data);
                        this.uploadS3(file, file.name, '/worksheets/' + this.form.id + '/latest_worksheets/','latest_worksheets',index);
                    }
                })

            },
            deletePdfFile(item) {
                this.s3Delete('pdf','/worksheets/' + item.id + '/pdf/',item.pdf.name);
            },
            deleteVideoFile(item,index) {
                this.s3Delete('videos','/worksheets/' + this.form.id + '/videos/',item.name,index);
            },
            deleteImageFile(item,index) {
                this.s3Delete('graphics','/worksheets/' + this.form.id + '/graphics/',item.name,index);
            },
            deleteLatestFile(item,index) {
                this.s3Delete('latest_worksheets','/worksheets/' + this.form.id + '/latest_worksheets/',item.name,index);
            },
            getTopicName(item) {
                var topic = collect(this.topic).where('id', item.topic).first();
                if (topic) return topic.name;

                return '';
            },
            getLevelName(item) {
                var level = collect(this.level).where('id', item.level).first();

                if (level) return level.code;

                return '';

            },
            editItem(item) {
                this.step1Editable = true;
                this.editedIndex = this.worksheet.indexOf(item);
                this.dialog = true;
                this.form = objectAssignDeep({}, item);
                this.$validator.reset();
                this.loadTopic();
                this.editable = true;

            },
            deleteItem(item) {
                this.$swal({
                    title: 'Are you sure?',
                    text: "Once deleted, you will not be able to recover!",
                    type: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Yes, delete it!',
                    cancelButtonText: 'No, cancel!',
                    reverseButtons: true,
                }).then((result) => {
                    if (result.value) {
                        this.$axios
                          .delete("e-lesson/worksheet/" + item.id)
                          .then(() => {
                              this.reset();
                              this.$store.dispatch("worksheet/getWorksheet");
                              console.log(item.id);
                          })
                          .catch(() => {
                              console.log("error");
                              console.log(err);
                          })
                          .finally(() => {
                              this.$toast('Worksheet are deleted', {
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
                          });
                    }
                });
            },
            s3Delete(type, path,fileName, index = null){

                var params = {
                    Bucket: "math-mavens",
                    Key:  process.env.AWS_ENV + path + fileName,
                };

                var vm = this;
                awsS3.deleteObject(params, function(err, data) {
                    if (err) console.log(err, err.stack);
                   else  {
                       if(type != 'pdf')
                       vm.deletedStatus(type,index);
                    }
                });
            },
            deletedStatus(type,index){
                switch (type) {
                    case 'pdf':
                        this.$axios
                          .patch("e-lesson/worksheet/" + this.$data.form.id, {pdf: []})
                          .then(response => {
                              this.form.pdf = '';
                              this.btnLoading = false;
                              this.$toast('Content are deleted', {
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
                          })
                          .catch(err => {
                              console.log("error");
                              console.log(err);
                          })
                          .finally(() => {
                              this.$store.dispatch("worksheet/getWorksheet");
                          });
                        break;
                    case 'videos':
                        this.form.videos.splice(index, 1);

                        this.$axios
                          .patch("e-lesson/worksheet/" + this.$data.form.id, {videos: this.form.videos})
                          .then(response => {
                              this.$store.dispatch("worksheet/getWorksheet");
                              this.btnLoading = false;
                              this.$toast('Content are deleted', {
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
                          })
                          .catch(err => {
                              console.log("error");
                              console.log(err);
                          })
                          .finally(() => {
                          });
                        break;
                    case 'graphics':
                        this.form.graphics.splice(index, 1);
                        this.$axios
                          .patch("e-lesson/worksheet/" + this.$data.form.id, {graphics: this.form.graphics})
                          .then(response => {
                              this.btnLoading = false;
                              this.$toast('Content are deleted', {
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
                          })
                          .catch(err => {
                              console.log("error");
                              console.log(err);
                          })
                          .finally(() => {
                              this.$store.dispatch("worksheet/getWorksheet");
                          });
                        break;
                    case 'latest_worksheets':
                        this.form.latest_worksheets.splice(index, 1);

                        this.$axios
                          .patch("e-lesson/worksheet/" + this.$data.form.id, {latest_worksheets: this.form.latest_worksheets})
                          .then(response => {
                              this.btnLoading = false;
                              this.$toast('Content are deleted', {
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
                          })
                          .catch(err => {
                              console.log("error");
                              console.log(err);
                          })
                          .finally(() => {
                              this.$store.dispatch("worksheet/getWorksheet");
                          });
                        break
                }
            },
            uploadS3(file, fileName, path,type, index=null) {
                var config = {
                    Bucket: "math-mavens",
                    Key: process.env.AWS_ENV + path + fileName,
                    Body: file,
                    ACL: "public-read"
                };


                var extention = fileName.split(".").pop().toLowerCase();
                console.log(extention)
                switch (extention) {
                    case "pdf":
                        config.ContentType = 'application/pdf';
                        break;
                    case "jpeg":
                        config.ContentType = 'image/jpeg';
                        break;
                    case "jpg":
                        config.ContentType = 'image/jpg';
                        break;
                    case "gif":
                        config.ContentType = 'image/gif';
                        break;
                    case "bmp":
                        config.ContentType = 'image/bmp';
                        break;
                    case "svg":
                        config.ContentType = 'image/svg+xml';
                        break;
                    case "tiff":
                        config.ContentType = 'image/tiff';
                        break;
                    case "webp":
                        config.ContentType = 'image/webp';
                        break;
                    case "png":
                        config.ContentType = 'image/png';
                        break;
                    case "x-icon":
                        config.ContentType = 'image/x-icon';
                        break;
                }


                var status =this;
                var progressing =0;
                awsS3.putObject(config).on('httpUploadProgress', function (progress) {
                    console.log(type);
                    progressing = Math.round((progress.loaded / progress.total) * 100);
                    status.uploadpercentage(progressing,type,index);
                }).send(function (err, data) {
                    console.log(err);
                });
            },
            uploadpercentage(progressing,type,index){
                switch (type) {
                    case 'pdf':
                        this.form.pdf.percentage =progressing;
                        if(progressing == 100) {
                            this.$axios
                              .patch("e-lesson/worksheet/" + this.form.id, {pdf: this.form.pdf})
                              .then(response => {
                                  this.btnLoading = false;
                                  this.$toast('Uploaded Successfully', {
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
                                  // console.log(e);
                                  // this.uploadPercentage = parseInt( Math.round( ( progressEvent.loaded / progressEvent.total ) * 100 ));
                              })
                              .catch(err => {
                                  console.log("error");
                                  console.log(err);
                              })
                              .finally(() => {
                                  this.$store.dispatch("worksheet/getWorksheet");
                              });
                        }
                        break;
                    case 'videos':
                        this.form.videos[index].percentage =progressing;
                        if(this.form.videos[index].percentage == 100){
                            this.form.videos[index].percentage = 'completed';
                            var videos = collect(this.form.videos).where('percentage','completed').all();
                            this.$axios
                              .patch("e-lesson/worksheet/" + this.$data.form.id, {videos: videos})
                              .then(response => {
                                  this.btnLoading = false;
                                  this.$toast('Uploaded Successfully', {
                                      position: "bottom-right",
                                      type:"success",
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
                              })
                              .catch(err => {
                                  console.log("error");
                                  console.log(err);
                              })
                              .finally(() => {
                                  this.$store.dispatch("worksheet/getWorksheet");
                                  this.$store.dispatch("template/getTemplate");
                                  var toast = this;
                                  setInterval(function(){ toast.$toast.clear(); }, 3000);
                              });

                        }
                        break;
                    case 'graphics':
                        this.form.graphics[index].percentage =progressing;
                        if(this.form.graphics[index].percentage == 100) {
                            this.$axios
                              .patch("e-lesson/worksheet/" + this.form.id, {graphics: this.form.graphics})
                              .then(response => {
                                  this.btnLoading = false;
                                  this.$toast('Uploaded Successfully', {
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
                              })
                              .catch(err => {
                                  console.log("error");
                                  console.log(err);
                              })
                              .finally(() => {
                                  this.$store.dispatch("worksheet/getWorksheet");
                                  this.$store.dispatch("template/getTemplate");

                              });
                        }
                        break;
                    case 'latest_worksheets':
                        this.form.latest_worksheets[index].percentage = progressing;
                        if(this.form.latest_worksheets[index].percentage  == 100){
                            this.$axios
                              .patch("e-lesson/worksheet/" + this.$data.form.id, {latest_worksheets: this.form.latest_worksheets})
                              .then(response => {
                                  this.btnLoading = false;
                                  this.$toast('Uploaded Successfully', {
                                      position: "bottom-right",
                                      type:"success",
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
                              })
                              .catch(err => {
                                  console.log("error");
                                  console.log(err);
                              })
                              .finally(() => {
                                  this.$store.dispatch("worksheet/getWorksheet");
                                  this.$store.dispatch("template/getTemplate");

                              });
                        }
                        break
                }
            }
        },
        created() {
            this.$store.dispatch('isLoading', true);
            this.$store.dispatch("level/getLevel");
            this.$store.dispatch("worksheet/getWorksheet");
        },
        // created(){
        //     this.$axios.get('topic')
        //       .then((response)=>{
        //           this.topic =  response.data.data;
        //           this.$axios.get('level')
        //             .then((response)=>{
        //                 this.level = response.data.data;
        //             }).finally(()=>{
        //               this.$store.dispatch("worksheet/getWorksheet");
        //           })
        //       })

        // },
        mounted() {
            Validator.localize(this.dictionary);
            this.$store.dispatch("worksheet/getWorksheet");
        },
        head() {
            return {
                title: 'Worksheets',
            }
        },
        computed: {
            worksheet() {
                return this.$store.getters["worksheet/worksheet"];
            },
            level() {
                return this.$store.getters["level/level"];
            },
            isLoading: {
                get: function () {
                    return this.$store.getters['isLoading'];
                },
                set: function () {

                }
            },
        }
    };
</script>
