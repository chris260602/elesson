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
            E-Lessons
            <span class="layout justify-end">
                    <v-text-field
                            v-model="searchLessons"
                            class="col-3"
                            append-icon="mdi-search"
                            label="Search"
                            single-line
                            hide-details
                    ></v-text-field>
                    <v-menu offset-y>
                    <template v-slot:activator="{ on, attrs }">
                      <v-btn
                        color="primary" 
                        class="mt-4"
                        v-bind="attrs"
                        v-on="on"
                        :loading.sync="isLoading"
                      >
                        New Item
                      </v-btn>
                    </template>
                    <v-list>
                      <v-list-item link>
                        <v-list-item-title @click="addLesson()">New E-lesson</v-list-item-title>
                      </v-list-item>
                      <v-list-item link>
                        <v-list-item-title @click="addTopical()">New Topical</v-list-item-title>
                      </v-list-item>
                      <v-list-item link>
                        <v-list-item-title @click="addActiveRevision()">New Active Revision Class</v-list-item-title>
                      </v-list-item>
                    </v-list>
                    </v-menu>
                </span>
        </v-card-title>
        <v-divider></v-divider>
        <v-card-text>
            <v-data-table
                    :headers="headers"
                    :items="template"
                    :loading.sync="isLoading"
                    loading-text="Loading... Please wait"
                    :search="searchLessons">
                <template v-slot:item.option="{ item }">
                    <div>
                        <v-icon small @click="deleteItem(item)">mdi-delete</v-icon>
                        <v-icon small @click="editItem(item)">mdi-pencil</v-icon>
                        <v-tooltip bottom>
                          <template v-slot:activator="{ on }">
                            <v-icon v-on="on" small @click="previewItem(item)">mdi-eye</v-icon>
                          </template>
                          <span>Preview</span>
                        </v-tooltip>
                        <v-tooltip bottom v-if="item.published == false">
                            <template v-slot:activator="{ on }">
                                <v-icon v-on="on" @click="updateStatus(item, true)" small
                                        color="green">check_box
                                </v-icon>
                            </template>
                            <span>Publish Template</span>
                        </v-tooltip>
                        <v-tooltip bottom v-if="item.published == true">
                            <template v-slot:activator="{ on }">
                                <v-icon v-on="on" @click="updateStatus(item, false)" small
                                        color="red">indeterminate_check_box
                                </v-icon>
                            </template>
                            <span>Unpublish Template</span>
                        </v-tooltip>
                    </div>
                </template>

                <template v-slot:item.published="{item}">
                    {{item.published|published}}
                </template>

            </v-data-table>
            <v-dialog v-model="dialog" fullscreen>
                <v-card>
                    <v-toolbar dark color="primary">
                        <v-btn icon dark @click="closeAll();resetAll()">
                            <v-icon>mdi-close</v-icon>
                        </v-btn>
                        <v-toolbar-title>{{formTitleLesson}}</v-toolbar-title>
                        <v-spacer></v-spacer>
                        <template v-if="!this.eLessonForm.published">
                            <v-toolbar-items v-if="this.editedIndex !== -1">
                                <v-btn dark text @click="publishItem()">Publish</v-btn>
                            </v-toolbar-items>
                        </template>
                    </v-toolbar>


                    <v-layout justify-center class="mt-8">
                        <v-stepper v-model="e6" vertical>
                            <v-stepper-step :complete="e6 > 1" step="1" :editable="step1Editable">
                                {{ formTitleLesson }}
                            </v-stepper-step>

                            <v-stepper-content step="1">
                                <v-form data-vv-scope="formYear">
                                    <v-card class="mb-12" width="700px" height="auto" outlined>
                                        <template v-if="lesson">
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
                                                          label="Please input the Year"
                                                          solo
                                                          dense
                                                          v-validate="'required'"
                                                          :error-messages="errors.collect('eLessonForm.year|Year')"
                                                          data-vv-name="eLessonForm.year|Year"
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
                                                  <v-select
                                                          v-model="eLessonForm.level"
                                                          label="Please select the Level"
                                                          class="mr-2"
                                                          :items="level"
                                                          item-text="code"
                                                          item-value="id"
                                                          solo
                                                          :disabled="levelField"
                                                          dense
                                                          v-validate="'required'"
                                                          :error-messages="errors.collect('eLessonForm.level|Level')"
                                                          data-vv-name="eLessonForm.level|Level"
                                                  >
                                                  </v-select>
                                              </v-col>
                                          </v-row>
                                          <v-row>
                                              <v-col>
                                                      <span class="layout justify-start ml-2">
                                                          Term :
                                                      </span>
                                              </v-col>
                                              <v-col>
                                                  <v-select
                                                          v-model="eLessonForm.term"
                                                          label="Please select the Term"
                                                          class="mr-2"
                                                          :items="schedule.items"
                                                          solo
                                                          dense
                                                          v-validate="'required'"
                                                          :error-messages="errors.collect('eLessonForm.term|Term')"
                                                          data-vv-name="eLessonForm.term|Term"
                                                  >
                                                  </v-select>
                                              </v-col>
                                          </v-row>
                                          <v-row>
                                              <v-col>
                                                      <span class="layout justify-start ml-2">
                                                          Publish Date :
                                                      </span>
                                              </v-col>
                                              <v-col>
                                                <v-menu
                                                  ref="menu"
                                                  v-model="menu"
                                                  :close-on-content-click="false"
                                                  :return-value.sync="date"
                                                  transition="scale-transition"
                                                  offset-y
                                                  min-width="auto"
                                                >
                                                  <template v-slot:activator="{ on, attrs }">
                                                    <v-text-field
                                                      v-model="eLessonForm.published_at"
                                                      label="Picker in menu"
                                                      prepend-icon="mdi-calendar"
                                                      readonly
                                                      v-bind="attrs"
                                                      v-on="on"
                                                    ></v-text-field>
                                                  </template>
                                                    <v-date-picker
                                                      v-model="eLessonForm.published_at"
                                                      @input="menu = false"
                                                      :min="minDate"
                                                    ></v-date-picker>
                                                  </v-menu>
                                              </v-col>
                                          </v-row>
                                        </template>
                                        <template v-else>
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
                                                        label="Please input the Year"
                                                        solo
                                                        dense
                                                        v-validate="'required'"
                                                        :error-messages="errors.collect('eLessonForm.year|Year')"
                                                        data-vv-name="eLessonForm.year|Year"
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
                                                  <v-select
                                                          v-model="eLessonForm.level"
                                                          label="Please select the Level"
                                                          class="mr-2"
                                                          :items="level"
                                                          item-text="code"
                                                          item-value="id"
                                                          solo
                                                          :disabled="levelField"
                                                          dense
                                                          v-validate="'required'"
                                                          :error-messages="errors.collect('eLessonForm.level|Level')"
                                                          data-vv-name="eLessonForm.level|Level"
                                                  >
                                                  </v-select>
                                              </v-col>
                                          </v-row>

                                          <v-row>
                                              <v-col>
                                                      <span class="layout justify-start ml-2">
                                                          Publish Date :
                                                      </span>
                                              </v-col>
                                              <v-col>
                                                <v-menu
                                                  ref="menu"
                                                  v-model="menu"
                                                  :close-on-content-click="false"
                                                  :return-value.sync="date"
                                                  transition="scale-transition"
                                                  offset-y
                                                  min-width="auto"
                                                >
                                                  <template v-slot:activator="{ on, attrs }">
                                                    <v-text-field
                                                      v-model="eLessonForm.published_at"
                                                      label="Picker in menu"
                                                      prepend-icon="mdi-calendar"
                                                      readonly
                                                      v-bind="attrs"
                                                      v-on="on"
                                                    ></v-text-field>
                                                  </template>
                                                    <v-date-picker
                                                      v-model="eLessonForm.published_at"
                                                      @input="menu = false"
                                                      :min="minDate"
                                                    ></v-date-picker>
                                                  </v-menu>
                                              </v-col>
                                          </v-row>
                                        </template>
                                        <v-card-actions class="mb-1">
                                            <v-btn color="primary" @click="continueLesson()">Continue</v-btn>
                                            <v-btn color="error" @click="closeAll();resetAll()">Cancel</v-btn>
                                        </v-card-actions>
                                    </v-card>
                                </v-form>
                                
                            </v-stepper-content>

                            <v-stepper-step :complete="e6 > 2" step="2" :editable="editable">
                              {{ topical ? 'Topical Test' : (activeRevision ? 'Active Revision' : 'E-Lesson') }}
                            </v-stepper-step>

                            <v-stepper-content step="2">
                              <v-card class="mb-12" width="1200" height="auto" outlined :loading="tabLoading">
                                <v-tabs vertical v-model="selectedTab">
                                  <v-tab v-if="!(topical || activeRevision)">
                                    <v-icon left>mdi-view-list</v-icon>
                                    <span class="layout justify-start">Review</span>
                                  </v-tab>
                                  <v-tab>
                                    <v-icon left>mdi-newspaper</v-icon>
                                    <span class="layout justify-start">{{ topical ? 'Topical Test' : (activeRevision ? 'Active Revision' : 'E-Lesson') }}</span>
                                  </v-tab>
                                  <v-tabs-items v-model="selectedTab">
                                    <v-tab-item v-if="!(topical || activeRevision)">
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
      
                                                  <v-row class="layout justify-end mr-2 my-3">
                                                    <div>
                                                      <v-btn color="success" @click="saveSequence('review')" :disabled="eLessonForm.review_lesson.length == 0">save sequence</v-btn>
                                                      <v-btn color="primary" class="ml-2" @click="addReview()">
                                                          Add
                                                      </v-btn>
                                                    </div>
                                                  </v-row>
      
                                                  <v-data-table :headers="review"
                                                                :items="eLessonForm.review_lesson" sort-by='sequence'>
                                                      <template v-slot:item.option="{ item }">
                                                          <v-icon small @click="deleteItemReview(item)">
                                                              mdi-delete
                                                          </v-icon>
                                                          <v-icon small @click="editItemReview(item)">mdi-pencil
                                                          </v-icon>
                                                      </template>
                                                      <template v-slot:item.sequence="{ item }">
                                                        <v-icon small @click="sequnceUp(item,'review_lessons')"
                                                                :disabled="getConditionUp(item,'review_lessons')">mdi-arrow-up-bold
                                                        </v-icon>
                                                        <v-icon small @click="sequnceDown(item,'review_lessons')"
                                                                :disabled="getConditionDown(item,'review_lessons')">mdi-arrow-down-bold
                                                        </v-icon>
                                                      </template>
                                                    </v-data-table>
      
                                              </v-card-text>
                                          </v-card>
                                      </template>
                                    </v-tab-item>
      
                                    <v-tab-item >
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
                                              <v-row class="layout justify-end mr-3 my-3">
                                                <div>
                                                  <v-btn color="success" @click="saveSequence('main')" :disabled="eLessonForm.main_lesson.length == 0">save sequence</v-btn>
                                                  <v-btn @click="addMain()" color="primary">Add</v-btn>
                                                </div>
                                              </v-row>
                                              <template v-if="!(topical || activeRevision)">
                                                <v-data-table :headers="mainHeaders"
                                                                  :items="eLessonForm.main_lesson" sort-by='sequence'>
                                                    <template v-slot:item.option="{ item }">
                                                        <v-icon small @click="deleteItemMain(item)">mdi-delete
                                                        </v-icon>
                                                        <v-icon small @click="editItemMain(item)">mdi-pencil
                                                        </v-icon>
                                                    </template>
                                                    <template v-slot:item.sequence="{ item }">
                                                        <v-icon small @click="sequnceUp(item,'main_lessons')"
                                                                :disabled="getConditionUp(item,'main_lessons')">mdi-arrow-up-bold
                                                        </v-icon>
                                                        <v-icon small @click="sequnceDown(item,'main_lessons')"
                                                                :disabled="getConditionDown(item,'main_lessons')">mdi-arrow-down-bold
                                                        </v-icon>
                                                    </template>
                                                </v-data-table>
                                              </template>
                                              <template v-else>
                                                <v-data-table :headers="topicalHeaders"
                                                            :items="eLessonForm.main_lesson" sort-by='sequence'>
                                                  <template v-slot:item.option="{ item }">
                                                      <v-icon small @click="deleteItemMain(item)">mdi-delete
                                                      </v-icon>
                                                      <v-icon small @click="editItemMain(item)">mdi-pencil
                                                      </v-icon>
                                                  </template>
                                                  <template v-slot:item.sequence="{ item }">
                                                      <v-icon small @click="sequnceUp(item,'main_lessons')"
                                                              :disabled="getConditionUp(item,'main_lessons')">mdi-arrow-up-bold
                                                      </v-icon>
                                                      <v-icon small @click="sequnceDown(item,'main_lessons')"
                                                              :disabled="getConditionDown(item,'main_lessons')">mdi-arrow-down-bold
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
                                    {{ formTitleReview }}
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
                                                    outlined
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('lesson_review.title|Title')"
                                                    data-vv-name="lesson_review.title|Title"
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
                                            <v-select
                                                    v-model="eLessonForm.level"
                                                    label="Please select the level"
                                                    class="mr-2"
                                                    :items="level"
                                                    item-value="id"
                                                    item-text="code"
                                                    @change="retrieveWorksheet('lesson')"
                                                    solo
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('lesson_review.level_id|Level')"
                                                    data-vv-name="lesson_review.level_id|Level"
                                                    readonly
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
                                            <v-select
                                                    v-model="lesson_review.topic_id"
                                                    label="Please select the Topic"
                                                    class="mr-2"
                                                    :items="topics"
                                                    item-value="id"
                                                    item-text="name"
                                                    solo
                                                    @change="retrieveWorksheet('lesson')"
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('lesson_review.topic|Topic')"
                                                    data-vv-name="lesson_review.topic|Topic"
                                            >
                                            </v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Tags :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-select
                                                    v-model="lesson_review.tags"
                                                    label="Please select the Tags"
                                                    class="mr-2"
                                                    :items="tags"
                                                    solo
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('lesson_review.tags|Tags')"
                                                    data-vv-name="lesson_review.tags|Tags"
                                            >
                                            </v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Worksheet :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-autocomplete
                                                v-model="lesson_review.worksheet"
                                                :items="worksheet"
                                                :search-input.sync="review_search"
                                                hide-selected
                                                item-text="title"
                                                item-value="id"
                                                label="Please select the Worksheet"
                                                @change="retrieveWorksheetMaterials(lesson_review.worksheet)"
                                                v-validate="'required'"
                                                :error-messages="errors.collect('lesson_review.worksheet|Worksheet')"
                                                data-vv-name="lesson_review.worksheet|Worksheet"
                                                solo
                                                :loading="ws_loading"
                                            />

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
                                                    ></v-checkbox>
                                                </template>
                                                <template v-slot:item.link_title="{item}">
                                                    <template v-if="item.select">
                                                        <v-text-field
                                                                v-model="item.link_title"
                                                                v-validate="'required'"
                                                                :error-messages="(errors.has('item.link_title|'+item.timestamp))?'This field is required' :''"
                                                                :data-vv-name="'item.link_title|'+item.timestamp"
                                                        ></v-text-field>
                                                    </template>
                                                    <template v-else>
                                                        <v-text-field
                                                                v-model="item.link_title"
                                                                readonly
                                                                disabled
                                                        ></v-text-field>
                                                    </template>

                                                </template>
                                                <template v-slot:item.sequence="{ item }">
                                                    <v-icon small @click="sequnceUp(item,'materials_review')"
                                                            :disabled="getConditionUp(item,'materials_review')">mdi-arrow-up-bold
                                                    </v-icon>
                                                    <v-icon small @click="sequnceDown(item,'materials_review')"
                                                            :disabled="getConditionDown(item,'materials_review')">mdi-arrow-down-bold
                                                    </v-icon>
                                                </template>
                                            </v-data-table>
                                        </v-col>
                                    </v-row>
                                </v-card-text>
                                <v-card-actions class="layout justify-end">
                                    <v-btn color="success" @click="saveToReview()">save</v-btn>
                                    <v-btn color="error" @click="closeReview()">cancel</v-btn>
                                </v-card-actions>
                                <v-snackbar v-model="snack" :timeout="3000" :color="snackColor">
                                    {{ snackText }}
                                    <v-btn text @click="snack = false">Close</v-btn>
                                </v-snackbar>
                            </v-form>
                        </v-card>
                    </v-dialog>
                    <!-- end dialog2  -->

                    <!-- dialog3 -->
                    <v-dialog v-model="dialog3" width="1200" persistent>
                        <v-card>
                            <v-form data-vv-scope="formMainLesson">
                                <v-card-title>
                                    {{formTitleMain}}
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
                                                    label="Please input the lesson title"
                                                    solo
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('main_lesson.title|Lesson Title')"
                                                    data-vv-name="main_lesson.title|Lesson Title"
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
                                                    label="Please input the main instruction"
                                                    outlined
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('main_lesson.main_instruction|Instruction')"
                                                    data-vv-name="main_lesson.main_instruction|Instruction"
                                            >
                                            </v-textarea>
                                        </v-col>
                                    </v-row>
                                    <v-row v-if="(topical || activeRevision)">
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
                                            v-validate="`${((main_lesson.enable_passcode)?'required|numeric|max:4|min:4|min_value:0':'')}`"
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
                                            <v-select
                                                    v-model="eLessonForm.level"
                                                    label="Please select the Level"
                                                    class="mr-2"
                                                    :items="level"
                                                    item-value="id"
                                                    item-text="code"
                                                    solo
                                                    readonly
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('main_lesson.level|Level')"
                                                    data-vv-name="main_lesson.level|Level"
                                            >
                                            </v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row v-if="!(topical || activeRevision)">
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
                                            <v-select
                                                    v-model="main_lesson.topic_id"
                                                    label="Please select the Topic"
                                                    class="mr-2"
                                                    :items="topics"
                                                    item-value="id"
                                                    item-text="name"
                                                    solo
                                                    @change="retrieveWorksheet('main')"
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('main_lesson.topic_id|Topic')"
                                                    data-vv-name="main_lesson.topic_id|Topic"
                                            >
                                            </v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Tags :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-select
                                                    v-model="main_lesson.tags"
                                                    label="Please select the Tags"
                                                    class="mr-2"
                                                    :items="tags"
                                                    solo
                                                    dense
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('main_lesson.tags|Tags')"
                                                    data-vv-name="main_lesson.tags|Tags"
                                            >
                                            </v-select>
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col class="col-3">
                                    <span class="layout justify-start ml-2">
                                        Worksheet :
                                    </span>
                                        </v-col>
                                        <v-col>
                                            <v-autocomplete
                                              v-model="main_lesson.worksheet"
                                              :items="worksheet"
                                              :search-input.sync="worksheet_search"
                                              hide-selected
                                              item-text="title"
                                              item-value="id"
                                              label="Please select the Worksheet"
                                              @change="mainRetrieveWorksheetMaterials(main_lesson.worksheet)"
                                              v-validate="'required'"
                                              :error-messages="errors.collect('main_lesson.worksheet|Worksheet')"
                                              data-vv-name="main_lesson.worksheet|Worksheet"
                                              solo
                                              :loading="ws_loading"
                                            />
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
                                                    ></v-checkbox>
                                                </template>
                                                <template v-slot:item.instruction="{ item }">
                                                    <template v-if="item.select">
                                                        <v-textarea
                                                                v-model="item.instruction"
                                                                class="mt-7"
                                                                outlined
                                                                row-height="18"
                                                                auto-grow
                                                                v-validate="'required'"
                                                                :error-messages="(errors.has('item.instruction|'+item.timestamp))?'This field is required' :''"
                                                                :data-vv-name="'item.instruction|'+item.timestamp"
                                                        ></v-textarea>
                                                    </template>
                                                    <template v-else>
                                                        <v-textarea
                                                                v-model="item.instruction"
                                                                class="mt-7"
                                                                row-height="18"
                                                                auto-grow
                                                                outlined
                                                                readonly
                                                                disabled
                                                        ></v-textarea>
                                                    </template>
                                                </template>
                                                <template v-slot:item.link_title="{ item }">
                                                    <template v-if="item.select">
                                                        <v-text-field
                                                                v-model="item.link_title"
                                                                outlined
                                                                class="mt-7"
                                                                v-validate="'required'"
                                                                :error-messages="(errors.has('item.link_title|'+item.timestamp))?'This field is required' :''"
                                                                :data-vv-name="'item.link_title|'+item.timestamp"
                                                        ></v-text-field>
                                                    </template>
                                                    <template v-else>
                                                        <v-text-field
                                                                v-model="item.link_title"
                                                                class="mt-7"
                                                                readonly
                                                                disabled
                                                        ></v-text-field>
                                                    </template>
                                                </template>
                                                <template v-slot:item.sequence="{ item }">
                                                    <v-icon small @click="sequnceUp(item,'materials_main')"
                                                            :disabled="getConditionUp(item,'materials_main')">mdi-arrow-up-bold
                                                    </v-icon>
                                                    <v-icon small @click="sequnceDown(item,'materials_main')"
                                                            :disabled="getConditionDown(item,'materials_main')">mdi-arrow-down-bold
                                                    </v-icon>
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
                                            <v-select
                                                    v-model="main_lesson.conclusion"
                                                    class="mr-2"
                                                    label="Please input the conclusion"
                                                    dense
                                                    :items="conclusion_options"
                                                    item-value="value"
                                                    item-text="value"
                                                    v-validate="'required'"
                                                    :error-messages="errors.collect('main_lesson.conclusion|Conclusion')"
                                                    data-vv-name="main_lesson.conclusion|Conclusion"
                                            >
                                            </v-select>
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
                                            ></v-checkbox>

                                        </v-col>
                                    </v-row>
                                </v-card-text>
                                <v-card-actions class="layout justify-end">
                                    <v-btn color="success" @click="saveToMain()">save</v-btn>
                                    <v-btn color="error" @click="closeMain();resetMain()">cancel</v-btn>
                                </v-card-actions>
                                <v-snackbar v-model="snack2" :timeout="3000" :color="snackColor2">
                                    {{ snackText2 }}
                                    <v-btn text @click="snack = false">Close</v-btn>
                                </v-snackbar>
                            </v-form>
                        </v-card>
                    </v-dialog>
                    <!-- end dialog3 -->
                </v-card>
            </v-dialog>
            <preview-dialog
              ref="general"
              :topical="topical"
              :activeRevision="activeRevision"
              :items="previewItemCollect"
              :modal="dialog4"
              :loading="tabLoading"
              :disable_tab="disableTab"
              @update-dialog="updateDialog"
              ></preview-dialog>
        </v-card-text>
    </v-card>
