<template>
<v-dialog v-model="$attrs.dialog" persistent width="1100">
    <v-card >
         <v-card-title>
            <span class="layout justify-end"><v-icon @click="closeDialog()">mdi-close</v-icon></span>
        </v-card-title>
        <v-card-text >
            <template v-if="$attrs.stillLoad">
                <v-sheet  class="d-flex justify-center align-center" height="600px">
                <v-progress-circular
                    indeterminate
                    color="primary"
                ></v-progress-circular>
                </v-sheet>
            </template>
            <template v-else>
                <template v-if="$attrs.forbidden">
                <v-sheet  class="d-flex justify-center align-center" height="600px">
                    <span class="display-1">File Not Found</span>
                </v-sheet>
                </template>
                <template v-else>
                    <template v-if="$attrs.preview_type == 'graphics'">
                        <v-img :src="$attrs.file_source" :lazy-src="$attrs.file_source" contain/>
                    </template>
                    <template v-else>
                        <template v-if="$attrs.preview_type == 'pdf'">
                            <iframe :src="$attrs.file_source" width="1000px" height="800px" ref="myFrame" id="myFrame"></iframe>
                        </template>
                        <template v-else>
                            <VueDocPreview :value="$attrs.file_source" :type="'office'" />
                        </template>

                    </template>
                </template>
            </template>

        </v-card-text>
    </v-card>
</v-dialog>
</template>
<script>
import VueDocPreview from 'vue-doc-preview'

export default {
    name:"viewFile",
    components: {
        VueDocPreview
    },
    mounted(){
        // console.log(this.$attrs)
    },
    methods:{
        closeDialog(){
            this.$emit('close-dialog')
        }
    }
}
</script>