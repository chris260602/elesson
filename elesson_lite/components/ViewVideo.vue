<template>
    <v-dialog v-model="$attrs.dialog" width="680" persistent>
        <v-card color="px-5 pb-10">
            <v-card-title>
                <span class="layout justify-end"><v-icon @click="closeVideo()">mdi-close</v-icon></span>
            </v-card-title>
            <template v-if="$attrs.stillLoad">
                <v-sheet  class="d-flex justify-center align-center" height="600px">
                <v-progress-circular
                    indeterminate
                    color="primary"
                ></v-progress-circular>
                </v-sheet>
            </template>
            <template v-else>
                <div class = "video">
                <video-player  class="vjs-custom-skin layout justify-center"
                    ref="videoPlayer"
                    :options="this.$attrs.source_url"
                    :playsinline="false"
                    customEventName="customstatechangedeventname"
                    width="300px"
                    @play="onPlayerPlay($event)"
                    @pause="onPlayerPause($event)"
                    @ended="onPlayerEnded($event)"
                    @playing="onPlayerPlaying($event)"
                    @loadeddata="onPlayerLoadeddata($event)"
                    @timeupdate="onPlayerTimeupdate($event)"
                    @canplay="onPlayerCanplay($event)"
                    @canplaythrough="onPlayerCanplaythrough($event)"
                    @statechanged="playerStateChanged($event)"
                    @ready="playerReadied">
                </video-player>
                </div>
            </template>
        </v-card>
    </v-dialog>
</template>
<script>
import { videoPlayer } from 'vue-video-player';
import 'video.js/dist/video-js.css';


export default {
    name:"ViewVideo",
    components:{
      videoPlayer
    },
    data(){
        return{
           
        }
    },
    mounted(){
        setTimeout(()=>{
            const video = document.querySelector('.video')
            if(video){
                video.addEventListener('contextmenu', function(event) {
                event.preventDefault();
                }, true); 
            }
        },500)
    },
    methods:{
        onPlayerPlay(player) {
        // console.log('player play!', player)
        
        },
        onPlayerPause(player) {
            console.log('player pause!', player)
        },
        onPlayerEnded(player) {
            // console.log('player ended!', player)
        },
        onPlayerLoadeddata(player) {
            this.$refs.videoPlayer.options.muted = false;
            console.log('player Loadeddata!', player)
        },
        onPlayerWaiting(player) {
            // console.log('player Waiting!', player)
        },
        onPlayerPlaying(player) {
            // console.log('player Playing!', player)
        },
        onPlayerTimeupdate(player) {
            // console.log('player Timeupdate!', player.currentTime())
        },
        onPlayerCanplay(player) {
            // console.log('player Canplay!', player)
        },
        onPlayerCanplaythrough(player) {
            // console.log('player Canplaythrough!', player)
        },
        // or listen state event
        playerStateChanged(playerCurrentState) {
            console.log('player current update state', playerCurrentState)
        },
        // player is ready
        playerReadied(player) {
            // seek to 10s
            console.log('example player 1 readied', player)
            player.currentTime(0)
            // console.log('example 01: the player is readied', player)
        },
        closeVideo(){
            this.$refs.videoPlayer.options.pause = true;
            this.$refs.videoPlayer.options.muted = true;
            this.$emit('close-video')
        }
    }
}
</script>