</template>
<script>

  import { Validator } from 'vee-validate'
  import { collect } from 'collect.js'
  import previewDialog from '@/components/previewDialog';

  const objectAssignDeep = require(`object-assign-deep`)
  export default {
    filters: {
      published: function (value) {
        var cut = 'Not Published'
        if (value == true) {
          var cut = 'Published'
        }
        return cut
      }
    },
    layout: 'dashboard',
    components:{
      previewDialog
    },
    middleware:['isStudent','AclLevel2'],
    $_veeValidate: {
      validator: 'new'
    },
    data () {
      return {
        searchLessons: '',
        step1Editable: true,
        previewItemCollect:[],
        tabLoading:false,
        editable: false,
        levelField: false,
        search:'',
        snack: false,
        snackColor: '',
        snackText: '',
        snack2: false,
        snackColor2: '',
        snackText2: '',
        dialog: false,
        dialog2: false,
        dialog3: false,
        dialog4: false,
        disabledIcon: false,
        disableTab: false,
        tabLoading: false,
        mainLesson: [],
        worksheet: [],
        editedIndex: -1,
        editedIndexReview: -1,
        editedIndexMain: -1,
        selectedTab: null,
        reviewItem: [],
        topics: [],
        e6: 1,
        tags: [
          'Basic', 'Core', 'Enriched'
        ],
        topical:false,
        activeRevision:false,
        lesson:false,
        eLessonForm: {
          year: 2025,
          level: '',
          topical:false,
          term: '',
          review_lesson: [],
          main_lesson: [],
          published: false,
          published_date:""
        },
        default_eLessonForm: {
          year: 2025,
          level: '',
          topical:false,
          term: '',
          review_lesson: [],
          main_lesson: [],
          published: false,
          published_at:""
        },
        dictionary: {
          en: {
            messages: {
              required: (fieldName, params, data) => {
                var field = fieldName
                var res = field.split('|')
                return res[1] + ' field is required.'
              }
            }
          }
        },
        mainLessonForm: [],
        main_lesson: {
          lesson_title: '',
          instruction: 'This worksheet is part of the teaching and learning lesson pack for this week. Attempt the questions that are discussed in class (watch the lesson video / questions video walkthroughs or answer key provided) and complete the rest of the worksheet as homework (if any).',
          level: '',
          enable_passcode:false,
          passcode:'',
          tags: '',
          term: '',
          topic: '',
          worksheet: '',
          materials: [],
          conclusion: '',
          homework: ''
        },
        default_main_lesson: {
          title: '',
          instruction: 'This worksheet is part of the teaching and learning lesson pack for this week. Attempt the questions that are discussed in class (watch the lesson video / questions video walkthroughs or answer key provided) and complete the rest of the worksheet as homework (if any).',
          level: '',
          enable_passcode:false,
          passcode:'',
          term: '',
          tags: '',
          topic_id: '',
          worksheet: '',
          materials: [],
          conclusion: '',
          homework: ''
        },
        lesson_review: {
          instruction: 'Click on the link below to view the solution(s) to the worksheet and use it to complete your correction(s).',
          title: '',
          tags: '',
          term: '',
          topic: '',
          worksheet: '',
          materials: []
        },
        default_lesson_review: {
          instruction: 'Click on the link below to view the solution(s) to the worksheet and use it to complete your correction(s).',
          title: '',
          tags: '',
          term: '',
          level_id: '',
          topic_id: '',
          worksheet: '',
          materials: []
        },
        mainLessonHeader: [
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
        ],
        mainHeaders: [
          { text: 'Sequence', value: 'sequence', sortable: false },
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
        ],
        topicalHeaders: [
          { text: 'Sequence', value: 'sequence', sortable: false },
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
        review: [
          { text: 'Sequence', value: 'sequence', sortable: false },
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
        ],
        worksheet_search:"",
        review_search:"",
        ws_loading:false,
        conclusion_options: [
          {
            value : 'This worksheet is for self-assessment and review. Submission to your teacher is not required.'
          },
          {
            value : 'This worksheet is completed in class and not part of homework. Submit to your teacher once all homework is completed.'
          },
          {
            value : 'The rest of this worksheet is to be completed as homework. Submit to your teacher once all homework is completed.'
          },
          {
            value : 'This worksheet is to be completed fully in one sitting as homework. Submit to your teacher once all homework is completed.'
          },
        ],
        menu:false,
        date: null,
      }
    },
    computed: {
      headers () {
        return [
          {
            text: 'Year',
            align: 'left',
            sortable: false,
            value: 'year'
          },
          { text: 'Term', value: 'term' },
          { text: 'Topical', value: 'topical_label'},
          { text: 'Active Revision', value: 'active_revision_label'},
          { text: 'Level', value: 'level_primary.code' },
          { text: 'Publish Date', value: 'published_at' },
          { text: 'Published', value: 'published' },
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
      formTitleReview () {
        return this.editedIndexReview === -1
          ? 'Add Review Lesson'
          : 'Edit Review Lesson'
      },
      formTitleLesson () {
        if(this.topical){
          return this.editedIndex === -1
            ? 'Create Topical Test Plan'
            : 'Edit Topical Test Plan'
        }else if( this.activeRevision){
          return this.editedIndex === -1
            ? 'Create Active Revision Class'
            : 'Edit Active Revision Class'
        }
        return this.editedIndex === -1
          ? 'Create E-Lesson Plan'
          : 'Edit E-Lesson Plan'
      },
      formTitleMain () {
        if(this.topical){
          return this.editedIndexMain === -1
            ? 'Add Topical Test'
            : 'Edit Topical Test'
        }else if( this.activeRevision){
          return this.editedIndexMain === -1
            ? 'Add Active Revision Class'
            : 'Edit Active Revision Class'
        }
        return this.editedIndexMain === -1
          ? 'Add Main Lesson'
          : 'Edit Main Lesson'
      },
      level () {
        return this.$store.getters['level/level']
      },
      schedule () {
        return this.$store.getters['schedule/schedule']
      },
      template () {
        return this.$store.getters['template-limits/getList']
      },
      paginateLoad () {
        return this.$store.getters['template-limits/getPaginateLoad']
      },
      isLoading: {
        get: function () {
          return this.$store.getters['isLoading']
        },
        set: function () {

        }
      },
      options: {
        get () {
          return this.$store.getters['template-limits/getOptions']
        },
        set (value) {
          // this.$store.dispatch('students-limits/setOptions', value)
        }
      },
      minDate() {
        const today = new Date();
        return today.toISOString().split('T')[0]; // Format: YYYY-MM-DD
      },
    },
    watch: {
      options: {
        handler () {
          if (!this.options.refresh) {
            this.initialize(false)
          }
        }
      },
    },
    created () {
      this.selectedTab = 0
    },
    mounted () {
      Validator.localize(this.dictionary)
      this.$store.dispatch('isLoading', true);
      this.initialize(true);
    },
    methods: {
      initialize (refresh = false) {
        this.$store.dispatch('level/getLevel')
        this.$store.dispatch('schedule/getSchedule')
        if (this.template.length === 0 || refresh || this.paginateLoad) {
          this.$store.dispatch('template-limits/initialize', { refresh })
        } else {
          this.$store.dispatch('isLoading', false)
        }
      },
      updateDialog(item){
        this.dialog4 = item
        this.resetAll()
      },
      previewItem(item){
        if(item.topical_label === "Yes"){
          this.topical = true
        }else
        if(item.active_revision_label === "Yes"){
          this.activeRevision = true
        }else{
          this.lesson = true
        }
        this.tabLoading = true
        this.dialog4 = true
        this.disableTab = true;
        this.$axios.get('e-lesson/template/'+item.id)
          .then((response)=>{
              this.previewItemCollect = response.data.data
              this.previewItemCollect.main_lesson = collect(this.previewItemCollect.main_lesson).sortBy('sequence').all()
              this.previewItemCollect.review_lesson = collect(this.previewItemCollect.review_lesson).sortBy('sequence').all()
              this.tabLoading =false
              this.disableTab =false
            }).catch((error)=>{
              console.log(error.response)
          })
      },
      loadTopic () {
        var level_id = (this.lesson_review.level_id) ? this.lesson_review.level_id : this.eLessonForm.level
        this.$axios.get('topic?level=' + level_id)
          .then((response) => {
            this.topics = response.data.data
          }).finally(() => {

        })
      },
      retrieveWorksheet (type) {
        var topic = 0
        if (type == 'main') {
          topic = (this.main_lesson.topic_id) ? this.main_lesson.topic_id : this.main_lesson.topic
          console.log(type)
        } else {
          topic = (this.lesson_review.topic_id) ? this.lesson_review.topic_id : this.lesson_review.topic
          console.log(type)
        }
        var level_id = (this.lesson_review.level_id) ? this.lesson_review.level_id : this.eLessonForm.level
        this.loadTopic()
        if (topic && level_id) {
          this.ws_loading = true
          this.$axios.get('e-lesson/worksheet?topic=' + topic + '&level=' + level_id)
            .then((response) => {
              this.worksheet = response.data.data
              if(this.editedIndexMain > -1){
                var selected_ws = collect(response.data.data).where('id',this.main_lesson.worksheet_id).first()
                if (selected_ws) {
                  var ws_materials_id = collect(this.main_lesson.materials).map((item)=>{
                    return item.id
                  }).all()
                  var diff_material = collect(selected_ws.materials).whereNotIn('id',ws_materials_id).all()
                  if(diff_material.length > 0){
                    this.main_lesson.materials.push(...diff_material)
                  }
                }
              }
            }).finally(() => {
            this.ws_loading = false
          })
        } else {

        }
      },
      retrieveWorksheetMaterials (worksheet) {
        var result = collect(this.worksheet).where('id', worksheet).first()
        this.lesson_review.materials = result.materials

      },
      mainRetrieveWorksheetMaterials (worksheet) {
        var result = collect(this.worksheet).where('id', worksheet).first()
        if(this.editedIndexMain > -1){
          collect(this.eLessonForm.main_lesson[this.editedIndexMain].materials).each((item)=>{
            const findIndex = result.materials.findIndex(
              (value) => value.id === item.id
            );
            if(findIndex > -1){
              result.materials[findIndex] = item
            }
          })
          this.main_lesson.materials = result.materials
        }else{
          this.main_lesson.materials = result.materials
        }
      },
      closeAll () {
        this.dialog = false
      },
      resetAll () {
        // Object.assign(this.eLessonForm, this.default_eLessonForm)
        Object.assign(this.lesson_review, this.default_lesson_review)
        Object.assign(this.main_lesson, this.default_main_lesson)
        this.$validator.reset()
        this.e6 = 1
        this.editable = false
        this.selectedTab = 0
        this.topical = false
        this.activeRevision = false
        this.lesson = false
      },
      closeReview () {
        this.dialog2 = false
        this.resetReview()
      },
      resetReview () {
        Object.assign(this.lesson_review, this.default_lesson_review)
        this.worksheet = []
        this.$validator.reset()
      },
      closeMain () {
        this.dialog3 = false
      },
      resetMain () {
        Object.assign(this.main_lesson, this.default_main_lesson)
        this.worksheet = []
        this.$validator.reset()
      },
      addLesson () {
        this.lesson = true
        this.editable = false
        this.eLessonForm = objectAssignDeep({}, this.default_eLessonForm)
        this.step1Editable = true
        this.editedIndex = -1
        this.$validator.reset();
        this.dialog = true
        this.levelField = false
      },
      addTopical () {
        this.topical = true
        this.editable = false
        this.eLessonForm = objectAssignDeep({}, this.default_eLessonForm)
        this.eLessonForm.topical = true
        this.step1Editable = true
        this.editedIndex = -1
        this.$validator.reset();
        this.dialog = true
        this.levelField = false
      },
      addActiveRevision () {
        this.activeRevision = true
        this.editable = false
        this.eLessonForm = objectAssignDeep({}, this.default_eLessonForm)
        this.eLessonForm.topical = true
        this.step1Editable = true
        this.editedIndex = -1
        this.$validator.reset();
        this.dialog = true
        this.levelField = false
      },
      addReview () {
        this.loadTopic()
        this.dialog2 = true
        this.lesson_review.instruction = 'This worksheet is part of the teaching and learning lesson pack for this week. Attempt the questions that are discussed in class (watch the lesson video / questions video walkthroughs or answer key provided) and complete the rest of the worksheet as homework (if any).'
        this.editedIndexReview = -1
        //this.eLessonForm.review_lesson = objectAssignDeep({},this.default_lesson_review);
        this.resetReview()
      },
      addMain () {
        this.loadTopic()
        this.main_lesson.main_instruction = 'This worksheet is part of the teaching and learning lesson pack for this week. Attempt the questions that are discussed in class (watch the lesson video / questions video walkthroughs or answer key provided) and complete the rest of the worksheet as homework (if any).'
        this.dialog3 = true
        //this.eLessonForm.main_lesson = objectAssignDeep({},this.default_main_lesson);
        this.editedIndexMain = -1
        this.resetMain()

      },
      itemName (item) {
        return item.materials
      },
      sequnceDown (item,type) {
        let tempVar = ""
        if(type == 'materials_review' ){
          tempVar = this.lesson_review.materials
        }else if(type == 'materials_main' ){
          tempVar = this.main_lesson.materials
        }else if(type == "review_lessons"){
          tempVar = this.eLessonForm.review_lesson
        }else{
          tempVar = this.eLessonForm.main_lesson
        }
        const index = tempVar.indexOf(item)
        var target = collect(tempVar).where('sequence', '>',item.sequence).sortBy('sequence').first()
        if (target) {
          const indexTarget = tempVar.indexOf(target)
          var temp = item.sequence
          item.sequence = target.sequence
          target.sequence = temp
          Object.assign(tempVar[indexTarget], target)
          if(type == 'materials_review' ){
            Object.assign(this.lesson_review.materials[index], item)
          }else if(type == 'materials_main' ){
            Object.assign(this.main_lesson.materials[index], item)
          }else if(type == "review_lessons"){
            Object.assign(this.eLessonForm.review_lesson[index], item)
          }else{
            Object.assign(this.eLessonForm.main_lesson[index], item)
          }
        }
      },
      sequnceUp (item,type) {
        let tempVar = ""
        if(type == 'materials_review' ){
          tempVar = this.lesson_review.materials
        }else if(type == 'materials_main' ){
          tempVar = this.main_lesson.materials
        }else if(type == "review_lessons"){
          tempVar = this.eLessonForm.review_lesson
        }else{
          tempVar = this.eLessonForm.main_lesson
        }
        const index = tempVar.indexOf(item)
        var target = collect(tempVar).where('sequence', '<',item.sequence).sortByDesc('sequence').first()
        if (target) {
          const indexTarget = tempVar.indexOf(target)
          var temp = item.sequence
          item.sequence = target.sequence
          target.sequence = temp
          Object.assign(tempVar[indexTarget], target)
          if(type == 'materials_review' ){
            Object.assign(this.lesson_review.materials[index], item)
          }else if(type == 'materials_main' ){
            Object.assign(this.main_lesson.materials[index], item)
          }else if(type == "review_lessons"){
            Object.assign(this.eLessonForm.review_lesson[index], item)
          }else{
            Object.assign(this.eLessonForm.main_lesson[index], item)
          }
        }
      },
      getConditionUp (item,type) {
        let min_sequence = ''
        if(type == "materials_review"){
          min_sequence = collect(this.lesson_review.materials).min('sequence')
        }else if( type == "materials_main"){
          min_sequence = collect(this.main_lesson.materials).min('sequence')
        }else if(type == "review_lessons"){
          min_sequence = collect(this.eLessonForm.review_lesson).min('sequence')
        }else{
          min_sequence = collect(this.eLessonForm.main_lesson).min('sequence')
        }
        if (item.sequence == min_sequence) {
          return true
        }
      },
      getConditionDown (item,type) {
        let max_sequence = ''
        if(type == "materials_review"){
          max_sequence = collect(this.lesson_review.materials).max('sequence')
        }else if( type == "materials_main"){
          max_sequence = collect(this.main_lesson.materials).max('sequence')
        }else if(type == "review_lessons"){
          max_sequence = collect(this.eLessonForm.review_lesson).max('sequence')
        }else{
          max_sequence = collect(this.eLessonForm.main_lesson).max('sequence')
        }
        if (item.sequence == max_sequence) {
          return true
        }
      },
      getLevelName (item) {
        var level = collect(this.level).where('id', item.level).first().code
        return level
      },
      saveToReview () {
        this.$validator.validateAll('formReviewLesson').then(() => {
          if (this.$validator.errors.items.length > 0) {
            this.$validator.validateAll('formReviewLesson')
            console.log('Error some field empty.')
            this.snack = true
            this.snackColor = 'error'
            this.snackText = this.$validator.errors.items[0].msg
          } else {
            var truet = collect(this.lesson_review.materials).where('select', true)

            this.snack = false
            var data = {}
            data.template_id = this.eLessonForm.id
            data.instruction = this.lesson_review.instruction
            data.title = this.lesson_review.title
            data.tags = this.lesson_review.tags
            data.level_id = (this.eLessonForm.level_id) ? this.eLessonForm.level_id : this.eLessonForm.level
            data.topic_id = (this.lesson_review.topic_id) ? this.lesson_review.topic_id : this.lesson_review.topic
            data.worksheet_id = (this.lesson_review.worksheet.id) ? this.lesson_review.worksheet.id : this.lesson_review.worksheet
            data.materials = this.lesson_review.materials

            if (this.editedIndexReview > -1) {
              this.$axios
                .patch('e-lesson/review/' + this.lesson_review.id, data)
                .then(response => {
                  Object.assign(this.eLessonForm.review_lesson[this.editedIndexReview], response.data.data)
                  this.$store.dispatch('template/getTemplate')
                  this.btnLoading = false
                  this.dialog2 = false
                  this.$toast('Review Lesson are updated', {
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
            } else {
              this.$axios
                .post('e-lesson/review', data)
                .then(response => {
                  if (!this.eLessonForm.review_lesson) {
                    this.eLessonForm.review_lesson = []
                  }
                  this.eLessonForm.review_lesson.push(response.data.data)
                  this.$store.dispatch('template/getTemplate')
                  this.dialog2 = false
                  this.$toast('Review Lesson are created', {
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
                  this.btnLoading = false
                })
                .catch(err => {
                  console.log('error')
                  console.log(err)
                })
                .finally(() => {

                })
            }
            this.reviewItem.push(this.lesson_review)
            //send to backend API

          }
        })
      },
      saveToMain () {
        this.$validator.validateAll('formMainLesson').then(() => {
          if (this.$validator.errors.items.length > 0) {
            this.$validator.validateAll('formMainLesson')
            console.log('Error some field empty.')
            this.snack2 = true
            this.snackColor2 = 'error'
            this.snackText2 = this.$validator.errors.items[0].msg
          } else {

            this.snack = false
            var data = {}
            data.template_id = this.eLessonForm.id
            data.main_instruction = this.main_lesson.main_instruction
            data.title = this.main_lesson.title
            if(this.topical||this.activeRevision){
              data.enable_passcode = this.main_lesson.enable_passcode
              data.passcode = this.main_lesson.passcode
            }
            data.tags = this.main_lesson.tags
            data.level_id = (this.eLessonForm.level_id) ? this.eLessonForm.level_id : this.eLessonForm.level
            data.term = this.eLessonForm.term
            data.materials = this.main_lesson.materials
            data.conclusion = this.main_lesson.conclusion
            data.homework = (this.main_lesson.homework) ? 1 : 0
            data.topic_id = (this.main_lesson.topic_id) ? this.main_lesson.topic_id : this.main_lesson.topic
            data.worksheet_id = (this.main_lesson.worksheet.id) ? this.main_lesson.worksheet.id : this.main_lesson.worksheet

            if (this.editedIndexMain > -1) {
              this.$axios
                .patch('e-lesson/main/' + this.main_lesson.id, data)
                .then(response => {
                  Object.assign(this.eLessonForm.main_lesson[this.editedIndexMain], response.data.data)
                  this.$store.dispatch('template/getTemplate')
                  this.btnLoading = false
                  this.dialog3 = false
                  this.$toast('Main Lesson are updated', {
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
                  this.$setLaravelValidationErrorsFromResponse(err.response.data)
                })
                .finally(() => {

                })
            } else {
              this.$axios
                .post('e-lesson/main', data)
                .then(response => {
                  if (!this.eLessonForm.main_lesson) {
                    this.eLessonForm.main_lesson = []
                  }
                  this.eLessonForm.main_lesson.push(response.data.data)
                  this.$store.dispatch('template/getTemplate')
                  this.btnLoading = false
                  this.$toast('Main Lesson are created', {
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
                  this.dialog3 = false
                })
                .catch(err => {
                  console.log('error')
                  console.log(err.response.data)
                  this.$setLaravelValidationErrorsFromResponse(err.response.data)
                  this.$toast('Something wrong please check the form again', {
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
                .finally(() => {

                })
            }

          }
        })
      },
      deleteItemMain (item) {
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
              .delete('e-lesson/main/' + item.id)
              .then(() => {
                const index = this.eLessonForm.main_lesson.indexOf(item)
                this.eLessonForm.main_lesson.splice(index, 1)

                this.$toast('Main Lesson are Deleted', {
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
                this.resetMain()
              })
              .catch(() => {
                console.log('error')
                console.log(err)
              })
              .finally(() => {
              })
          }
        })
      },
      deleteItemReview (item) {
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
              .delete('e-lesson/review/' + item.id)
              .then(() => {
                const index = this.eLessonForm.review_lesson.indexOf(item)
                this.eLessonForm.review_lesson.splice(index, 1)
                this.$toast('Review Lesson are Deleted', {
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
                this.resetReview()
              })
              .catch(() => {
                console.log(err)
              })
              .finally(() => {

              })
          }
        })
      },
      continueLesson () {
        this.$validator.validateAll('formYear').then(() => {
          if (this.$validator.errors.items.length > 0) {
            this.$validator.validateAll('formYear')
            console.log('Error some field empty.')
            this.editable = false
          } else {
            
            if(this.topical){
              this.eLessonForm.term = "-"
              this.eLessonForm.topical = true
              this.eLessonForm.active_revision = false
            }else if(this.activeRevision){
              this.eLessonForm.term = "-"
              this.eLessonForm.topical = false
              this.eLessonForm.active_revision = true
            }
            this.editable = true
            this.step1Editable = false
            //send to backend Api
            this.btnLoading = true
            if (this.editedIndex > -1) {
              this.$axios
                .patch('e-lesson/template/' + this.$data.eLessonForm.id, this.$data.eLessonForm)
                .then((response) => {
                  this.$store.dispatch('template-limits/manualUpdate', response.data)
                  this.$toast('Template are updated', {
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
                  this.btnLoading = false
                  this.e6 = 2
                })
                .catch(err => {
                  console.log('error')
                  console.log(err.response.data.error)
                  this.e6 = 1
                  // this.$toast(err.response.data.error, {
                  //   position: 'bottom-right',
                  //   type: 'error',
                  //   timeout: 3000,
                  //   closeOnClick: true,
                  //   pauseOnFocusLoss: true,
                  //   pauseOnHover: true,
                  //   draggable: true,
                  //   draggablePercent: 0.6,
                  //   hideCloseButton: false,
                  //   hideProgressBar: false,
                  //   icon: true
                  // })
                })
                .finally(() => {
                  // this.$store.dispatch('template/getTemplate')
                })
            } else {
              this.$axios
                .post('e-lesson/template', this.$data.eLessonForm)
                .then((response) => {
                  this.$store.dispatch('template-limits/manualStore', response.data)
                  this.eLessonForm = response.data.data
                  this.e6 = 2
                  this.$toast('New template are created', {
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
                  this.e6 = 1
                  this.$toast(err.response.data.error, {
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
                .finally(() => {
                  // this.$store.dispatch('template/getTemplate')
                })
            }

          }
        })
      },
      publishItem () {
        this.$validator.validateAll('formYear').then(() => {
          if (this.$validator.errors.items.length > 0) {
            this.$validator.validateAll('formYear')
            console.log('Error some field empty.')
            this.snack2 = true
            this.snackColor2 = 'error'
            this.snackText2 = this.$validator.errors.items[0].msg
          } else {
            this.editable = true
            //send to backend Api
            this.eLessonForm.published = 1
            if(this.eLessonForm.topical_label === "Yes"){
              this.eLessonForm.topical = true
            }
            this.$axios.patch('e-lesson/template/' + this.$data.eLessonForm.id, this.$data.eLessonForm)
              .then((response) => {
                this.$store.dispatch('template-limits/manualUpdate', response.data)
                this.btnLoading = false
              })
              .catch(err => {
                console.log('error')
                console.log(err)
              })
              .finally(() => {
                this.$toast('Template is published.', {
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
                this.dialog = false
                this.$store.dispatch('template/getTemplate')
              })
          }
        })

      },
      editItemReview (item) {
        this.editedIndexReview = this.eLessonForm.review_lesson.indexOf(item)
        this.lesson_review = objectAssignDeep({}, item)
        this.retrieveWorksheet('lesson')
        this.$validator.reset()
        this.dialog2 = true
      },
      editItemMain (item) {
        this.editedIndexMain = this.eLessonForm.main_lesson.indexOf(item)
        this.main_lesson = objectAssignDeep({}, item)
        if(this.main_lesson.conclusion){
          this.conclusion_options.push({
            value : this.main_lesson.conclusion,
            disabled : true
          });
        }
        this.retrieveWorksheet('main')
        this.$validator.reset()
        this.dialog3 = true
      },
      editItem (item) {
       
        if(item.topical_label === "Yes"){
          this.topical = true
        }else
        if(item.active_revision_label === "Yes"){
          this.activeRevision = true
        }else{
          this.lesson = true
        }
        this.$store.dispatch('isLoading', true)
        this.editedIndex = this.template.indexOf(item)
        this.$validator.reset()
        this.editable = true
        this.levelField = true
        this.tabLoading = true
        this.disableTab = true
        this.$axios.get('e-lesson/template/' + item.id)
          .then((response) => {
            this.eLessonForm = objectAssignDeep({}, response.data.data)
            let main_squence = collect(this.eLessonForm.main_lesson).where("sequence","!==",0).all()
            let rest_main = collect(this.eLessonForm.main_lesson).where("sequence",0).sortBy("id").all()
            let review_sequence = collect(this.eLessonForm.review_lesson).where("sequence","!==",0).all()
            let rest_review = collect(this.eLessonForm.review_lesson).where("sequence",0).sortBy("id").all()

            let main_combine = collect(main_squence).merge(rest_main).all()
            if(rest_main.length > 0){
              collect(main_combine).each((item,index) => {
                item.sequence = index+1
              });
              this.eLessonForm.main_lesson = main_combine
              //send to sequence api
              main_combine = collect(main_combine).map(item => {
                let data = {}
                data.worksheet_id = item.id
                data.sequence = item.sequence
                return data
              }).all()

              this.updateSequenceApi("main",this.eLessonForm.id,main_combine)
            }

            let review_combine = collect(review_sequence).merge(rest_review).all()
            if(rest_review.length > 0){
              collect(review_combine).each((item,index) => {
                item.sequence = index+1
              });
              this.eLessonForm.review_lesson = review_combine
              //send to sequence api
              review_combine = collect(review_combine).map(item => {
                let data = {}
                data.worksheet_id = item.id
                data.sequence = item.sequence
                return data
              }).all()
              this.updateSequenceApi("review",this.eLessonForm.id,review_combine)
            }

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
              .delete('e-lesson/template/' + item.id)
              .then((response) => {
                this.$store.dispatch('template-limits/manualDestroy', response.data)
                // var index = this.template.indexOf(item)
                // this.template.splice(index, 1)
                this.$toast('Template are deleted', {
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
                this.resetAll()
              })
              .catch(() => {
                console.log('error')
                console.log(err)
              })
              .finally(() => {

              })
          }
        })
      },
      updateStatus (item, status) {
        var state = 'publish'
        if (status == false) {
          state = 'unpublish'
        }
        this.$swal({
          title: 'Are you sure?',
          text: 'you will ' + state + ' this template!',
          type: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes!',
          cancelButtonText: 'No!',
          reverseButtons: true,
        }).then((result) => {
          if (result.value) {
            this.$store.dispatch('isLoading', true)
            this.$axios.patch('e-lesson/template/' + item.id, { published: status, type: 'only-status', topical:item.topical })
              .then((response) => {
                var index = this.template.indexOf(item)
                this.template[index].published = response.data.data.published

                this.$toast('Template has been ' + state + ' successfully', {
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
              .catch((err) => {
                console.log('error')
                console.log(err)
                this.$store.dispatch('isLoading', false)
              }).finally(() => {
              this.$store.dispatch('isLoading', false)

            })
          }
        })
      },
      saveSequence(type){
        let sequence = ""
        if(type == "main"){
          sequence = collect(this.eLessonForm.main_lesson).map( item => {
            let data = {}
            data.worksheet_id = item.worksheet_id
            data.sequence = item.sequence
            return data
          }).all()
        }else{
          sequence = collect(this.eLessonForm.review_lesson).map( item => {
            let data = {}
            data.worksheet_id = item.worksheet_id
            data.sequence = item.sequence
            return data
          }).all()
        }
        this.updateSequenceApi(type,this.eLessonForm.id,sequence,true)
      },
      updateSequenceApi(type,template_id,item,button=false){
        let req_type ="";
        if(type == "main"){
          req_type = "main"
        }else{
          req_type = "review"
        }
        this.$axios.patch('e-lesson/'+req_type+'/sequence/' + template_id, item)
        .then((response) => {
          if(button == true){
            this.$toast('Sequence updated successfully', {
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
        })
        .catch((err) => {
          console.log('error')
          console.log(err)
          this.$store.dispatch('isLoading', false)
        })
      },
    },
    head () {
      return {
        title: 'Templates',
      }
    },
  }
</script>
