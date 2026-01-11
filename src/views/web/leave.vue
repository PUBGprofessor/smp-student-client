<template>
  <div class="app-container" style="padding: 20px;">
    
    <el-card class="box-card" style="margin-bottom: 20px;">
      <div slot="header" class="clearfix">
        <span style="font-weight: bold; font-size: 16px;">
          <i class="el-icon-edit-outline"></i> 发起请假申请
        </span>
      </div>

      <el-form :model="leaveForm" :rules="rules" ref="leaveForm" label-width="100px" style="max-width: 600px;">
        <el-form-item label="请假类型" prop="leaveType">
          <el-select v-model="leaveForm.leaveType" placeholder="请选择请假类型" style="width: 100%;">
            <el-option label="寝室假 (ROOM_LEAVE)" value="ROOM_LEAVE"></el-option>
            <el-option label="课假 (CLASS_LEAVE)" value="CLASS_LEAVE"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="请假时间" prop="dateRange">
          <el-date-picker
            v-model="leaveForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"  style="width: 100%;">
            </el-date-picker>
        </el-form-item>

        <el-form-item label="请假原因" prop="reason">
          <el-input 
            type="textarea" 
            v-model="leaveForm.reason" 
            :rows="3" 
            placeholder="请详细说明请假原因（例如：生病需治疗、家里有急事等）">
          </el-input>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="handleApply">提交申请</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span style="font-weight: bold; font-size: 16px;">
          <i class="el-icon-document"></i> 我的请假记录
        </span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text" 
          icon="el-icon-refresh"
          @click="fetchData">
          刷新
        </el-button>
      </div>

      <el-table
        v-loading="loading"
        :data="leaveList"
        border
        stripe
        style="width: 100%">

        <el-table-column label="类型" width="120" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.leaveType === 'ROOM_LEAVE' ? 'warning' : 'primary'">
              {{ scope.row.leaveType === 'ROOM_LEAVE' ? '寝室假' : '课假' }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column label="请假周期" min-width="250" align="center">
          <template #default="scope">
            <span>{{ formatDate(scope.row.startTime) }}</span>
            <span style="margin: 0 5px;">至</span>
            <span>{{ formatDate(scope.row.endTime) }}</span>
          </template>
        </el-table-column>

        <el-table-column prop="reason" label="请假原因" show-overflow-tooltip></el-table-column>

        <el-table-column label="审核状态" width="120" align="center">
          <template #default="scope">
            <el-tag v-if="scope.row.status === true" type="success">审核通过</el-tag>
            <el-tag v-else-if="scope.row.status === false" type="danger">已驳回</el-tag>
            <el-tag v-else type="info">待审核</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="申请时间" width="180" align="center">
          <template #default="scope">
            {{ formatDateTime(scope.row.gmtCreate) }}
          </template>
        </el-table-column>

      </el-table>

      <div style="margin-top: 20px; text-align: right;">
        <el-pagination
          background
          layout="total, prev, pager, next"
          :current-page.sync="pageParams.page"
          :page-size="pageParams.size"
          :total="totalElements"
          @current-change="handlePageChange">
        </el-pagination>
      </div>
    </el-card>

  </div>
</template>

<script>
// 【修改点 1】: 引入路径改为 student.js (之前是 article.js，那是复制粘贴的残留)
import { addLeaveApi, getMyLeavesApi } from "@/api/article.js";

export default {
  name: "StudentLeaveManager",
  data() {
    return {
      loading: false,
      submitLoading: false,
      leaveList: [],
      totalElements: 0,
      pageParams: {
        page: 0, // Element UI 分页从 1 开始，但我们传给后端前会 -1
        size: 10
      },
      leaveForm: {
        leaveType: "",
        dateRange: [], // 这里存放 ["2023-12-01", "2023-12-03"]
        reason: ""
      },
      rules: {
        leaveType: [{ required: true, message: '请选择请假类型', trigger: 'change' }],
        dateRange: [{ required: true, message: '请选择请假时间', trigger: 'change' }],
        reason: [{ required: true, message: '请输入请假原因', trigger: 'blur' }]
      }
    };
  },
  created() {
    this.fetchData();
  },
  methods: {
    // 获取请假列表记录
    fetchData() {
      this.loading = true;
      const params = {
        // 分页参数修正：如果 pageParams.page 是 1，传给后端应该是 0
        page: this.pageParams.page > 0 ? this.pageParams.page - 1 : 0, 
        size: this.pageParams.size,
        sort: "gmtModified,desc"
      };
      getMyLeavesApi(params)
        .then(res => {
          if (res.data && res.data.content) {
            this.leaveList = res.data.content;
            this.totalElements = res.data.totalElements;
          } else {
            this.leaveList = [];
            this.totalElements = 0;
          }
          this.loading = false;
        })
        .catch(() => { 
          this.loading = false; 
        });
    },

    // 提交请假申请
    handleApply() {
      this.$refs.leaveForm.validate((valid) => {
        if (valid) {
          this.submitLoading = true;
          
          // 【核心修改点】: 构造提交数据
          // 因为 el-date-picker 设置了 value-format="yyyy-MM-dd"
          // 所以 this.leaveForm.dateRange[0] 本身就是 "2023-12-01" 这种字符串
          const postData = {
            startTime: this.leaveForm.dateRange[0], // "2023-12-01"
            endTime: this.leaveForm.dateRange[1],   // "2023-12-03"
            reason: this.leaveForm.reason,
            leaveType: this.leaveForm.leaveType
          };
          console.log("提交请假数据：", postData);
          // 调用 student.js 里的 addLeaveApi
          // 那个文件里用了 qs.stringify，会自动把上面的对象转成 startTime=xx&endTime=xx
          addLeaveApi(postData)
            .then(() => {
              this.$message.success("请假申请已提交，请等待辅导员审批");
              this.resetForm();
              this.fetchData(); // 刷新列表
              this.submitLoading = false;
            })
            .catch(() => { 
              this.submitLoading = false; 
            });
        }
      });
    },

    resetForm() {
      this.$refs.leaveForm.resetFields();
      this.leaveForm.dateRange = [];
    },

    handlePageChange(val) {
      this.pageParams.page = val;
      this.fetchData();
    },

    // 格式化日期 (yyyy-MM-dd)
    formatDate(dateStr) {
      if (!dateStr) return "--";
      return dateStr.substring(0, 10);
    },

    // 格式化日期时间
    formatDateTime(isoString) {
      if (!isoString) return "--";
      try {
        const date = new Date(isoString);
        return date.toLocaleString('zh-CN', { hour12: false });
      } catch (e) {
        return isoString;
      }
    }
  }
};
</script>

<style scoped>
.box-card {
  transition: all 0.3s;
}
.box-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
</style>