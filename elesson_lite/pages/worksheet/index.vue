<template>
    <v-card style="margin-bottom: 80px ; margin-top: 20px; padding-top:20px">
        <v-alert
                v-if="paginateLoad"
                dense
                border="left"
                outlined
                type="info"
                style="position: absolute;
                      width: 100%;
                      max-width: 520px;
                      font-size: 12px;
                      top: -35px;
                      left: 50%;
                      background-color: #fff;
                      transform: translate(-50%, -50%);"
        >
            We are loading the data for you, mean while please don't refresh or leave the page
        </v-alert>
        <v-card-title>
            <v-btn
                    text
                    icon
                    :small="$vuetify.breakpoint.smAndDown"
                    color="primary"
                    :loading="isLoading||paginateLoad"
                    @click="initialize(true)"
            >
                <v-icon>mdi-cached</v-icon>
            </v-btn>
            Worksheet
            <v-spacer/>
                <v-text-field
                        v-model="searchWorksheet"
                        class="col-3 mb-2"
                        append-icon="mdi-search"
                        label="Search"
                        single-line
                        hide-details
                ></v-text-field>
            <v-btn color="primary" class="mt-2" @click="addWorksheet()" :loading.sync="isLoading" small>Add Worksheet</v-btn>
            <template v-if="selected_worksheet.length == 0">
              <v-btn class="ml-sm-1 mt-2" color="primary" @click="openArchiveWorksheet()" small :loading.sync="isLoading">Archive Worksheet</v-btn>
            </template>
            <template v-else>
              <v-btn class="ml-sm-1 mt-2" color="primary" @click="archiveSelectedWorksheet()" small :loading.sync="isLoading">Archive Selected</v-btn>
            </template>
            <v-dialog v-model="archive_dialog" width="300" persistent>
              <v-card>
                <v-card-title>Archive worksheet by year</v-card-title>
                <v-card-text>
                <ValidationObserver ref="year">
                  <ValidationProvider rules="required" v-slot="{ errors }" name="year|Year">
                    <v-select
                    v-model="selected_year"
                    :items="year"
                    label="Year"
                    :error-messages="errors"
                    >
                    </v-select>
                  </ValidationProvider>
                </ValidationObserver>
                </v-card-text>
                <v-card-actions class="d-flex justify-end">
                  <v-btn color="primary" @click="archiveWorksheet()">Archive</v-btn>
                  <v-btn color="gray lighten-1" @click="closeArchiveDialog()">close</v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
        </v-card-title>
        <div class="px-4 d-flex mb-2">
          <v-select v-model="filterData.primary_level" :items="levels" item-text="name" item-value="id" class="mr-2" label="Primary Level" @change="getMainTopic" outlined dense hide-details></v-select>
          <v-select v-model="filterData.topic" :items="mainTopic" item-text="name" item-value="id" label="Topic" outlined dense hide-details> </v-select>
        </div>
        <div class="d-flex justify-center my-4">
          <v-btn color="primary" @click="resetFilter">reset</v-btn>
        </div>
        <v-divider></v-divider>
        <v-card-text>
            <v-data-table :headers="headers"
                          :item-selected="changeSelect()"
                          :items="worksheet"
                          :search="searchWorksheet"
                          :items-per-page="15"
                          :footer-props="footers"
                          :loading="isLoading||paginateLoad"
                          show-select
                          v-model="selected_worksheet"
                          loading-text="Loading... Please wait">
                <template v-slot:item.option="{ item }">
                    <v-icon small @click="deleteItem(item)">mdi-delete</v-icon>
                    <v-icon small @click="editItem(item)">mdi-pencil</v-icon>
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on,attrs}">
                        <v-icon small @click="cloneItem(item)"  v-bind="attrs" v-on="on">mdi-content-copy</v-icon>
                      </template>
                      <span>Clone Worksheet</span>
                    </v-tooltip>
                    <v-tooltip bottom>
                      <template v-slot:activator="{ on,attrs}">
                      <v-icon small @click="worksheetQr(item)" v-bind="attrs" v-on="on">mdi-qrcode</v-icon>
                      </template>
                      <span>Get Qr Code</span>
                    </v-tooltip>
                </template>
                <template v-slot:no-data>
                    <div class="pt-4">
                        <p>No data is available</p>
                    </div>
                </template>
                <template v-slot:no-results>
                    <div class="pt-5">
                        <p v-if="!paginateLoad">No matching records found</p>
                        <p v-else>We are still loading some data, please wait...</p>
                    </div>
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
                                                :items="allowedLevel"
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
                                                v-validate="'required'"
                                                :error-messages="errors.collect('form.year|Worksheet year')"
                                                data-vv-name="form.year|Worksheet year"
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
                                                                <v-icon >mdi-file-pdf</v-icon>
                                                            </v-list-item-avatar>
                                                            <v-row class="flex-column justify-start ml-4">
                                                                <div class="d-flex">
                                                                    <v-chip @click="viewPdf(form)"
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
                                                                    ><span class="caption">{{ form.pdf.percentage }}</span>
                                                                    </v-progress-circular>
                                                                </div>
                                                                <div class="ml-3">
                                                                  <span class="file-timestamp" v-if="form.pdf.percentage == 100">Uploaded at : {{form.pdf.uploaded_at}}</span>
                                                                </div>
                                                            </v-row>
                                                              <v-tooltip bottom>
                                                                <template v-slot:activator="{ on,attrs}">
                                                                  <v-btn icon @click="downloadFile(form.pdf,'pdf')"  v-bind="attrs" v-on="on" :loading="stillLoad">
                                                                    <v-icon>mdi-download</v-icon>
                                                                  </v-btn>
                                                                </template>
                                                                <span>Download</span>
                                                              </v-tooltip>
                                                        </v-list-item>
                                                    </template>
                                                  <v-textarea v-if="form.pdf.name" v-model="form.pdf.descriptions" label="Descriptions" outlined rows="1" class="mx-3" hide-details dense>
                                                  </v-textarea>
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
                                               v-validate="'ext:mp4,mov'"
                                               :error-messages="errors.collect('form.videos|Video')"
                                               data-vv-name="form.videos|Video"
                                               accept="video/*"
                                               data-vv-scope="video"
                                        >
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
                                                            <v-chip @click="previewFile(form,item)" close @click:close='deleteVideoFile(item,index)'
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
                                                            ><span class="caption">{{ item.percentage }}</span>
                                                            </v-progress-circular>
                                                          </div>
                                                            <div class="ml-3">
                                                              <span class="file-timestamp" v-if="item.percentage == 'completed'">Uploaded at : {{item.timestamp | convert_date}}</span>
                                                            </div>
                                                        </v-row>
                                                        <v-tooltip bottom>
                                                                <template v-slot:activator="{ on,attrs}">
                                                                  <v-btn icon @click="downloadFile(item,'videos')"  v-bind="attrs" v-on="on" :loading="stillLoad">
                                                                    <v-icon>mdi-download</v-icon>
                                                                  </v-btn>
                                                                </template>
                                                                <span>Download</span>
                                                        </v-tooltip>


                                                    </v-list-item>

                                                    <v-textarea v-model="form.videos[index].descriptions" label="Descriptions" outlined rows="1" class="mx-3 mt-2" hide-details :key="'v'+index" dense>
                                                    </v-textarea>

                                                  </template>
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
                                                            <v-chip @click="previewFile(form,item)" close @click:close='deleteImageFile(item,index)'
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
                                                            ><span class="caption">{{ item.percentage }}</span>
                                                            </v-progress-circular>
                                                          </div>
                                                          <div class="ml-3">
                                                            <span class="file-timestamp" v-if="item.percentage == 100">Uploaded at : {{item.timestamp | convert_date}}</span>
                                                          </div>
                                                        </v-row>
                                                        <v-tooltip bottom>
                                                          <template v-slot:activator="{ on,attrs}">
                                                            <v-btn icon @click="downloadFile(item,'graphics')"  v-bind="attrs" v-on="on" :loading="stillLoad">
                                                              <v-icon>mdi-download</v-icon>
                                                            </v-btn>
                                                          </template>
                                                          <span>Download</span>
                                                        </v-tooltip>
                                                    </v-list-item>
                                                    <v-textarea v-model="form.graphics[index].descriptions" label="Descriptions" outlined rows="1" class="mx-3 mt-2" hide-details :key="'g'+index" dense>
                                                    </v-textarea>
                                                  </template>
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
                                                              <v-chip  @click="previewFile(form,item)" close @click:close='deleteLatestFile(item,index)'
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
                                                              ><span class="caption">{{ item.percentage }}</span>
                                                              </v-progress-circular>
                                                            </div>
                                                            <div class="ml-3">
                                                              <span class="file-timestamp" v-if="item.percentage == 100">Uploaded at : {{item.timestamp | convert_date}}</span>
                                                            </div>
                                                        </v-row>
                                                        <v-tooltip bottom>
                                                          <template v-slot:activator="{ on,attrs}">
                                                            <v-btn icon @click="downloadFile(item,'latest_worksheets')"  v-bind="attrs" v-on="on" :loading="stillLoad">
                                                              <v-icon>mdi-download</v-icon>
                                                            </v-btn>
                                                          </template>
                                                          <span>Download</span>
                                                        </v-tooltip>
                                                    </v-list-item>
                                                    <v-textarea v-model="form.latest_worksheets[index].descriptions" label="Descriptions" outlined rows="1" class="mx-3 mt-2" hide-details :key="'t'+index" dense>
                                                    </v-textarea>
                                                  </template>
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
                        <div class="d-flex justify-space-between">
                          <div>
                            <v-btn color="success" class="text-right" @click="validateFile()"> Save</v-btn>
                            <v-btn color="error" class="text-right" @click="e6=1;editable=false"> Back</v-btn>
                          </div>
                          <div v-if="new_worksheet">
                            <!-- <v-btn color="primary" @click="downloadAllMedia(form.id)" :loading="btnLoading">download all media</v-btn> -->
                          </div>
                        </div>
                    </v-stepper-content>
                </v-stepper>
            </v-dialog>
            <v-snackbar v-model="snack2" :timeout="3000" :color="snackColor2">
                {{ snackText2 }}
                <v-btn text @click="snack2 = false">Close</v-btn>
            </v-snackbar>
        </v-card-text>
          <!-- iframe -->
          <template v-if="preview_type == 'videos'">
            <view-video :forbidden="forbidden" :stillLoad="stillLoad" :source_url="playerOptions" :dialog="frameDialog" @close-video="closeVideo" />
          </template>
          <template v-else>
            <view-file :forbidden="forbidden" :stillLoad="stillLoad" :preview_type="preview_type" :file_source="file_source" :dialog="frameDialog" @close-dialog="closeVideo"/>
          </template>
          <!-- qrcode dialog -->
          <qr-dialog
            :data="qr_target"
            :modal="qr_dialog"
            :qr_loading="qr_loading"
            :qr_content="qr_content"
            :qr_filename="qr_filename"
            :reload_image="reload_image"
            remove_download="no"
            @update-dialog="closeQr"
            @update-loading="imageLoaded"
            @update-error="imageUrlAlt"
            @download-qr="downloadQr"
            @reload-qr="reloadQr"
            />
    <div>
      <!-- <download-panel/> -->
    </div>
    <v-dialog v-model="file_dialog" persistent width="600">
      <v-card>
        <div :class="`d-flex justify-center ${text_color}--text px-7 pt-5 text-center`" style="font-size:20px">{{file_message}}</div>
        <v-card-text class="pt-5 mb-2 px-10">
        <div class="d-flex justify-center mb-4" style="color:black;font-size:20px">Details</div>
        <template v-if ="available_file.length > 0" >
          <div class="mb-3 success--text" style=" font-size:20px;">Files will be included in the zip file</div>
            <ul>
              <template v-for="(item,index) in available_file">
                <li :key="index" >{{item}}</li>
              </template>
            </ul>
        </template>
        <template v-if ="missing_file.length > 0" >
          <div class="mb-3 red--text mt-3" style="font-size:20px;">Files will be not included in the zip file because files not found</div>
          <ul>
            <template v-for="(item,index) in missing_file">
            <li :key="index" >{{item}}</li>
            </template>
          </ul>
        </template>
        </v-card-text>
        <v-card-actions>
          <v-btn color="error" @click="closeFileDialog">close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    </v-card>
