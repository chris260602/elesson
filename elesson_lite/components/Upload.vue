<template>
    <div>
        <!-- 08 Jan 2024 : user want mov file can upload because alot of user using ipad -->
        <input type="file"
            ref="videoFile"
            style="display:none"
            @change="pickedFile($event,'videoSolution')"
            v-validate="'ext:mp4,mov,m4v,avi,mpg,mkv'"
            :error-messages="errors.collect('form.videos|Video')"
            data-vv-name="form.videos|Video"
            accept="video/*"
            data-vv-scope="video"
        />
        <input type="file"
            ref="writtenFile"
            style="display:none"
            @change="pickedFile($event,'writtenSolution')"
            v-validate="'required|ext:pdf,jpg,jpeg,png,pps'"
            :error-messages="errors.collect('form.graphics|Image')"
            data-vv-name="form.graphics|Image"
            accept="image/*,.pdf,.pps"
            data-vv-scope="written"
        />
        <input type="file"
            ref="imageFile"
            style="display:none"
            @change="pickedFile($event,'questionGraphic')"
            v-validate="'required|ext:jpg,jpeg,png'"
            :error-messages="errors.collect('form.graphics|Image')"
            data-vv-name="form.graphics|Image"
            accept="image/*"
            data-vv-scope="graphics"
        >
           
        <v-row>
            {{$attrs.label}}
            <v-card outlined class="my-3 d-flex align-center px-2" height="50" width="100%">
                <template v-if="$attrs.type === 'question_graphic'">
                    <v-row>
                        <v-col>
                            <v-progress-circular
                                v-if="graphicUploading"
                                :indeterminate="false"
                                :rotate="265"
                                :size="30"
                                :value="graphicPercentage"
                                :width="4"
                                class="mx-2"
                                color="success"
                            ><span class="caption">{{ graphicPercentage }}</span>
                            </v-progress-circular>
                            <template v-if="$attrs.item.question_graphic" >
                                <v-icon class="mr-1">mdi-file</v-icon>
                                <v-chip readonly  close
                                    @click="previewFile($attrs.item,$attrs.item.question_graphic,'questionGraphic')"
                                    @click:close="deleteFile($attrs.item.question_graphic,'questionGraphic')" 
                                    :loading="deleteGraphicLoading">
                                    {{$attrs.item.question_graphic}}
                                </v-chip>
                            </template>
                        </v-col>
                    </v-row>
                </template>
                <template v-if="$attrs.type === 'video_solution'">
                    <v-row>
                        <v-col>
                            <v-progress-circular
                                v-if="videoUploading"
                                :indeterminate="false"
                                :rotate="265"
                                :size="30"
                                :value="videoPercentage"
                                :width="4"
                                class="mx-2"
                                color="success"
                            ><span class="caption">{{ videoPercentage }}</span>
                            </v-progress-circular>
                            <template v-if="$attrs.item.video_solution" >
                                <v-icon class="mr-1">mdi-file</v-icon>
                                <v-chip readonly  close
                                    @click="previewFile($attrs.item,$attrs.item.video_solution,'videoSolution')"
                                    @click:close="deleteFile($attrs.item.video_solution,'videoSolution')" 
                                    :loading="deleteVideoLoading">
                                    {{$attrs.item.video_solution}}
                                </v-chip>
                            </template>
                        </v-col>
                    </v-row>
                </template>
                <template v-if="$attrs.type === 'written_solution'">
                    <v-row>
                        <v-col>
                            <v-progress-circular
                                v-if="writtenUploading"
                                :indeterminate="false"
                                :rotate="265"
                                :size="30"
                                :value="writtenPercentage"
                                :width="4"
                                class="mx-2"
                                color="success"
                            ><span class="caption">{{ writtenPercentage }}</span>
                            </v-progress-circular>
                            <template v-if="$attrs.item.written_solution" >
                                <v-icon class="mr-1">mdi-file</v-icon>
                                <v-chip readonly  close
                                    @click="previewFile($attrs.item,$attrs.item.written_solution,'writtenSolution')"
                                    @click:close="deleteFile($attrs.item.written_solution,'writtenSolution')" 
                                    :loading="deleteWrittenLoading">
                                    {{$attrs.item.written_solution}}
                                </v-chip>
                            </template>
                        </v-col>
                    </v-row>
                </template>
            </v-card>
        </v-row>
        <template v-if="preview_type == 'videos'">
            <view-video :forbidden="forbidden" :stillLoad="stillLoad" :source_url="playerOptions" :dialog="frameDialog" @close-video="closeVideo" />
        </template>
        <template v-else-if="$attrs.preview_type == 'pdf'">
            <iframe :src="$attrs.file_source" width="1000px" height="800px" ref="myFrame" id="myFrame"></iframe>
        </template>
        <template v-else>
            <view-file :forbidden="forbidden" :stillLoad="stillLoad" :preview_type="preview_type" :file_source="file_source" :dialog="frameDialog" @close-dialog="closeVideo"/>
        </template>
        <v-row class="justify-end mr-5">
            <template v-if="$attrs.type === 'question_graphic'">
                <v-btn class="mb-1" @click="addFile" color="success" :loading="graphicBtn||deleteGraphicLoading || $attrs.loading">
                    {{($attrs.item.question_graphic)?'Change File': 'Add File'}}
                </v-btn>
            </template>
            <template v-if="$attrs.type === 'video_solution'">
                <v-btn class="mb-1" @click="addFile" color="success" :loading="videoBtn||deleteVideoLoading">
                    {{($attrs.item.video_solution)?'Change File': 'Add File'}}
                </v-btn>
            </template>
            <template v-if="$attrs.type === 'written_solution'">
                <v-btn class="mb-1" @click="addFile" color="success" :loading="writtenBtn||deleteWrittenLoading">
                    {{($attrs.item.written_solution)?'Change File': 'Add File'}}
                </v-btn>
            </template>
        </v-row>
    </div>
