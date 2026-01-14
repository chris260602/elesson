<template>
<ValidationProvider v-slot="{ errors }" :rules="rules" :name="$attrs.label" :ref="$attrs.refferal" :vid="$attrs.vid">
    <v-text-field
        :light="$attrs.light"
        v-model="innerValue"
        :disabled="$attrs.disable_field"
        :color="$attrs.color"
        :error-messages="errors"
        :type="$attrs.type"
        :label="$attrs.label"
        :prepend-icon="$attrs.icon"
        @input="(e)=>$emit('input',e)"
        :readonly="$attrs.readonly"
    />
</ValidationProvider>
</template>
<script>
import { ValidationProvider } from 'vee-validate';

export default {
    name: 'vTextFieldValidate',
    components: {
        ValidationProvider
    },
    props: {
        rules: {
            type: [Object, String],
            default: "",
        },
        // must be included in props
        value: {
            type: null,
        },
    },
    data: () => ({
        innerValue: "",
    }),
    created() {
        if (this.value) {
            this.innerValue = this.value;
        }
        // console.log(this.$attrs)
    },
    watch: {
        // Handles internal model changes.
        innerValue(newVal) {
            this.$emit("input", newVal);
        },
        // Handles external model changes.
        value(newVal) {
            this.innerValue = newVal;
        },
    },
    methods: {

    },
};
</script>
