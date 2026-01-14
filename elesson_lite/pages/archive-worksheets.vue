<template>
    <v-container>
        <v-card >
        <archive-worksheets/>
        </v-card>
    </v-container>
</template>

<script>
import ArchiveWorksheets from '@/components/ArchiveWorksheets.vue'

export default {
    name:"Archive-Worksheets",
    middleware: ['isStudent','AclLevel2'],
    layout: 'dashboard',
    components:{
        ArchiveWorksheets
    }
}
</script>