</template>
<script>
import awsS3 from '~/plugins/s3.js'
import { ValidationObserver } from 'vee-validate'
import viewVideo from '@/components/ViewVideo';
import viewFile from '@/components/ViewFile';

export default {
    name: 'UploadComponent',
    components: { ValidationObserver, viewVideo, viewFile },
    data(){
        return{
            graphicUploading:false,
            graphicPercentage:0,
            videoUploading:false,
            videoPercentage:0,
            writtenUploading:false,
            writtenPercentage:0,
            deleteGraphicLoading:false,
            deleteVideoLoading:false,
            deleteWrittenLoading:false,
            graphicBtn:false,
            videoBtn:false,
            writtenBtn:false,
            stillLoad:false,
            preview_type:"",
            file_source:"",
            frameDialog:false,
            playerOptions: {
                muted: false,
                pause : false,
                language: 'en',
                height: '600',
                playbackRates: [0.7, 1.0, 1.5, 2.0],
                preload : 'auto',
                sources: [{
                    src: "",
                    type: 'video/mp4',
                }],
            },
            forbidden:null,
        }
    },
    mounted() {
    },
    methods: {
        addFile() {
            if (this.$attrs.type === "question_graphic") {
                this.$refs.imageFile.click();
            }
            if (this.$attrs.type === "video_solution") {
                this.$refs.videoFile.click();
            }
            if (this.$attrs.type === "written_solution") {
                this.$refs.writtenFile.click();
            }
        },
        pickedFile(e, type) {
            const file = e.target.files[0];
            // var data = this.getDetails(file.name)
            if (file) {
                // var ext = file.name.split('.').pop();
                if (type === "questionGraphic") {
                    //validation
                    this.$validator.reset()
                    this.$validator.validateAll('graphics').then(async() => {
                        // let w,h,ratio;
                        // let isImageValid=false;
                        // let code = this.$attrs['layout-code'];
                        // let newImage = new Image(); 
                        // newImage.src = URL.createObjectURL(file); 
                        // await new Promise (r => {newImage.onload = 
                        //     function () { 
                        //         w = newImage.width; 
                        //         h = newImage.height;
                        //         if(w > h){
                        //             ratio = Math.round(w/h);
                        //         }else{
                        //             ratio = Math.round(h/w);
                        //         }
                        //         r();
                        //     }}); 
                        //     if(code === 'A' && ratio === 3 && w <= 952 && h <= 326){
                        //         isImageValid = true;
                        //     }
                        //     else if(code === 'B' && ratio === 10 && w <= 952 && h <= 88){
                        //         isImageValid = true;
                        //     }
                        //     else if((code === 'C' || code === 'D') && ratio === 1 && w <= 342 && h <= 366){
                        //         isImageValid = true;
                        //     }
                        //     else if((code === 'E' || code === 'F') && ratio === 5 && w <= 952 && h <= 176){
                        //         isImageValid = true;
                        //     }
                        if (this.$validator.errors.items.length > 0) {
                            console.log('Error some field empty.')
                            this.$toast("File should be image:jpg,jpeg,png", {
                                position: 'bottom-right',
                                type: 'error',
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
                        } 
                        // else if(!isImageValid){
                        //     this.$toast("File resolution did not meet the requirements", {
                        //         position: 'bottom-right',
                        //         type: 'error',
                        //         timeout: 3000,
                        //         closeOnClick: true,
                        //         pauseOnFocusLoss: true,
                        //         pauseOnHover: true,
                        //         draggable: true,
                        //         draggablePercent: 0.6,
                        //         hideCloseButton: false,
                        //         hideProgressBar: false,
                        //         icon: true
                        //     });
                        //     this.$emit('update-loading', false);
                        // }
                        else {
                            this.graphicBtn = true
                            this.checkFile('/e-resource/revision-word-problems/' + this.$attrs.item.id + '/'+type+ '/', file);
                        }   
                    })
                }
                if (type === "videoSolution") {
                    //validation
                    this.$validator.reset()
                    this.$validator.validateAll('video').then(() => {
                        if (this.$validator.errors.items.length > 0) {
                            console.log('Error some field empty.')
                            this.$toast("File should be video:mp4,mov,m4v,avi,mpg,mkv", {
                                position: 'bottom-right',
                                type: 'error',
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
                        } else {
                            this.videoBtn = true
                            this.checkFile('/e-resource/revision-word-problems/' + this.$attrs.item.id + '/'+type+ '/', file);
                        }   
                    })
                }
                if (type === "writtenSolution") {
                    //validation
                    this.$validator.reset()
                    this.$validator.validateAll('written').then(() => {
                        if (this.$validator.errors.items.length > 0) {
                            console.log('Error some field empty.')
                            this.$toast("File should be Image,Pdf Or Ppt:jpg,jpeg,png,pdf,pps", {
                                position: 'bottom-right',
                                type: 'error',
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
                        } else {
                            this.writtenBtn = true
                            this.checkFile('/e-resource/revision-word-problems/' + this.$attrs.item.id + '/'+type+ '/', file);
                        }   
                    })
                }
            }
            e.target.value = "";
            this.$emit('update-loading', true);
        },
        checkFile(path, file) {
            let config = {
                Bucket: 'math-mavens',
                Key: process.env.AWS_ENV + path + file.name
            };

            if(this.$attrs.type === 'question_graphic' && this.$attrs.item.question_graphic !== null){
                this.onlyDeleteS3(path , this.$attrs.item.question_graphic)
            }
            if(this.$attrs.type === 'video_solution'){
                this.onlyDeleteS3(path , this.$attrs.item.video_solution)
            }
            if(this.$attrs.type === 'written_solution'){
                this.onlyDeleteS3(path , this.$attrs.item.written_solution)
            }
            const vm = this;
            awsS3.getObject(config, function (err, metadata) {
                if (metadata == null) {
                    vm.uploadS3(file, file.name, vm.$attrs.type , path);
                }
                else {
                    if(vm.$attrs.type === 'question_graphic'){
                        vm.graphicBtn = false
                    }
                    if(vm.$attrs.type === 'video_solution'){
                        vm.videoBtn = false
                    }
                    if(vm.$attrs.type === 'written_solution'){
                        vm.writtenBtn = false
                    }
                    vm.$toast("File already uploaded", {
                        position: 'bottom-right',
                        type: 'error',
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
                    vm.$emit('update-loading', false);
                }
            });
        },
        uploadS3(file, fileName, type, path) {
            var config = {
                Bucket: 'math-mavens',
                Key: process.env.AWS_ENV + path + fileName,
                Body: file,
                ACL: 'public-read'
            };
            var extention = fileName.split('.').pop().toLowerCase();
            switch (extention) {
                case 'pdf':
                    config.ContentType = 'application/pdf';
                    break;
                case 'jpeg':
                    config.ContentType = 'image/jpeg';
                    break;
                case 'jpg':
                    config.ContentType = 'image/jpg';
                    break;
                case 'gif':
                    config.ContentType = 'image/gif';
                    break;
                case 'bmp':
                    config.ContentType = 'image/bmp';
                    break;
                case 'svg':
                    config.ContentType = 'image/svg+xml';
                    break;
                case 'tiff':
                    config.ContentType = 'image/tiff';
                    break;
                case 'webp':
                    config.ContentType = 'image/webp';
                    break;
                case 'png':
                    config.ContentType = 'image/png';
                    break;
                case 'x-icon':
                    config.ContentType = 'image/x-icon';
                    break;
            }
            var status = this;
            var progressing = 0;
            awsS3.putObject(config).on('httpUploadProgress', function (progress) {
                progressing = Math.round((progress.loaded / progress.total) * 100);
                console.log(progressing);
                status.uploadpercentage(progressing, type, fileName);
            }).send(function (err, data) {
                console.log(err);
            });
        },
        async uploadpercentage(progressing, type, fileName) {
            if(this.$attrs.type === 'question_graphic'){
                this.graphicUploading = true
                this.graphicPercentage = progressing
            }
            if(this.$attrs.type === 'video_solution'){
                this.videoUploading = true
                this.videoPercentage = progressing
            }
            if(this.$attrs.type === 'written_solution'){
                this.writtenUploading = true
                this.writtenPercentage = progressing
            }
            if (progressing === 100) {
                await this.$axios.patch(`revision-problem-sums/${this.$attrs.item.id}/update-file`, { type: type, value: fileName }).then((response) => {
                  
                    if(this.$attrs.type === 'question_graphic'){
                        this.graphicBtn = false
                        this.graphicUploading = false
                        this.graphicPercentage = 0
                    }
                    if(this.$attrs.type === 'video_solution'){
                        this.videoBtn = false
                        this.videoUploading = false
                        this.videoPercentage = 0
                    }
                    if(this.$attrs.type === 'written_solution'){
                        this.writtenBtn = false
                        this.writtenUploading = false
                        this.writtenPercentage = 0
                    }
                    this.$emit('update-form', {type:type , data:response.data.data});
                    this.$toast('File Uploaded Successfully', {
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
                    this.$emit('update-loading', false);
                }).catch((err) => {
                    if(this.$attrs.type === 'question_graphic'){
                        this.graphicBtn = false
                        this.graphicUploading = false
                    }
                    if(this.$attrs.type === 'video_solution'){
                        this.videoBtn = false
                        this.videoUploading = false
                    }
                    if(this.$attrs.type === 'written_solution'){
                        this.writtenBtn = false
                        this.writtenUploading = false
                    }
                    this.$emit('update-loading', false);
                    this.$toast('Backend update file failed', {
                        position: "bottom-right",
                        type: "error",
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
                    console.log(err);
                });
            }
        },
        deleteFile(fileName,type) {
            this.$swal({
                title: 'Delete Uploaded Media',
                text:  'Do you want to Delete this Media?',
                type: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Yes',
                cancelButtonText: 'No',
                reverseButtons: true,
            }).then((result) => {
                if (result.value) {
                    if(this.$attrs.type === 'question_graphic'){
                        this.deleteGraphicLoading = true
                    }
                    if(this.$attrs.type === 'video_solution'){
                        this.deleteVideoLoading = true
                    }
                    if(this.$attrs.type === 'written_solution'){
                        this.deleteWrittenLoading = true
                    }
                    this.s3Delete(this.$attrs.type,'/e-resource/revision-word-problems/' + this.$attrs.item.id + '/'+type+ '/',fileName)
                }
            })
           
        },
        onlyDeleteS3(path,fileName){
            var params = {
                Bucket: 'math-mavens',
                Key: process.env.AWS_ENV + path + fileName,
            };
            awsS3.deleteObject(params, function (err, data) {
                if (err){
                    console.log(err, err.stack);
                }
                else {
                    console.log('delete s3 success and ready to replace new file',data)
                }
            })
        },
        async s3Delete(type, path, fileName) {
            var params = {
                Bucket: 'math-mavens',
                Key: process.env.AWS_ENV + path + fileName,
            };
            var vm = this;
            await awsS3.deleteObject(params, function (err, data) {
                if (err){
                    console.log(err, err.stack);
                }
                else {
                    console.log(data)
                    vm.deletedStatus(type);
                }
            });
        },
        deletedStatus(type) {
            this.$axios.patch(`revision-problem-sums/${this.$attrs.item.id}/update-file`, { type: type, value: null })
            .then((response) => {
                this.$emit('update-form', {type:type , data:response.data.data});
                if(type === 'question_graphic'){
                    this.deleteGraphicLoading = false
                }
                if(type === 'video_solution'){
                    this.deleteVideoLoading = false
                }
                if(type === 'written_solution'){
                    this.deleteWrittenLoading = false
                }
                this.$toast('Content are deleted', {
                    position: 'bottom-right',
                    type: 'success',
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
            }).catch(err => {
                if(type === 'question_graphic'){
                    this.deleteGraphicLoading = false
                }
                if(type === 'video_solution'){
                    this.deleteVideoLoading = false
                }
                if(type === 'written_solution'){
                    this.deleteWrittenLoading = false
                }
                console.log('error');
                console.log(err);
            })
        },
        previewFile(item,filename,mediatype){
            console.log(mediatype)
            var file_type = filename.split('.').pop().toLowerCase()
            const acceptedImageTypes = ['gif', 'jpeg','jpg','png'];
            // const acceptedVideoTypes = ['mp4','mov','m4v','avi','mpg','mkv'];
            var str1 =  process.env.AWS_URL +'/'+process.env.AWS_ENV+"/e-resource/revision-word-problems/"+item.id
            var str2 =  filename
            if (mediatype =="questionGraphic"){
                this.stillLoad = true
                this.preview_type = "graphics"
                this.file_source = str1 + "/questionGraphic/" +str2
                this.frameDialog = true
                this.checkUrl(this.file_source) 
            }else if(mediatype =="videoSolution"){
                this.stillLoad = true
                this.preview_type = "videos"
                this.playerOptions.sources[0].src = str1+"/videoSolution/"+str2
                this.frameDialog = true
                this.checkUrl(this.playerOptions.sources[0].src)
            }
            else{
                if (acceptedImageTypes.includes(file_type)){
                    this.stillLoad = true
                    this.preview_type = "graphics"
                    this.file_source = str1 + "/writtenSolution/" +str2
                    this.frameDialog = true
                    this.checkUrl(this.file_source) 
                }else{
                    this.stillLoad = true
                    this.preview_type = "pdf"
                    this.file_source = str1 + "/writtenSolution/" +str2
                    this.frameDialog = true
                    this.checkUrl(this.file_source)
                }
            }
        },
        checkUrl(item){
            var comp = this;
            var req = new XMLHttpRequest();
            req.open('HEAD',item, true);
            req.onreadystatechange = function () {
                if (this.readyState === XMLHttpRequest.DONE) {
                    if (this.status === 200) {
                        if(comp.preview_type=="pdf"||comp.preview_type=="graphics"){
                        setTimeout(function() {
                            comp.stillLoad = false
                        },380)
                        }else{
                        comp.stillLoad = false
                        }

                    } else {
                        comp.forbidden = true
                        comp.stillLoad = false
                        console.log(this.status, this.statusText);
                        console.log("error")
                    }
                }
            };
            req.send();
        },
        closeVideo(){
            this.file_source ="v/"
            this.preview_type=""
            this.playerOptions.sources[0].src = null
            this.forbidden=false
            this.stillLoad=false
            this.playerOptions.sources[0].src=""
            this.frameDialog = false;
            if(this.$refs.videoPlayer){
                this.$refs.videoPlayer.options.pause = true;
                this.$refs.videoPlayer.options.muted = true;
            }
        }, 
        
    },
    
}
</script>