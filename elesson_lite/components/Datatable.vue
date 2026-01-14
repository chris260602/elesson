<template>
    <div id="datatable">
        <template>
            <v-data-table
                    :headers="headers"
                    :items="items_data"
                    sort-by="calories"
                    class="elevation-1"
                    :loading="isLoading"
                    loading-text="Loading... Please wait"
            >
                <template v-slot:top>
                    <v-toolbar flat color="white">
                        <v-toolbar-title></v-toolbar-title>
                        <v-btn text icon color="indigo lighten-2" :loading="isLoading" v-on:click="initialize()">
                            <v-icon>mdi-cached</v-icon>
                        </v-btn>
<!--                        <v-divider-->
<!--                                class="mx-4"-->
<!--                                inset-->
<!--                                vertical-->
<!--                        ></v-divider>-->
                        <div class="flex-grow-1"></div>
                        <v-dialog v-model="dialog" max-width="500px">
                            <template v-slot:activator="{ on }">
                                <v-btn color="indigo lighten-2" dark class="mb-2" v-on="on">New Item</v-btn>
                            </template>
                            <v-card>
                                <v-card-title>
                                    <span class="headline">{{ formTitle }}</span>
                                </v-card-title>

                                <v-card-text>
                                    <v-container>
                                        <v-row>
                                            <v-col cols="12" sm="12" md="12">
                                                <v-text-field v-model="editedItem.name" label="Name"
                                                              v-validate="'required'"
                                                              name="name"
                                                              :error-messages="errors.first('name')"
                                                ></v-text-field>
                                            </v-col>
                                        </v-row>
                                    </v-container>
                                </v-card-text>

                                <v-card-actions>
                                    <div class="flex-grow-1"></div>
                                    <v-btn color="indigo lighten-2" :loading="isLoading" text @click="close">Cancel</v-btn>
                                    <v-btn color="indigo lighten-2" :loading="isLoading" text @click="save">Save</v-btn>
                                </v-card-actions>
                            </v-card>
                        </v-dialog>
                    </v-toolbar>
                </template>
                <template v-slot:item.action="{ item }">
                    <v-icon
                            small
                            class="mr-2"
                            @click="editItem(item)"
                    >
                        edit
                    </v-icon>
                    <v-icon
                            v-if="item.cannot_be_deleted != 1"
                            small
                            @click="deleteItem(item)"
                    >
                        delete
                    </v-icon>
                </template>
                <template v-slot:no-data>
                    No data is available
                </template>
            </v-data-table>
        </template>
    </div>
</template>
<script>
    import {mapGetters} from 'vuex';

    export default {
            middleware: 'authenticated',
            name: 'mmb-datatable',
            props : ['referenceType'],
            components: {},
            data: () => ({
                items_datas: [],
                dialog: false,
                headers: [
                    { text: 'Name', value: 'name' },
                    { text: 'Actions', value: 'action', sortable: false },
                ],
                editedIndex: -1,
                editedItem: {
                    name: '',
                    type: '',
                    value: '',
                },
                defaultItem: {
                    name: '',
                    type: '',
                    value: '',
                },
            }),

            computed: {
                formTitle () {
                    return this.editedIndex === -1 ? 'New Item' : 'Edit Item'
                },
                items_data: {
                    get: function() {
                        return this.$store.getters['references/get_'+this.referenceType].value
                    },
                    set: function() {}
                },
                isLoading : {
                    get: function() {
                        return this.$store.getters['isLoading'];
                    },
                    set: function() {}
                },
            },

            watch: {
                dialog (val) {
                    val || this.close()
                }
            },

            mounted () {
                this.initialize();
            },

            created(){

            },

            methods: {
                initialize () {
                    this.$store.dispatch('references/initList', {type: this.referenceType, load: true});
                },

                editItem (item) {
                    this.editedIndex = this.items_data.indexOf(item)
                    this.editedItem = Object.assign({}, item)
                    this.dialog = true
                },

                deleteItem (item) {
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
                            this.$store.dispatch('isLoading', true);
                            this.$axios.delete('references/1?type='+this.referenceType+'&code='+item.code)
                              .then((response) => {
                                  this.$store.dispatch('isLoading', false);
                                  const index = this.items_data.indexOf(item)
                                  this.items_data.splice(index, 1)

                                  this.$toast('Reference deleted successfully', {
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
                              .catch((err) => {
                                  console.log(err);
                              }).finally(() => {
                                this.$store.dispatch('isLoading', false);
                            });
                        }
                    });
                },

                close () {
                    this.$validator.reset();
                    this.dialog = false;
                    setTimeout(() => {
                        this.editedItem = Object.assign({}, this.defaultItem)
                        this.editedIndex = -1
                    }, 300)
                },

                save () {
                    this.$validator.validate()
                      .then(() => {
                          if (this.$validator.errors.items.length > 0) {
                              this.$validator.validateAll();
                          } else {
                              if (this.editedIndex > -1) {
                                  this.editedItem.type = this.referenceType;
                                  this.editedItem.value = this.editedItem.name;
                                  this.$store.dispatch('isLoading', true);
                                  this.$axios.patch('references/1', this.editedItem)
                                    .then((response) => {
                                        Object.assign(this.items_data[this.editedIndex], this.editedItem)
                                        this.$store.dispatch('isLoading', false);

                                        this.$toast('Reference updated successfully', {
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
                                    .catch((err) => {
                                        console.log(err);
                                    }).finally(() =>{
                                      this.close()
                                  });
                              } else {
                                  this.editedItem.type = this.referenceType;
                                  this.editedItem.value = this.editedItem.name;
                                  this.$store.dispatch('isLoading', true);

                                  this.$axios.post('references?type='+this.referenceType, this.editedItem).then((response) =>{
                                      this.$store.dispatch('isLoading', false);

                                      let data = this.items_data;
                                      response.data.data.forEach(function(element) {
                                          data.push(element);
                                      });
                                      Object.assign(this.items_data, data);

                                      this.$toast('New References added successfully', {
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

                                  }).catch((err) => {
                                      console.log(err);
                                  }).finally(() =>{
                                      this.close()
                                  });

                              }
                          }
                      });
                },
            }

        }
</script>
