<template>
  <el-container class="layout-container">
    <!-- 头部 -->
    <el-header height="64px" class="fixed-header">
      <div class="header-content">
        <div class="logo" @click="$router.push('/')">
          <el-avatar :size="32" shape="square" class="logo-icon">M</el-avatar>
          <span class="logo-text">MySpace</span>
        </div>

        <el-menu
          :default-active="activePath"
          mode="horizontal"
          :ellipsis="false" 
          router
          class="nav-menu"
        >
          <el-menu-item index="/class">班级</el-menu-item>
          <el-menu-item index="/room">寝室</el-menu-item>
          <el-menu-item index="/leave">请假</el-menu-item>
        </el-menu>

        <div class="mobile-menu-btn hidden-sm-and-up">
          <el-icon><Menu /></el-icon>
        </div>
      </div>
    </el-header>
  <!-- 主体 -->
    <el-main class="main-content">
      <div class="content-wrapper">
        
        <el-row :gutter="24">
          <!-- 侧边栏 -->
          <el-col :xs="24" :sm="8" :md="6" class="sidebar-col">
            <el-affix :offset="84">
              <el-card v-if="student.user" shadow="hover" class="profile-card">
                <div class="profile-header">
                  <el-avatar :size="80" :src="avatarUrlComputed" />
                  <h2 class="username">{{ student.user.name }}</h2>
                  <p class="bio"> 学号: {{ student.user.studentUser.studentId }} / 年龄: {{ student.user.studentUser.age }} </p>
                </div>
                
                <el-divider border-style="dashed" />
                
                <div class="social-links">
                  <el-button
                    type="primary"
                    round
                    class="w-full"
                    plain
                    tag="a"
                    :href="contactMail ? `mailto:${contactMail}` : undefined"
                    target="_blank"
                  >
                    <el-icon class="mr-1"><Link /></el-icon> 联系
                  </el-button>
                </div>

                <div class="tags-section">
                  <el-space wrap>
                    <el-tag v-for="tag in tags" :key="tag" type="info" size="small" effect="plain">
                      {{ tag }}
                    </el-tag>
                  </el-space>
                </div>
              </el-card>
            </el-affix>
          </el-col>
          <!-- 内容 -->
          <el-col :xs="24" :sm="16" :md="18">
            <div class="router-view-box">
              <router-view v-slot="{ Component, route }">
                <transition name="el-fade-in-linear" mode="out-in">
                  <div :key="route.fullPath" style="width: 100%">
                    <component :is="Component" />
                  </div>
                </transition>
              </router-view>
            </div>
          </el-col>

        </el-row>
      </div>
    </el-main>

    <el-footer height="60px" class="footer">
      <p>© 2025 My Personal Website. Powered by Element Plus.</p>
    </el-footer>

  </el-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Menu, Link } from '@element-plus/icons-vue' // 引入需要的图标
import {ElMessage} from 'element-plus'
import { queryAllinfo } from '@/api/article.js'

const route = useRoute()
// 计算当前激活的菜单项
const activePath = computed(() => route.path)


let avatarUrl = ref("")
// 默认头像（SVG data URI），当后端未返回头像时使用
// const defaultAvatar = 'data:image/svg+xml;utf8,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><rect fill='%23e6e6e6' width='100%' height='100%'/><text x='50%' y='50%' dy='.35em' text-anchor='middle' fill='%23999' font-family='Arial' font-size='48'>M</text></svg>")
const defaultAvatar = "https://element-plus.org/images/element-plus-logo.svg"
const avatarUrlComputed = computed(() => {
  return avatarUrl.value && avatarUrl.value !== '' ? avatarUrl.value : defaultAvatar
})
let student = ref({})
const contactMail = computed(() => {
  return student.value && student.value.user ? student.value.user.email : ''
})

onMounted(async () => {
  // 获取头像
  // try {
  //   const res = await getAvatarApi()
  //   if (res && (res.code === 1 || res.code === 200)) {
  //     avatarUrl.value = res.data
  //     console.log("头像：" + res.data)
  //   } else {
  //     ElMessage.warning("获取头像失败")
  //   }
  // } catch (e) {
  //   ElMessage.warning('获取头像异常')
  // }

  // 获取学生与班级信息
  try {
    const r = await queryAllinfo()
    if (r && (r.code === 200 || r.code === 0 || r.code === 1)) {
      console.log("学生信息：" + JSON.stringify(r.data))
      const content = r.data && r.data.content ? r.data.content : []
      if (content.length > 0) {
        student.value = content[0]
      }
    } else {
      ElMessage.warning('获取学生信息失败')
    }
  } catch (e) {
    ElMessage.warning('获取学生信息异常')
  }
})
</script>

<style scoped>
/* 结合了 Element Plus 变量和自定义样式 
  尽量保持简洁，去除了大部分 Tailwind 类以展示纯 Element 写法，
  但实际开发中 Element + Tailwind 是绝配。
*/

.layout-container {
  min-height: 100vh;
  background-color: var(--el-bg-color-page); /* 使用 Element 定义的背景色变量 */
}

/* --- Header 样式 --- */
.fixed-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background-color: #fff;
  border-bottom: 1px solid var(--el-border-color-light);
  /* 背景模糊效果 */
  backdrop-filter: blur(10px);
  background-color: rgba(255, 255, 255, 0.9);
}

.header-content {
  max-width: 1280px;
  margin: 0 auto;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  margin-right: 40px; /* 给 Logo 和菜单一点距离 */
}
.logo-icon {
  background-color: var(--el-color-primary);
  color: white;
  font-weight: bold;
}
.logo-text {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

/* 覆盖 Element Menu 默认样式，使其更清爽 */
.nav-menu {
  border-bottom: none !important; /* 去掉菜单自带的底边框 */
  flex: 1;
  background-color: transparent;
}

/* --- Main 样式 --- */
.main-content {
  padding-top: 30px;
  padding-bottom: 30px;
  overflow: visible; /* 允许 affix 正常工作 */
}

.content-wrapper {
  max-width: 1280px;
  margin: 0 auto;
}

/* --- Sidebar 样式 --- */
.sidebar-col {
  margin-bottom: 20px; /* 移动端时，让左侧栏和下方内容有点间距 */
}

.profile-card {
  text-align: center;
  border: none; /* 去掉边框，看起来更现代 */
  /* 如果想要阴影更柔和，可以自己写 box-shadow */
}

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.username {
  margin-top: 15px;
  margin-bottom: 5px;
  font-size: 1.2rem;
  color: var(--el-text-color-primary);
}

.bio {
  font-size: 0.9rem;
  color: var(--el-text-color-secondary);
  margin: 0;
}

.w-full {
  width: 100%;
}

.mr-1 {
  margin-right: 4px;
}

.tags-section {
  margin-top: 15px;
  display: flex;
  justify-content: center;
}

/* --- Footer 样式 --- */
.footer {
  text-align: center;
  color: var(--el-text-color-secondary);
  font-size: 0.85rem;
  line-height: 60px;
  background-color: #fff;
  border-top: 1px solid var(--el-border-color-lighter);
}

/* Element Plus 内置的断点隐藏类 (Hidden classes) */
/* 需要在 index.scss 或 style.css 中引入 element-plus/theme-chalk/display.css 才能生效 */
/* 或者手动写一个简单的媒体查询： */
@media (min-width: 768px) {
  .hidden-sm-and-up {
    display: none;
  }
}
</style>