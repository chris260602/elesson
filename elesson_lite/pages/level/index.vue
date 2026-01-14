<template>
    <v-container>
        <v-card>
            <v-card-title>
                Level
                <span class="layout justify-end">
                    <v-text-field
                        v-model="searchLevel"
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
                <v-data-table :items="level" :headers="headers" :search="searchLevel">
                    <template v-slot:item.option="{ item }">
                        <v-icon small @click="openItem(item)">mdi-eye</v-icon>
                    </template>
                </v-data-table>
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
            searchLevel: "",
            form: {
                password: ""
            },
            defaultForm: {
                password: ""
            }
        };
    },
    mounted() {
        this.$store.dispatch("level/getLevel");
    },
    computed: {
        headers() {
            return [
                {
                    text: "Code",
                    align: "left",
                    sortable: false,
                    value: "code"
                },
                { text: "Level", value: "name", sortable: false },
                { text: "Option", value: "option", sortable: false }
            ];
        },
        level() {
            return this.$store.getters["level/level"];
        }
    },
    methods: {
        close() {
            this.dialog = false;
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