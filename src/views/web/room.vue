<template>
  <div class="app-container" style="padding: 20px;">

    <el-card class="box-card" style="margin-bottom: 20px;">
      <div slot="header" class="clearfix">
        <span style="font-weight: bold; font-size: 16px;">
          <i class="el-icon-camera"></i> 寝室打卡
        </span>
        <el-tag 
          v-if="allowCheck" 
          type="success" 
          effect="dark"
          style="float: right;">
          <i class="el-icon-check"></i> 当前允许打卡
        </el-tag>
        <el-tag 
          v-else 
          type="danger" 
          effect="dark"
          style="float: right;">
          <i class="el-icon-close"></i> 当前不在打卡时间
        </el-tag>
      </div>

      <div class="check-in-content" v-loading="submitting" element-loading-text="正在提交打卡数据...">
        
        <el-alert
          v-if="!location.ready"
          title="正在获取您的位置信息..."
          type="info"
          show-icon
          :closable="false">
        </el-alert>
        <el-alert
          v-else
          :title="`定位成功：经度 ${location.longitude}，纬度 ${location.latitude}`"
          type="success"
          show-icon
          :closable="false">
        </el-alert>
        
        <div style="margin: 15px 0; text-align: center;">
           <el-button 
            size="small" 
            icon="el-icon-position" 
            plain 
            @click="getLocation">
            刷新定位
          </el-button>
        </div>

        <div class="upload-area">
          <el-upload
            class="avatar-uploader"
            action=""
            :auto-upload="false" 
            :show-file-list="false"
            :on-change="handleFileChange"
            accept="image/*">
            <img v-if="imageUrl" :src="imageUrl" class="avatar">
            <i v-else class="el-icon-plus avatar-uploader-icon"></i>
            <div class="el-upload__tip" slot="tip">请拍摄或上传寝室照片（可选）</div>
          </el-upload>
        </div>

        <div class="submit-btn-area">
          <el-button 
            type="primary" 
            round 
            style="width: 200px; padding: 12px 20px;"
            :disabled="!allowCheck || !location.ready"
            @click="handleSubmit">
            立即打卡
          </el-button>
          <div v-if="!allowCheck" class="disabled-tip">辅导员暂未开启打卡，或您已完成打卡</div>
        </div>

      </div>
    </el-card>

    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span style="font-weight: bold; font-size: 16px;">
          <i class="el-icon-time"></i> 打卡记录
        </span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text" 
          icon="el-icon-refresh"
          @click="fetchHistory">
          刷新
        </el-button>
      </div>

      <el-table
      :data="historyList"
      v-loading="loading"
      border
      stripe
      style="width: 100%">
      
      <el-table-column
        type="index"
        label="序号"
        width="60"
        align="center">
      </el-table-column>

      <el-table-column
        label="打卡时间"
        min-width="160"
        align="center">
        <template #default="scope">
          {{ formatTime(scope.row.checkTime) }}
        </template>
      </el-table-column>

      <el-table-column
        label="位置坐标"
        min-width="180"
        align="center">
        <template #default="scope">
          <el-tag size="small" type="info">
            E: {{ scope.row.longitude }}
          </el-tag>
          <el-tag size="small" type="info" style="margin-left: 5px;">
            N: {{ scope.row.latitude }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column
        label="人脸相似度"
        width="120"
        align="center">
        <template #default="scope">
          <span v-if="scope.row.checkFaceSimilarity >= 0.8" style="color: #67C23A; font-weight: bold;">
            {{ (scope.row.checkFaceSimilarity * 100).toFixed(0) }}% (通过)
          </span>
          <span v-else style="color: #F56C6C;">
            {{ (scope.row.checkFaceSimilarity * 100).toFixed(0) }}%
          </span>
        </template>
      </el-table-column>

      <el-table-column
        label="状态"
        width="100"
        align="center">
        <template #default="scope">
          <el-tag type="success" size="mini">打卡成功</el-tag>
        </template>
      </el-table-column>

    </el-table>

      </el-card>

  </div>
</template>

<script>
import { checkAllowStatusApi, getCheckHistoryApi, doCheckInApi } from "@/api/article.js";

export default {
  name: "RoomCheckIn",
  data() {
    return {
      // 是否允许打卡
      allowCheck: false,
      // 提交时的加载状态
      submitting: false,
      // 列表加载状态
      loading: false,
      // 历史记录
      historyList: [],
      // 位置信息
      location: {
        ready: false,
        longitude: 0,
        latitude: 0
      },
      // 上传的文件对象
      fileRaw: null,
      // 图片预览地址
      imageUrl: ''
    };
  },
  created() {
    // 1. 初始化页面数据
    this.initData();
    // 2. 尝试获取定位
    this.getLocation();
  },
  methods: {
    /**
     * 初始化数据
     */
    initData() {
      // 检查打卡权限
      checkAllowStatusApi().then(res => {
        // 根据接口文档，res.data 直接返回 boolean
        this.allowCheck = res.data;
        console.log('打卡权限状态:', this.allowCheck);
      });
      // 获取历史记录
      this.fetchHistory();
    },

    /**
     * 获取打卡历史
     */
    fetchHistory() {
      this.loading = true;
      // 默认查询第0页，每页10条，按 checkTime 倒序
      getCheckHistoryApi({ page: 0, size: 10, sort: 'checkTime,desc' })
        .then(res => {
          this.historyList = res.data.content || [];
          this.loading = false;
        })
        .catch(() => {
          this.loading = false;
        });
    },

    /**
     * 获取浏览器定位
     */
    getLocation() {
      if (navigator.geolocation) {
        this.location.ready = false;
        navigator.geolocation.getCurrentPosition(
          (position) => {
            // 成功回调
            this.location.longitude = parseFloat(position.coords.longitude.toFixed(6));
            this.location.latitude = parseFloat(position.coords.latitude.toFixed(6));
            this.location.ready = true;
          },
          (error) => {
            // 失败回调
            this.$notify.error({
              title: '定位失败',
              message: '无法获取位置，请确保使用HTTPS访问或允许浏览器定位权限。已使用默认坐标用于演示。'
            });
            // ============================================
            // 【演示专用兜底逻辑】
            // 如果是在宿舍里演示（无法GPS定位）或电脑上开发，
            // 这里强制给一个坐标，防止功能无法演示。
            // ============================================
            this.location.longitude = 116.4074; // 北京天安门示例
            this.location.latitude = 39.9042;
            this.location.ready = true;
          }
        );
      } else {
        this.$message.error("您的浏览器不支持地理定位");
      }
    },

    /**
     * 处理图片选择
     */
    handleFileChange(file) {
      // file.raw 是原生的 File 对象
      this.fileRaw = file.raw;
      // 生成本地预览 URL
      this.imageUrl = URL.createObjectURL(file.raw);
    },

    /**
     * 提交打卡
     */
    handleSubmit() {
      if (!this.location.ready) {
        this.$message.warning("正在获取定位，请稍候...");
        return;
      }
      
      // 二次确认，显得更正式
      this.$confirm('即将提交位置和照片信息，是否确认打卡?', '提示', {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        this.submitting = true;
        
        // 调用我们封装好的 multipart/form-data 接口
        doCheckInApi(this.fileRaw, this.location.longitude, this.location.latitude)
          .then(res => {
            console.log('打卡成功，服务器返回：', res);
            this.$message({
              message: '🎉 打卡成功！',
              type: 'success',
              duration: 2000
            });
            this.submitting = false;
            // 刷新状态和列表
            this.initData();
            // 清空图片选择
            this.imageUrl = '';
            this.fileRaw = null;
          })
          // ...前面的代码保持不变
        .catch(err => {
          this.submitting = false;
          
          // 1. 定义一个默认的错误提示
          let errorMsg = '打卡失败，请稍后重试';

          // 2. 尝试从后端返回的数据中提取 msg
          // Axios 的错误对象结构通常是: err.response.data
          if (err.response && err.response.data) {
            // 优先读取 msg (你之前的 JSON 结构里叫 msg)
            // 备选读取 message (Spring Boot 默认有时候叫 message)
            errorMsg = err.response.data.msg || err.response.data.message || errorMsg;
          }

          // 3. 将提取到的错误信息弹窗显示出来
          this.$message.error(errorMsg);
          
          // 4. 在控制台打印详细信息方便调试
          console.error('打卡报错详情:', err);
        });
      });
    },

    /**
     * 时间格式化
     */
    formatTime(timeStr) {
      if (!timeStr) return '--';
      return new Date(timeStr).toLocaleString('zh-CN', { hour12: false }); 
    }
  }
};
</script>

<style scoped>
/* 图片上传组件样式 - 模仿 Element UI 官网 Demo */
.upload-area {
  display: flex;
  justify-content: center;
  margin: 20px 0;
}
.avatar-uploader .el-upload {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: border-color .3s;
}
.avatar-uploader .el-upload:hover {
  border-color: #409EFF;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  line-height: 178px;
  text-align: center;
  border: 1px dashed #c0ccda; /* 显式加边框 */
  border-radius: 6px;
}
.avatar {
  width: 178px;
  height: 178px;
  display: block;
  object-fit: cover; /* 防止图片拉伸变形 */
  border-radius: 6px;
}

/* 按钮区域 */
.submit-btn-area {
  text-align: center;
  margin-top: 30px;
}
.disabled-tip {
  margin-top: 10px;
  font-size: 12px;
  color: #F56C6C;
}

/* 移动端适配微调 */
@media screen and (max-width: 768px) {
  .el-card__body {
    padding: 10px;
  }
}
</style>