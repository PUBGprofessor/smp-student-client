<template>
  <div class="login-bg">
    <div class="login-form-wrapper">
      <div class="login-title">管理后台登录</div>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="0" class="login-form" @keyup.enter="handleLogin">
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            placeholder="用户名"
            prefix-icon="i-ep-User"
            clearable />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            placeholder="密码"
            prefix-icon="i-ep-Lock"
            show-password
            clearable
            type="password"/>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            style="width: 100%"
            :loading="loading"
            @click="handleLogin"
          >登录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { loginApi } from '@/api/login'

const router = useRouter()
const formRef = ref(null)
const form = ref({
  username: '',
  password: ''
})
const loading = ref(false)

// 简单演示，实际应与后端API联动
const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名2-20位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 4, max: 32, message: '密码4-32位', trigger: 'blur' }
  ]
}

const handleLogin_old = () => {
  formRef.value.validate(async valid => {
    if (!valid) return
    loading.value = true

    // 调用后端API
    setTimeout(() => {
      if (form.value.username === 'admin' && form.value.password === 'admin') {
        ElMessage.success('登录成功')
        router.push('/class')// 跳转
      } else {
        ElMessage.error('用户名或密码错误')
      }
      loading.value = false
    }, 700)
  })
}

 //登录
 const handleLogin = async () => {
  // 判断合法
  formRef.value.validate(async valid => {
    if (!valid) return
    const result = await loginApi(form.value)
    console.log(form.value)
    if (result.code) {// 登录成功
      ElMessage.success('登录成功')
      // 将登录用户信息存储到本地存储
      localStorage.setItem('loginUser', JSON.stringify(result.data))
      console.log(result.data)
      router.push('/class')// 跳转
    }else {
      ElMessage.error(result.msg)
    }
  })
  }
</script>

<style scoped>
.login-bg {
  min-height: 100vh;
  background: linear-gradient(133deg, #7f9cf5 0%, #34d399 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-form-wrapper {
  min-width: 340px;
  background: #fff;
  padding: 40px 38px 30px;
  border-radius: 14px;
  box-shadow: 0 6px 32px 0 rgba(44, 81, 160, 0.15);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.login-title {
  font-size: 1.35rem;
  font-weight: 700;
  margin-bottom: 28px;
  color: #273352;
  letter-spacing: 1px;
}
.login-form {
  width: 100%;
}
</style>
