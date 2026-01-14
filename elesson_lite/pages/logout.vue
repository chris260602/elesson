<template>
  <div id="Dashboard-page">
    <v-container>

    </v-container>
  </div>
</template>
<style scoped>

</style>
<script>
window.onload = function () {
  window.localStorage.clear()
}
export default {
  mounted () {
    localStorage.clear()
    this.$auth.logout().then(() => {
      this.$store.dispatch('alertGlobal', {
        color: 'primary',
        text: 'You have logged out',
        border: 'bottom',
        trigger: true,
      })
      setInterval(() => {
        this.$store.dispatch('alertGlobal', {
          color: 'primary',
          text: 'You have logged out',
          border: 'bottom',
          trigger: false,
        })
      }, 4000)
      // this.$store.dispatch('isLoading', false)
    }).catch(() => {
    })
    this.$router.push('/login')
  }
}
</script>
