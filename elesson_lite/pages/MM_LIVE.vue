<template>
  <v-container>
    <v-card>
      <v-card-title class="d-flex align-center">
                <span class="mb-2">
                MM LIVE Classroom
                </span>
        <v-btn
          text
          icon
          :small="$vuetify.breakpoint.smAndDown"
          color="primary"
          @click="initialize(true)"
        >
          <v-icon>mdi-cached</v-icon>
        </v-btn>
      </v-card-title>
      <v-card-text>
        <v-data-table
          :headers="headers"
          :items="items"
        >
          <template v-slot:top>
            <v-dialog
              v-model="dialog"
              max-width="500px"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                  v-if="!$auth.user.child_id"
                  color="primary"
                  dark
                  class="mb-2"
                  v-bind="attrs"
                  v-on="on"
                >
                  New online class
                </v-btn>
              </template>
              <v-card>
                <v-card-title>
                  <span class="text-h5">New E-Learning</span>
                </v-card-title>
                
                <v-card-text>
                  <v-container>
                    <ValidationObserver ref="form">
                    <v-row class="mt-4">
                        <ValidationProvider rules="required" v-slot="{ errors }" name="title">
                          <v-col
                          cols="12"
                          class="py-0 my-0"
                          >
                            <v-text-field
                                v-model="editedItem.title"
                                label="Title"
                                outlined
                                :error-messages="errors"
                            ></v-text-field>
                          </v-col>
                        </ValidationProvider>
                        <ValidationProvider rules="required" v-slot="{ errors }" name="classes">
                          <v-col
                          cols="12"
                          class="py-0 my-0"
                          >
                            <v-autocomplete
                              v-model="editedItem.class"
                              :items="classes"
                              outlined
                              item-text="class_id"
                              item-value="class_id"
                              label="Classes"
                              :error-messages="errors"
                            ></v-autocomplete>
                          </v-col>
                        </ValidationProvider>
                        <ValidationProvider rules="required" v-slot="{ errors }" name="server">
                          <v-col
                            cols="12"
                            class="py-0 my-0"
                          >
                            <v-select
                              v-model="editedItem.server"
                              label="Server"
                              :error-messages="errors"
                              :items="[{value:'server 3',label:'Server 3'},{value:'server backup',label:'Backup Server 3'}]"
                              item-value="value"
                              item-text="label"
                              outlined
                              >
                            </v-select>
                          </v-col>
                        </ValidationProvider>
                      </v-row>
                    </ValidationObserver>
                  </v-container>
                </v-card-text>

                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn
                    color="blue darken-1"
                    text
                    @click="close"
                  >
                    Cancel
                  </v-btn>
                  <v-btn
                    color="blue darken-1"
                    text
                    @click="save"
                  >
                    Submit
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-dialog>
            <v-snackbar v-model="snack" :timeout="3000" :color="snackColor">
              {{ snackText }}
              <v-btn text @click="snack = false">Close</v-btn>
            </v-snackbar>
          </template>
          <template v-slot:item.server="{item}">
            <div>
              {{ucfirst(item.server)}}
            </div>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn color="primary" small @click="join(item)">
              Join
            </v-btn>
            <v-btn v-if="!$store.state.auth.user.child_id" color="error" small @click="destroy(item)">
              Delete
            </v-btn>
          </template>
          <template v-slot:no-data>
            <v-btn
              color="primary"
              @click="initialize"
            >
              Reset
            </v-btn>
          </template>
        </v-data-table>
      </v-card-text>
    </v-card>
    <div class="mt-12 d-flex justify-center">
      <div class="font-weight-bold"><h2>MM LIVE (Learning with Integrated Vizualizer Enhanced) is only available for Online Classes only</h2></div>
    </div>
  </v-container>
</template>
<script>
import { ValidationProvider } from 'vee-validate'
import { ValidationObserver } from 'vee-validate'

export default {
  layout: 'dashboard',
  components:{
    ValidationProvider,
    ValidationObserver
  },
  data: () => ({
    dialog: false,
    dialogDelete: false,
    headers: [
      {
        text: 'Class',
        align: 'start',
        sortable: false,
        value: 'class',
        width: '130px',
      },
      { text: 'Title', value: 'title' },
      { text: 'Server', value: 'server'},
      { text: 'Status', value: 'status' },
      { text: 'Created at', value: 'created_at' },
      { text: 'Actions', value: 'actions', width: '200px', sortable: false },
    ],
    items: [],
    editedIndex: -1,
    editedItem: {
      title : null,
      class: '',
      server: 'server 3'
    },
    defaultItem: {
      title : null,
      class: '',
      server: 'server 3'
    },
    snack: false,
    snackColor: '',
    snackText: '',
  }),

  computed: {
    formTitle () {
      return this.editedIndex === -1 ? 'New Item' : 'Edit Item'
    },
    classes() {
      return this.$store.getters["classes/getList"];
    }
  },

  watch: {
    dialog (val) {
      val || this.close()
    },
    dialogDelete (val) {
      val || this.closeDelete()
    },
  },

  created () {
    this.initialize()
  },

  methods: {
    initialize () {
      this.$store.dispatch("classes/initList");
      this.$store.dispatch('isLoading', true)
      this.$axios.get('elearning').then((resp) => {
        this.items = resp.data.data
        this.$store.dispatch('isLoading', false)
      })
    },

    editItem (item) {
      this.editedIndex = this.items.indexOf(item)
      this.editedItem = Object.assign({}, item)
      this.dialog = true
    },

    deleteItem (item) {
      this.editedIndex = this.items.indexOf(item)
      this.editedItem = Object.assign({}, item)
      this.dialogDelete = true
    },

    deleteItemConfirm () {
      this.items.splice(this.editedIndex, 1)
      this.closeDelete()
    },

    close () {
      this.dialog = false
      this.$refs.form.reset()
      this.$nextTick(() => {
        this.editedItem = Object.assign({}, this.defaultItem)
        this.editedIndex = -1
      })
    },

    closeDelete () {
      this.dialogDelete = false
      this.$nextTick(() => {
        this.editedItem = Object.assign({}, this.defaultItem)
        this.editedIndex = -1
      })
    },
    join(item){
      const token = this.$auth
        .getToken('local')
        .toString()
        .replace('Bearer ', '')
      window.open(item.url+'?token='+token);
    },
    destroy(item){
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
          this.$axios.delete('elearning/'+item.meeting_id).then(()=> {
            this.initialize();
            this.$toast('Deleted successfully', {
              position: 'top-right',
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
          });
        }
      });
    },
    isTeacher(){
      return false;
    },
    save () {
      this.$refs.form.validate().then((success)=>{
          if(!success){
            return
          }else{

          }
      })
      if(!this.editedItem.title){
        this.snack = true
        this.snackColor = 'error'
        this.snackText = 'Please check the required field that need to be fill.'
        return
      }

      if(!this.editedItem.class){
        this.snack = true
        this.snackColor = 'error'
        this.snackText = 'Please select a class'

        return
      }

      this.$store.dispatch('isLoading', true)

      if (this.editedIndex > -1) {
        Object.assign(this.items[this.editedIndex], this.editedItem)
      } else {
        this.$axios.post('elearning', this.editedItem).then(()=> {
          this.initialize();
        });
      }
      this.close()
    },
    ucfirst(item){
      if (!item) return ''
      item = item.toString()
      return item.charAt(0).toUpperCase() + item.slice(1)
    }
  },
}
</script>
