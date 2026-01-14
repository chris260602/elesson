<template>
<ValidationProvider v-slot="{ errors }" :rules="rules" :name="$attrs.label">
    <v-select
        v-model="innerValue"
        :class="$attrs.add_class"
        :color="$attrs.color_field"
        :error-messages="errors"
        :items="$attrs.items"
        :label="$attrs.label"
        :item-text="$attrs.item_text"
        :item-value="$attrs.item_value"
        :solo="$attrs.solo_field"
        :outlined="$attrs.outlined_field"
        :dense="$attrs.dense_field"
        :multiple="$attrs.multiple_mode"
        :small-chips="$attrs.small_chips"
        :disabled="$attrs.disable_field"
        @change="(e)=>$emit('change',e)"
        :readonly="$attrs.readonly"
    ></v-select>
</ValidationProvider>
</template>
<script>
import { ValidationProvider } from 'vee-validate';

export default {
    name: 'vSelectValidate',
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
        seeThis() {
            console.log(this.$attrs);
        },
    },
};
</script>
