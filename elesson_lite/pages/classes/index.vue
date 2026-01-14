<template>
    <v-container>
        <v-card>
            <v-card-title>
                Classes
                <span class="layout justify-end">
                    <v-text-field
                        v-model="search"
                        class="col-3"
                        append-icon="mdi-search"
                        label="Search"
                        single-line
                        hide-details
                    ></v-text-field>
                </span>
            </v-card-title>
            <v-divider></v-divider>
            <v-card-text>
                <v-simple-table>
                    <template v-slot:default>
                        <thead>
                        <tr>
                            <th class="text-left">Name</th>
                            <th class="text-left">Tags</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr v-for="item in list" :key="item.class_id">
                            <td>{{ item.class_id }}</td>
                            <td><v-select
                                    v-model="item.tags"
                                    label="Please select the Tags"
                                    class="mr-2"
                                    :items="tags"
                                    item-text="name"
                                    item-value="code"
                                    v-validate="'required'"
                                    @change="updateTag(item)"
                                    :error-messages="errors.collect('tags')"
                                    data-vv-name="tags"
                            >
                            </v-select></td>
                        </tr>
                        </tbody>
                    </template>
                </v-simple-table>
            </v-card-text>
            <v-dialog v-model="dialog" width="400">
                <v-card>
                    <v-card-title>Level Details</v-card-title>
                    <v-divider></v-divider>
                    <v-card-text >
                        <v-row class="layout justify-center">
                            <v-col class="col-3">
                                <v-layout class="layout justify-start mt-4 subtitle-2">Level</v-layout>
                            </v-col>
                            <v-col class="col-8">
                                <v-text-field v-model="form.name" solo readonly></v-text-field>
                            </v-col>
                        </v-row>
                        <v-row class="layout justify-center">
                            <v-col class="col-3">
                                <v-layout class="layout justify-start mt-4 subtitle-2">Password</v-layout>
                            </v-col>
                            <v-col class="col-8">
                                <v-text-field v-model="form.password" solo readonly></v-text-field>
                            </v-col>
                        </v-row>
                    </v-card-text>
                    <v-divider></v-divider>
                    <v-card-actions class="layout justify-end">
                        <v-btn color="error" @click="close()">Close</v-btn>
                    </v-card-actions>
                </v-card>
            </v-dialog>
        </v-card>
    </v-container>
</template>
<script>
export default {
    layout: "dashboard",
    middleware: ["isStudent","AclLevel1"],
    data() {
        return {
            dialog: false,
            editedIndex: -1,
            search: "",
            tags: [
                {code:"SG",name:"Small Group"},
                {code:"R",name:"Regular"},
                {code:"F",name:"Fast"},
            ],
            form: {
                tag: ""
            },
            defaultForm: {
                tag: ""
            }
        };
    },
    mounted() {
        this.$store.dispatch('isLoading', true);
        this.$store.dispatch("classes/initList");
    },
    computed: {
        headers() {
            return [
                {
                    text: "Code",
                    align: "left",
                    sortable: false,
                    value: "class_id"
                },
                { text: "Tags", value: "tags"},
            ];
        },
        list() {
            return this.$store.getters["classes/getList"];
        }
    },
    methods: {
        close() {
            this.dialog = false;
        },
        updateTag(item){
            this.$store.dispatch('isLoading', true);
            this.$axios.patch('classes/'+item.id,{tags: item.tags}).finally(()=>{
                this.$store.dispatch('isLoading', false);
            });
        },
        reset() {
            Object.assign(this.form, this.defaultForm);
        },
        openItem(item) {
            this.dialog = true;
            this.editedIndex = this.level.indexOf(item);
            this.form = Object.assign({}, item);
        }
    }
};
</script>