<template>
    <v-container>
        <v-card>
        <v-card-title>Topic
                <span class="layout justify-end">
                    <v-text-field
                        v-model="searchTopic"
                        class="col-3"
                        append-icon="mdi-search"
                        label="Search"
                        single-line
                        hide-details
                    ></v-text-field>
                <v-btn color="primary" class="mt-4" :loading.sync="isLoading" @click="addTopic()">New Topic</v-btn>
                </span>
            </v-card-title>
            <v-divider></v-divider>
            <v-card-text>
               <v-data-table
                    :headers="headers"
                    :items="topics"
                    :loading.sync="isLoading"
                    loading-text="Loading... Please wait"
                    :search="searchTopic">
                    <template v-slot:item.available_level="{ item }">
                        {{ sortLevel(item.available_level) }}
                    </template>
                    <template v-slot:item.option="{ item }">
                    <v-icon small @click="deleteItem(item)">mdi-delete</v-icon>
                    <v-icon small @click="editItem(item)">mdi-pencil</v-icon>
                    </template>
               </v-data-table>
               <!-- dialog -->
               <v-dialog v-model="dialog" width="700">
                   <v-card >
                       <v-card-title>
                            {{ formTitle }}
                       </v-card-title>
                       <v-divider></v-divider>
                       <v-card-text>
                           <v-row>
                               <v-col class="mt-4 col-4">
                                   <span class="font-weight-black layout justify-start subtitle-1">Topic Name :</span>
                               </v-col>
                               <v-col>
                                <v-text-field
                                v-model="form.name"
                                solo
                                v-validate="'required'"
                                :error-messages="errors.collect('name')"
                                data-vv-name="name"
                                >
                                </v-text-field>
                               </v-col>
                           </v-row>
                           <v-row>
                               <v-col class="mt-1 col-4">
                                   <span class="font-weight-black layout justify-start subtitle-1">Level :</span>
                               </v-col>
                               <v-row class="ml-3">
                                <v-checkbox  v-for="(item,index) in level"
                                    v-model="form.available_level"
                                    :key="`level`+index"
                                    :label="item.code"
                                    :value="item.code"
                                    multiple
                                ></v-checkbox>
                               </v-row>
                           </v-row>
                       </v-card-text>
                       <v-divider></v-divider>
                       <v-card-actions class="layout justify-end py-3">
                           <v-btn color="primary" class="text-right" @click="submit()"> Save</v-btn>
                           <v-btn color="error" class="text-right" @click="close()"> Close</v-btn>
                        </v-card-actions>
                   </v-card>
                   <v-snackbar v-model="snack" :timeout="3000" :color="snackColor">
                                {{ snackText }}
                        <v-btn text @click="snack = false">Close</v-btn>
                    </v-snackbar>
               </v-dialog>
               <!-- end dialog -->
            </v-card-text>
        </v-card>
    </v-container>
</template>
<script>
import { Validator } from "vee-validate";
import { collect } from "collect.js";

export default {
    layout: 'dashboard',
    middleware : ['isStudent','AclLevel1'],
    data(){
        return{
            searchTopic:"",
            snack: false,
            snackColor: "",
            snackText: "",
            dialog:false,
            editedIndex:-1,
            form:{
                name:"",
                available_level:[]
            },
            defaultForm:{
                name:"",
                available_level:[]
            }
        }
    },
    created(){
        this.$store.dispatch('isLoading', true);
        this.$store.dispatch("level/getLevel");
    },
    methods:{
        close(){
            this.dialog = false;
            this.$validator.reset();
        },
        reset(){
            this.$validator.reset();
            Object.assign(this.form,this.defaultForm);
        },
        addTopic(){
            this.editedIndex=-1;
            this.dialog = true;
            this.$validator.reset();
            this.reset()
        },
        deleteItem(item){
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
                          .delete("topic/" + item.id)
                          .then(() => {
                              this.reset();
                              this.$store.dispatch("topic/getTopic");
                              console.log(item.id);
                          })
                          .catch(() => {
                              console.log("error");
                              console.log(err);
                          })
                          .finally(() => {
                              this.$toast('Topic are deleted', {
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
        editItem(item){
            this.editedIndex = this.topics.indexOf(item);
            this.dialog = true;
            this.$validator.reset();
            this.form = Object.assign({}, item);
        },
        sortLevel(item){
            var sort = collect(item).sort().join();
            
            return sort;
        },
        submit(){
            this.$validator.validateAll().then(() => {
                if (this.$validator.errors.items.length > 0) {
                    this.$validator.validateAll();
                    console.log("Error some field empty.");
                    this.snack2 = true;
                    this.snackColor2 = "error";
                    this.snackText2 = this.$validator.errors.items[0].msg;
                } else {
                     if (collect(this.form.available_level).isEmpty()){
                            console.log("Error some field empty.");
                            this.snack = true;
                            this.snackColor = "error";
                            this.snackText = "Please select the level.";
                            return
                     }else{
                         
                         this.form.available_level = collect(this.form.available_level).implode(',');
                         if(this.editedIndex > -1){
                            this.$axios
                              .patch("topic/"+this.form.id, this.form)
                              .then(response => {
                                  
                                  this.btnLoading = false;
                                  this.dialog=false;
                                  this.$toast('Topic are updated', {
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
                                  this.$setLaravelValidationErrorsFromResponse(err.response.data);
                              })
                              .finally(() => {
                                  this.$store.dispatch("topic/getTopic");
                              });
                        }else{
                            this.$axios
                              .post("topic", this.form)
                              .then(response => {
                                  this.$store.dispatch("topic/getTopic");
                                  this.btnLoading = false;
                                  this.$toast('New topic are created', {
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
                                  this.dialog=false;
                              })
                              .catch(err => {
                                  console.log("error");
                                  console.log(err);
                                  this.$setLaravelValidationErrorsFromResponse(err.response.data);
                              })
                              .finally(() => {

                              });
                        }
                     }
                    
                }
            })
        }
    },
    mounted(){
        this.$store.dispatch("topic/getTopic");
    },
    computed:{
        headers(){
            return [
                {
                    text: "Topic Name",
                    align: "left",
                    sortable: false,
                    value: "name"
                },
                { text: "Level", value: "available_level", sortable: false },
                { text: "Option", value: "option", sortable: false }
            ]
        },
        topics(){
            return this.$store.getters["topic/topic"];
        },
        level(){
            return this.$store.getters["level/level"];
        },
        isLoading: {
            get: function () {
                return this.$store.getters['isLoading'];
            },
            set: function () {

            }
        },
        formTitle() {
            return this.editedIndex === -1
                ? "Add New Topic"
                : "Edit Topic";
        },
    }
}
</script>