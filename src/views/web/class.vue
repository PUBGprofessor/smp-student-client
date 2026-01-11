<template>
  <div class="app-container" style="padding: 20px;">
    
    <el-card class="box-card" style="margin-bottom: 20px;">
      <template #header>
        <div class="clearfix">
          <span style="font-weight: bold; font-size: 16px;">
            <i class="el-icon-plus"></i> 加入新班级
          </span>
        </div>
      </template>
      
      <el-form :inline="true" :model="joinForm" class="demo-form-inline" @submit.prevent>
        <el-form-item label="班级口令/班号">
          <el-input 
            v-model="joinForm.classNum" 
            placeholder="请输入老师提供的班号" 
            prefix-icon="el-icon-key"
            style="width: 300px;"
            @keyup.enter="handleJoinClass">
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button 
            type="primary" 
            icon="el-icon-check" 
            :loading="joinLoading" 
            @click="handleJoinClass">
            立即加入
          </el-button>
        </el-form-item>
      </el-form>
      <div style="color: #909399; font-size: 12px;">
        <i class="el-icon-info"></i> 提示：班号通常由辅导员发布，加入前请核对班级名称。
      </div>
    </el-card>

    <el-card class="box-card">
      <template #header>
        <div class="clearfix">
          <span style="font-weight: bold; font-size: 16px;">
            <i class="el-icon-s-management"></i> 我加入的班级
          </span>
          <el-button 
            style="float: right; padding: 3px 0" 
            type="text" 
            icon="el-icon-refresh"
            @click="fetchData">
            刷新列表
          </el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="classList"
        border
        stripe
        style="width: 100%"
        empty-text="您还没有加入任何班级">
        
        <el-table-column
          type="index"
          label="序号"
          width="60"
          align="center">
        </el-table-column>

        <el-table-column
          prop="studentClass.name"
          label="班级名称"
          min-width="150">
          <template #default="scope">
            <el-tag size="medium">{{ scope.row.studentClass.name }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column
          prop="studentClass.classNum"
          label="班号"
          width="120"
          align="center">
        </el-table-column>

        <el-table-column
          prop="studentClass.user.name"
          label="辅导员"
          width="120"
          align="center">
          <template #default="scope">
            <i class="el-icon-user"></i> {{ scope.row.studentClass.user.name }}
          </template>
        </el-table-column>

        <el-table-column
          prop="studentClass.user.tel"
          label="联系电话"
          width="150"
          align="center">
        </el-table-column>

        <el-table-column
          prop="gmtCreate"
          label="加入时间"
          width="180"
          align="center">
          <template #default="scope">
            {{ formatDate(scope.row.gmtCreate) }}
          </template>
        </el-table-column>

        <el-table-column
          label="操作"
          width="120"
          align="center"
          fixed="right">
          <template #default="scope">
            <el-button
              size="mini"
              type="danger"
              plain
              icon="el-icon-delete"
              @click="handleQuitClass(scope.row)">
              退出
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { queryAllinfo, joinClassApi, quitClassApi } from "@/api/article.js";

export default {
  name: "StudentClassManager",
  setup() {
    const loading = ref(false);
    const joinLoading = ref(false);
    const classList = ref([]);
    const joinForm = reactive({ classNum: '' });

    const fetchData = async () => {
      loading.value = true;
      try {
        const res = await queryAllinfo();
        if (res.data && res.data.content) {
          classList.value = res.data.content;
        } else {
          classList.value = [];
        }
      } catch (err) {
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    const handleJoinClass = async () => {
      if (!joinForm.classNum.trim()) {
        ElMessage.warning('请输入班号');
        return;
      }
      joinLoading.value = true;
      try {
        await joinClassApi(joinForm.classNum);
        ElMessage.success('恭喜！加入班级成功');
        joinForm.classNum = '';
        await fetchData();
      } catch (err) {
        console.error(err);
      } finally {
        joinLoading.value = false;
      }
    };

    const handleQuitClass = (row) => {
      const className = row.studentClass.name;
      ElMessageBox.confirm(`确定要退出班级【${className}】吗?`, '警告', {
        confirmButtonText: '确定退出',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          console.log('退出班级ID:', row.studentClass.id);
          await quitClassApi(row.studentClass.id);
          ElMessage.success('已成功退出班级');
          fetchData();
        } catch (err) {
          console.error(err);
        }
      }).catch(() => {});
    };

    const formatDate = (isoString) => {
      if (!isoString) return '--';
      const date = new Date(isoString);
      return date.toLocaleString('zh-CN', { hour12: false });
    };

    onMounted(() => {
      fetchData();
    });

    return {
      loading,
      joinLoading,
      classList,
      joinForm,
      fetchData,
      handleJoinClass,
      handleQuitClass,
      formatDate
    };
  }
};
</script>

<style scoped>
/* 一些简单的样式微调 */
.box-card {
  transition: all 0.3s;
}
.box-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
</style>