</template>
<style>
.file-timestamp{
  font-size: 10px;
}
</style>
<script>
  import { Validator } from 'vee-validate'
  import { collect } from 'collect.js'
  import awsS3 from '~/plugins/s3.js'
  import moment from 'moment'
  import { mapGetters } from 'vuex'
  import 'video.js/dist/video-js.css';
  import { videoPlayer } from 'vue-video-player';
  import QrDialog from '@/components/QrDialog';
  import viewVideo from '@/components/ViewVideo';
  import viewFile from '@/components/ViewFile';
  import DownloadPanel from '@/components/DownloadPanel'
  import { ValidationProvider } from 'vee-validate'
  import { ValidationObserver } from 'vee-validate'

  const objectAssignDeep = require(`object-assign-deep`)



  export default {
    layout: 'dashboard',
    components:{
      videoPlayer,
      QrDialog,
      viewVideo,
      viewFile,
      DownloadPanel,
      ValidationProvider,
      ValidationObserver
    },
    middleware: ['isStudent','AclLevel2'],
    $_veeValidate: {
      validator: 'new'
    },
    filters: {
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
      await this.initialize(true)
      this.$axios.get('level').then((response)=>{
        this.levels = response.data.data  
        this.getMainTopic(this.filterData.primary_level)
      }).catch((err)=>{
        console.log(err)  
      })
      
    },
    data () {
      return {
        footers: {
          'items-per-page-options': [15, 30, 100]
        },
        selected_worksheet:[],
        selected_year:"",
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
        vueObj:null,
        forbidden:null,
        percentageINI: 0,
        snack2: false,
        step1Editable: true,
        uploadPercentage: 0,
        snackColor2: '',
        snackText2: '',
        editable: false,
        editedIndex: -1,
        searchWorksheet: '',
        dialog: false,
        frameDialog:false,
        stillLoad:false,
        btnLoading: false,
        qr_dialog:false,
        qr_content:[],
        qr_filename:"",
        qr_loading:false,
        qr_target:null,
        qr_string:"",
        e6: 1,
        dictionary: {
          en: {
            messages: {
              required: (fieldName, params, data) => {
                var field = fieldName
                var res = field.split('|')
                return res[1] + ' field is required.'
              },
              ext: (fieldName, params, data) => {
                var field = fieldName
                var res = field.split('|')
                return res[1] + ' field must be a valid file.'
              },
              image: (fieldName, params, data) => {
                var field = fieldName
                var res = field.split('|')
                return res[1] + ' field must be a valid file.'
              }

            }
          }
        },
        topic: [],
        form: {
          id: 0,
          title: '',
          level: '',
          year: 2025,
          topic: '',
          created_by: '',
          qr_code:"",
          qrcode:"",
          qrcode_name:"",
          qr_code_name:"",
          pdf: [],
          videos: [],
          graphics: [],
          latest_worksheets: [],
        },
        defaultForm: {
          id: 0,
          level: '',
          title: '',
          year: 2025,
          topic: '',
          created_by: '',
          qr_code:"",
          qrcode:"",
          qr_code_name:"",
          qrcode_name:"",
          pdf: [],
          videos: [],
          graphics: [],
          latest_worksheets: [],
        },
        headers: [
          { text: 'Option', value: 'option', sortable: false, width: 80 },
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
        ],
        oldPDF: '',
        preview_type:"",
        file_source:"",
        archive_dialog:false,
        reload_image:false,
        new_worksheet:true,
        file_dialog:false,
        missing_file:[],
        available_file:[],
        file_message:"",
        text_color:"",
        filterData:{
          primary_level:0,
          topic:0
        },
        levels: [],
        mainTopic:[],
      }
    },
    computed: {
      level () {
        return this.$store.getters['level/level']
      },
      allowedLevel () {
        return this.$store.getters['level/allowedLevel']
      },
      isLoading: {
        get: function () {
          return this.$store.getters['isLoading']
        },
        set: function () {

        }
      },
      ...mapGetters({
        worksheet: 'worksheet-limits/getList',
        paginateLoad: 'worksheet-limits/getPaginateLoad',
        year:'worksheet/year'
      }),
      options: {
        get () {
          return this.$store.getters['worksheet-limits/getOptions']
        },
        set (value) {
          // this.$store.dispatch('students-limits/setOptions', value)
        }
      },
    },

    watch: {
      options: {
        handler () {
          if (!this.options.refresh) {
            this.initialize(false)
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
    created () {
    },
    mounted () {
      Validator.localize(this.dictionary)
      this.$store.dispatch('isLoading', true)
      this.$store.dispatch('worksheet/getYear')
    },
    methods: {
      initialize (refresh = false) {
        if (this.worksheet.length === 0 || refresh || this.paginateLoad) {
          // Pass filterData along with refresh
          this.$store.dispatch('worksheet-limits/initialize', { 
            refresh, 
            filterData: { ...this.filterData }
          })
        } else {
          this.$store.dispatch('isLoading', false)
        }
      },
      getMainTopic(level){
        this.$axios.get(`topic?level=${level}`).then((response)=>{
          this.mainTopic = response.data.data  
        }).catch((err)=>{
          console.log(err)  
        })
      },
      resetFilter(){
        this.filterData = {
          primary_level:0,
          topic:0
        }
      },
      close () {
        this.dialog = false
        this.qr_string = ""
        this.reset()
      },
      cloneItem(item){
         this.$swal({
          title: 'Clone Worksheets',
          text:  'Do you want to Clone Selected Worksheets?',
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
              this.$store.dispatch('worksheet-limits/manualInsert', response.data)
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
      reset () {
        Object.assign(this.form, this.defaultForm)
        this.$validator.reset()
        this.e6 = 1
        this.editable = false
        this.new_worksheet = true
      },
      validateFile () {
        this.$validator.validateAll('formLevel').then(() => {
          if (this.$validator.errors.items.length > 0) {
            this.$validator.validateAll('formLevel')
            console.log('Error some field empty.')
            this.snack2 = true
            this.snackColor2 = 'error'
            this.snackText2 = 'Please check the required field that need to be fill.'
          } else {
            this.$validator.validateAll('pdf').then(() => {
              if (this.$validator.errors.items.length > 0) {
                this.$validator.validateAll('pdf')
                console.log('Error some field empty.')
                this.snack2 = true
                this.snackColor2 = 'error'
                this.snackText2 = this.$validator.errors.items[0].msg
                this.$validator.reset()
              } else {
                if (this.editedIndex > -1) {
                  this.$axios
                    .patch('e-lesson/worksheet/' + this.$data.form.id, this.$data.form)
                    .then((response) => {
                      this.$data.form = response.data.data
                      this.btnLoading = false
                      this.$toast('Worksheet are updated', {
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
                      })
                    })
                    .catch(err => {
                      console.log('error')
                      console.log(err)
                    })
                    .finally(() => {
                      this.close()
                    })
                }
              }
            })
          }
        })

      },
      continueStep () {
        this.$validator.validateAll('formLevel').then(() => {
          if (this.$validator.errors.items.length > 0) {
            this.$validator.validateAll('formLevel')
            console.log('Error some field empty.')
            this.snack2 = true
            this.snackColor2 = 'error'
            this.snackText2 = 'Please check the required field that need to be fill.'
          } else {
            this.e6 = 2
            this.editable = true
            this.step1Editable = true
            this.$validator.reset()
            //send to backend
            this.btnLoading = true
            if (this.editedIndex > -1) {
              this.$axios
                .patch('e-lesson/worksheet/' + this.$data.form.id, this.$data.form)
                .then((response) => {
                  this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                  this.form = objectAssignDeep({}, response.data.data)
                  this.btnLoading = false
                })
                .catch(err => {
                  console.log('error')
                  console.log(err)
                })
                .finally(() => {

                })
            } else {
              this.new_worksheet = false
              this.$axios
                .post('e-lesson/worksheet', this.$data.form)
                .then((response) => {
                  this.$store.dispatch('worksheet-limits/manualStore', response.data)
                  // this.$data.form = response.data.data
                  this.form = objectAssignDeep({}, response.data.data)
                  this.btnLoading = false
                  this.editedIndex = this.$data.form.id
                  this.$toast('New worksheet are created.', {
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
                  })
                })
                .catch(err => {
                  console.log('error')
                  console.log(err)
                })
                .finally(() => {

                })
            }

          }
        })
      },
      loadTopic () {

        var level_id = (this.form.level) ? this.form.level : 0
        this.$axios.get('topic?level=' + level_id)
          .then((response) => {
            this.topic = response.data.data
            this.form.topic = (collect(this.topic).where('id', this.form.topic).first()) ? this.form.topic : null
          }).finally(() => {

        })
      },
      addWorksheet () {
        // this.$validator.reset();
        this.$store.dispatch('level/getAllowedLevel',"new")
        this.reset()
        this.editable = false
        this.step1Editable = true
        this.dialog = true
        this.editedIndex = -1
      },
      pickPdfFile () {
        this.$refs.pdfFile.click()
      },
      pickVideoFile () {
        this.$refs.videoFile.click()
      },
      pickImageFile () {
        this.$refs.imageFile.click()
      },
      pickLatestFile () {
        this.$refs.latestFile.click()
      },
      getDetails (fileName, type = null) {
        var data = {}
        data.name = fileName
        data.percentage = 0
        data.timestamp = moment().unix()

        if (type) {
          data.type = type
        }

        return data

      },
      pickedPdfFile (e) {
       
        const file = e.target.files[0]
        if (file) {
          var ext = file.name.split('.').pop()
          console.log(ext)
          if (ext != 'pdf') {
            this.snack2 = true
            this.snackColor2 = 'error'
            this.snackText2 = 'The file type is not match.'
          } else {
            let data = ""
            this.checkFile('pdf','/worksheets/' + this.form.id + '/pdf/',data,file)
          }
        }
        e.target.value=""
      },
      pickedVideoFile (e) {
        this.$validator.reset()
        this.$validator.validateAll('video').then(() => {
            if (this.$validator.errors.items.length > 0) {
              console.log('Error some field empty.')
              this.snack2 = true
              this.snackColor2 = 'error'
              this.snackText2 = this.$validator.errors.items[0].msg
              
            } else {
              const file = e.target.files[0]

              var data = this.getDetails(file.name, 'videos')
              if (!this.form.videos) {
                this.form.videos = []
              }
              this.checkFile('videos','/worksheets/' + this.form.id + '/videos/',data,file)
              e.target.value=""
            }
          }
        )

      },
      pickedImageFile (e) {
        this.$validator.reset()
        this.$validator.validateAll('graphics').then(() => {

          if (this.$validator.errors.items.length > 0) {
            console.log('Error some field empty.')
            this.snack2 = true
            this.snackColor2 = 'error'
            this.snackText2 = this.$validator.errors.items[0].msg
           
          } else {
            const file = e.target.files[0]

            var data = this.getDetails(file.name, 'graphics')

            if (!this.form.graphics) {
              this.form.graphics = []
            }
            this.checkFile('graphics','/worksheets/' + this.form.id + '/graphics/',data,file)
            e.target.value=""
          }
        })
      },
      pickedLatestFile (e) {
        this.$validator.reset()
        this.$validator.validateAll('latest').then(() => {
          if (this.$validator.errors.items.length > 0) {
            console.log('Error some field empty.')
            this.snack2 = true
            this.snackColor2 = 'error'
            this.snackText2 = this.$validator.errors.items[0].msg
          } else {
            const file = e.target.files[0]

            var data = this.getDetails(file.name, 'latest_worksheets')

            if (!this.form.latest_worksheets) {
              this.form.latest_worksheets = []
            }
            this.checkFile('latest_worksheets','/worksheets/' + this.form.id + '/latest_worksheets/',data,file)
            e.target.value=""
          }
        })

      },
      deletePdfFile (item) {
        this.s3Delete('pdf', '/worksheets/' + item.id + '/pdf/', item.pdf.name)
        this.$axios.delete('e-lesson/worksheet/media/'+item.pdf.id);
      },
      deleteVideoFile (item, index) {
        this.$swal({
          title: 'Are you sure?',
          text: 'Once deleted, you will not be able to recover!',
          type: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          cancelButtonText: 'No, cancel!',
          reverseButtons: true,
        }).then((result) => {
          if (result.value) {
            this.s3Delete('videos', '/worksheets/' + this.form.id + '/videos/', item.name, index)
            this.$axios.delete('e-lesson/worksheet/media/'+item.id);
          }
        })
      },
      deleteImageFile (item, index) {
        this.$swal({
          title: 'Are you sure?',
          text: 'Once deleted, you will not be able to recover!',
          type: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          cancelButtonText: 'No, cancel!',
          reverseButtons: true,
        }).then((result) => {
          if (result.value) {
            this.s3Delete('graphics', '/worksheets/' + this.form.id + '/graphics/', item.name, index)
            this.$axios.delete('e-lesson/worksheet/media/'+item.id);
          }
        })
      },
      deleteLatestFile (item, index) {
        this.$swal({
          title: 'Are you sure?',
          text: 'Once deleted, you will not be able to recover!',
          type: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          cancelButtonText: 'No, cancel!',
          reverseButtons: true,
        }).then((result) => {
          if (result.value) {
            this.s3Delete('latest_worksheets', '/worksheets/' + this.form.id + '/latest_worksheets/', item.name, index)
            this.$axios.delete('e-lesson/worksheet/media/'+item.id);
          }
        })
      },
      getTopicName (item) {
        var topic = collect(this.topic).where('id', item.topic).first()
        if (topic) return topic.name

        return ''
      },
      getLevelName (item) {
        var level = collect(this.level).where('id', item.level).first()

        if (level) return level.code

        return ''

      },
      editItem (item) {
        this.$store.dispatch('isLoading', true)
        this.$store.dispatch('level/getAllowedLevel',item)
        this.$axios.get('e-lesson/check-worksheet-media/'+ item.id)
        this.$axios
          .get('e-lesson/worksheet/' + item.id)
          .then((response) => {
            this.$store.dispatch('worksheet-limits/manualUpdate', response.data)

            this.step1Editable = true
            this.editedIndex = this.worksheet.indexOf(item)
            this.dialog = true
            this.form = objectAssignDeep({}, response.data.data)
            this.$validator.reset()
            this.loadTopic()
            this.editable = true
            if(!this.form.pdf.name){
              this.new_worksheet = false
            }
          })
          .catch(err => {
            console.log('error')
            console.log(err)
          })
          .finally(() => {
            this.$store.dispatch('isLoading', false)
          })
      },
      deleteItem (item) {
        this.$swal({
          title: 'Are you sure?',
          text: 'Once deleted, you will not be able to recover!',
          type: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it!',
          cancelButtonText: 'No, cancel!',
          reverseButtons: true,
        }).then((result) => {
          if (result.value) {
            this.$axios
              .delete('e-lesson/worksheet/' + item.id)
              .then((response) => {
                this.$store.dispatch('worksheet-limits/manualDestroy', response.data)
                this.reset()
              })
              .catch(() => {
                console.log('error')
                console.log(err)
              })
              .finally(() => {
                this.$toast('Worksheet are deleted', {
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
                })
              })
          }
        })
      },
      s3Delete (type, path, fileName, index = null) {

        var params = {
          Bucket: 'math-mavens',
          Key: process.env.AWS_ENV + path + fileName,
        }

        var vm = this
        awsS3.deleteObject(params, function (err, data) {
          if (err) console.log(err, err.stack)
          else {
            if (type != 'pdf')
              vm.deletedStatus(type, index)
          }
        })
      },
      deletedStatus (type, index) {

        this.$axios
          .get('e-lesson/worksheet/' + this.$data.form.id)
          .then((response) => {
            this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
            this.btnLoading = false

            switch (type) {
              case 'pdf':
                this.form.pdf = ''
                break;
              case 'videos':
                this.form.videos.splice(index, 1)
                break;
              case 'graphics':
                this.form.graphics.splice(index, 1)
                break;
              case 'latest_worksheets':
                this.form.latest_worksheets.splice(index, 1)
                break;
            }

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
            })
          })
          .catch(err => {
            console.log('error')
            console.log(err)
          })
          .finally(() => {
            this.$store.dispatch('isLoading', false)
          })
      },
      async uploadS3 (file, fileName, path, type, index = null) {
        var config = {
          Bucket: 'math-mavens',
          Key: process.env.AWS_ENV + path + fileName,
          Body: file,
          ACL: 'public-read'
        }
        var extention = fileName.split('.').pop().toLowerCase()
        console.log(extention)
        switch (extention) {
          case 'pdf':
            config.ContentType = 'application/pdf'
            break
          case 'jpeg':
            config.ContentType = 'image/jpeg'
            break
          case 'jpg':
            config.ContentType = 'image/jpg'
            break
          case 'gif':
            config.ContentType = 'image/gif'
            break
          case 'bmp':
            config.ContentType = 'image/bmp'
            break
          case 'svg':
            config.ContentType = 'image/svg+xml'
            break
          case 'tiff':
            config.ContentType = 'image/tiff'
            break
          case 'webp':
            config.ContentType = 'image/webp'
            break
          case 'png':
            config.ContentType = 'image/png'
            break
          case 'x-icon':
            config.ContentType = 'image/x-icon'
            break
        }

        var status = this
        var progressing = 0
        await awsS3.putObject(config).on('httpUploadProgress', function (progress) {
          progressing = Math.round((progress.loaded / progress.total) * 100)
          status.uploadpercentage(progressing, type, index)
        }).send(function (err, data) {
          console.log(err)
        })
      },
      async uploadpercentage (progressing, type, index) {
        switch (type) {
          case 'pdf':
            this.form.pdf.percentage = progressing
            if (progressing == 100) {
              this.$axios
                .patch('e-lesson/worksheet/' + this.form.id, { pdf: this.form.pdf })
                .then((response) => {
                  this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                  this.form.pdf = response.data.data.pdf;
                  this.btnLoading = false
                  this.$toast('Uploaded Successfully', {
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
                  })
                  // console.log(e);
                  // this.uploadPercentage = parseInt( Math.round( ( progressEvent.loaded / progressEvent.total ) * 100 ));
                })
                .catch(err => {
                  console.log('error')
                  console.log(err)
                })
                .finally(() => {
                })
            }
            break
          case 'videos':
            this.form.videos[index].percentage = progressing
            if (this.form.videos[index].percentage == 100) {
              this.form.videos[index].percentage = 'completed'
              var videos = [];
              if(!this.form.videos[index].created_at){
                videos.push(this.form.videos[index])
                await this.$axios
                  .patch('e-lesson/worksheet/' + this.form.id, { videos: videos })
                  .then((response) => {
                    videos = []
                    this.form.videos[index].id = response.data.data.videos[index].id 
                    this.form.videos[index].created_at = response.data.data.videos[index].created_at 
                    this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                    this.btnLoading = false
                    this.$toast('Uploaded Successfully', {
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
                    })
                  })
                  .catch(err => {
                    console.log('error')
                    console.log(err)
                  })
                  .finally(() => {
                    this.$store.dispatch('template/getTemplate')
                    var toast = this
                    setInterval(function () { toast.$toast.clear() }, 3000)
                  })
                }

            }
            break
          case 'graphics':
            this.form.graphics[index].percentage = progressing
            if (this.form.graphics[index].percentage == 100) {
              this.$axios
                .patch('e-lesson/worksheet/' + this.form.id, { graphics: this.form.graphics })
                .then((response) => {
                  this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                  this.btnLoading = false
                  this.$toast('Uploaded Successfully', {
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
                  })
                })
                .catch(err => {
                  console.log('error')
                  console.log(err)
                })
                .finally((response) => {

                })
            }
            break
          case 'latest_worksheets':
            this.form.latest_worksheets[index].percentage = progressing
            if (this.form.latest_worksheets[index].percentage == 100) {
              this.$axios
                .patch('e-lesson/worksheet/' + this.$data.form.id, { latest_worksheets: this.form.latest_worksheets })
                .then((response) => {
                  this.$store.dispatch('worksheet-limits/manualUpdate', response.data)
                  this.btnLoading = false
                  this.$toast('Uploaded Successfully', {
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
                  })
                })
                .catch(err => {
                  console.log('error')
                  console.log(err)
                })
                .finally(() => {
                  this.$store.dispatch('template/getTemplate')
                })
            }
            break
        }
      },
      viewPdf(item){
        this.stillLoad = true
        this.frameDialog = true
        var url = process.env.AWS_URL+'/'+process.env.AWS_ENV+"/worksheets/"+item.id +"/pdf/"+item.pdf.name
        this.preview_type = "pdf"
        this.file_source = url
        this.checkUrl(url)
      },
      worksheetQr(item){
        this.qr_dialog = true
        this.qr_loading = true
        this.qr_target = item
        //check qr code
        this.$axios.get('e-lesson/qrcode/worksheet/'+item.id)
        .then((response) => {
          const token = this.$auth
            .getToken('local')
            .toString()
            .replace('Bearer ', '')
          this.qr_content = response.data.qr_code+'?token='+token
          this.qr_filename = response.data.qr_code_name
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
      viewQr(item,string){
        this.qr_loading = true
        this.qr_target = item
        this.qr_string = string

        var data = {
          worksheet_id : this.form.id,
          type : string,
          name : item.name,
          id : item.id
        }
        const token = this.$auth
          .getToken('local')
          .toString()
          .replace('Bearer ', '')
        if(item.qrcode){
          this.qr_dialog = true
          this.qr_content = item.qrcode+'?token='+token
          this.qr_filename = item.qrcode_name
        }else{
          this.generateQr(data,string)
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
              this.qr_filename = url.qrcode_name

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
          }).finally(()=>{
            this.qr_loading = false
          })
      },
      downloadQr(){
      const token = this.$auth
        .getToken('local')
        .toString()
        .replace('Bearer ', '')

      const url = this.qr_content
        window.setTimeout(function() {
          const link = document.createElement('a')
          link.href = url + '&download=true'
          link.target = '_blank'
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }, 500)
      },
      closeQr(){
        this.qr_dialog = false
        this.qr_content = ""
        this.qr_filename = ""
        this.qr_target = null
        this.qr_loading = false
        this.reload_image = false
        if(this.qr_string == ""){
          Object.assign(this.form, this.defaultForm)
        }

      },
      imageLoaded(e){
        this.qr_loading = false
      },
      imageUrlAlt(e){
        console.log(this.qr_target.id);
        if(this.qr_dialog == true){
          var data = {
            worksheet_id : this.form.id,
            type : this.qr_string,
            name : this.qr_target.name,
            id : this.qr_target.id
          }
          if(this.qr_string==""){
            this.reload_image = true
          }else{
            var data = {
              worksheet_id : this.form.id,
              type : this.qr_string,
              name : this.qr_target.name,
              id :  this.qr_target.id
            }
            this.generateQr(data,this.qr_string)
          }
          this.qr_loading = false
          console.log("qr code not found on spaces and regenerate new one")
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
            this.qr_filename = this.form.qrcode_name
            this.reload_image = false
            this.qr_loading = false
        }).catch((err)=>{
          this.qr_loading = false
          console.log("error")
        })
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
      openArchiveWorksheet(){
        this.archive_dialog = true
      },
      closeArchiveDialog(){
        this.archive_dialog = false
      },
      archiveWorksheet(){
        this.$refs.year.validate().then((success)=>{
          if(!success){
            return
          }else{
            this.$swal({
              title: 'Archive Worksheets',
              text:  'Do you want to Archive Worksheets by selected year?',
              type: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Yes, archive it!',
              cancelButtonText: 'No, cancel!',
              reverseButtons: true,
            }).then((result) => {
              if (result.value) {
                this.$axios.post('e-lesson/archive/worksheets',{year:this.selected_year})
                .then((response) => {
                  this.$toast('Archived Worksheets Successfully', {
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
                    })
                  this.$refs.year.reset()
                  this.selected_year = ""
                  this.archive_dialog = false
                  this.initialize(true)
                }).catch((err)=>{
                  console.log(err.response)
                })
              }
            })
          }
        })
      },

      archiveSelectedWorksheet(){
        this.$swal({
          title: 'Archive Selected Worksheets',
          text:  'Do you want to Archive Selected Worksheets?',
          type: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, archive it!',
          cancelButtonText: 'No, cancel!',
          reverseButtons: true,
        }).then((result) => {
          if (result.value) {
            var data = collect(this.selected_worksheet).map(item => {
              return item.id
            }).all()
            this.$axios.post('e-lesson/archive/selected/worksheets',{worksheets:data})
                .then((response) => {
                  this.selected_worksheet = []
                  this.initialize(true)
                  this.$toast('Archived Worksheets Successfully', {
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
                    })
                  this.$refs.year.reset()

                }).catch((err)=>{
                  console.log(err.response)
              })
          }
        })

      },
      changeSelect(){
        if(this.selected_worksheet.length > 0){
          this.selected_year = ""
        }
      },
      downloadAllMedia(worksheet_id){
        this.$swal({
          title: 'Download Media',
          text:  'Do you want to download all media?',
          type: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes',
          cancelButtonText: 'No',
          reverseButtons: true,
        }).then((result) => {
          if (result.value) {
            this.btnLoading = true
            this.$axios.post(`e-lesson/download/worksheet/${worksheet_id}/media`)
            .then((response) => {
              this.available_file = response.data.available
              this.missing_file = response.data.not_available
              this.file_message = response.data.message
              this.file_dialog = true
              if(response.data.status == "failed"){
                this.text_color = "red"
              }else{
                this.text_color = "success"
                this.$toast('Please check the download panel', {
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
                })
              }
              this.$store.dispatch('downloads/getList')
              this.initialize(true)
              this.btnLoading = false
            }).catch((err)=>{
              this.$toast(err.response.data.message, {
                  position: 'bottom-right',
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
              this.btnLoading = false
            })
          }
        })
      },
      closeFileDialog(){
        this.file_dialog = false
        this.close()
      },
      checkFile(type,path,data,file){
        let config = {
          Bucket: 'math-mavens',
          Key: process.env.AWS_ENV + path + file.name
        }
        const vm = this
        awsS3.getObject(config, function (err,metadata) {
          if (metadata == null) {  
            vm.checkBackend(type,path,data,file)
          }else{
            vm.$toast("File already uploaded", {
              position: 'bottom-right',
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
        })
      },
      checkBackend(type,path,data,file){
      this.$axios.get('e-lesson/check-worksheet-media',{'elesson_worksheet_id':this.form.id,'name':file.name,'type':type})
        .then((response) => {
          if(response.data.is_duplicated == false){
            if(type == 'graphics'){
              this.form.graphics.push(data)
              const index = this.form.graphics.indexOf(data)
              this.uploadS3(file, file.name, path, type, index)
            }else if (type == 'videos'){
              this.form.videos.push(data)
              const index = this.form.videos.indexOf(data)
              this.uploadS3(file, file.name, path, type, index)
            }else if(type == 'latest_worksheets'){
              this.form.latest_worksheets.push(data)
              const index = this.form.latest_worksheets.indexOf(data)
              this.uploadS3(file, file.name, path, type, index)
            }else{
              const oldPDF = (this.form.pdf.name) ? this.form.pdf.name : ''
              this.form.pdf = this.getDetails(file.name)
              this.uploadS3(file, file.name, path, 'pdf')
              this.s3Delete('pdf', path, oldPDF)
            }
          }
        }).catch((err)=>{
          console.log(err.response)
          this.$toast("File already recorded", {
              position: 'bottom-right',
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
        })
      },
      downloadFile(item, type) {
        let config = {
          Bucket: 'math-mavens',
          Key: process.env.AWS_ENV + '/worksheets/' + item.elesson_worksheet_id + '/'+type+'/' + item.name
        }
        const url = process.env.AWS_URL + '/' + process.env.AWS_ENV + "/worksheets/" + item.elesson_worksheet_id + "/" + type + "/" + item.name;
        const vm = this
        this.stillLoad = true
        const req = new XMLHttpRequest();
        req.open('HEAD', url, true);
        req.onreadystatechange = function () {
          if (this.readyState === XMLHttpRequest.DONE) {
            if (this.status === 200) {
              // Open the file in a new tab without overriding the current tab
              const link = document.createElement('a');
              link.href = url;
              link.target = '_blank'; // Open in a new tab
              link.download = item.name; // Set the file name for download
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              vm.stillLoad = false;
            } else {
              vm.stillLoad = false
              // File not found, show a toast message
              vm.$toast("File not found", {
                position: 'bottom-right',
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
              });
            }
          }
        };
        req.send();
      },

    },
    head () {
      return {
        title: 'Worksheets',
      }
    },

  }
</script>
