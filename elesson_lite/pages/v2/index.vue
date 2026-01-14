<template>
    <div id="Dashboard-page">

    </div>
</template>
<script>


export default {
  layout: "dashboard",
  methods: {
    initialize(refresh = false) {
      if (this.worksheet.length === 0 || refresh || this.paginateLoad) {
        this.$store.dispatch('worksheet-limits/initialize', {refresh})
      } else {
        this.$store.dispatch('isLoading', false)
      }
    },
  },
};
</script>
