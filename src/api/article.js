import request from "@/utils/request";
import qs from "qs"; // 需要安装：npm install qs

// ==========================================
// 1. 班级管理模块 (对应 smp-class 服务)
// ==========================================

/**
 * 1. 获取所有学生班级
 * 接口: GET /student_class_users
 */
export const queryAllinfo = () => {
  return request.get('/class/student_class_users');
};

/**
 * 2. 加入班级
 * 接口: POST /join_class
 * @param {string} classNum - 班号
 */
export const joinClassApi = (classNum) => {
  return request.post('/class/join_class', qs.stringify({ classNum }), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
};

/**
 * 3. 退出班级
 * 接口: POST /quit_class
 * @param {string} studentClassId - 班级ID
 */
export const quitClassApi = (studentClassId) => {
  // 使用 qs.stringify 将参数序列化放到 Body 中
  // 最终发送的数据格式: studentClassId=xxxxxx
  return request.post('/class/quit_class', qs.stringify({ studentClassId }), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
};

// ==========================================
// 2. 请假管理模块 (对应 smp-leave 服务)
// ==========================================

/**
 * 4. 新增请假申请
 * 接口: POST /leave
 * @param {Object} data - { startTime, endTime, reason, leaveType }
 */
export const addLeaveApi = (data) => {
  return request.post('/leave/leave', qs.stringify(data), {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
};

/**
 * 5. 获取我的请假信息列表
 * 接口: GET /studentLeaves
 * @param {Object} params - { page, size, sort }
 */
export const getMyLeavesApi = (params) => {
  return request.get('/leave/studentLeaves', { params });
};

// ==========================================
// 3. 寝室打卡模块 (对应 smp-room 服务)
// ==========================================

/**
 * 6. 检查当前是否允许打卡
 * 接口: GET /allow_check
 */
export const checkAllowStatusApi = () => {
  return request.get('/room/allow_check');
};

/**
 * 7. 获取我的打卡记录
 * 接口: GET /checks
 * @param {Object} params - { page, size, sort }
 */
export const getCheckHistoryApi = (params) => {
  return request.get('/room/checks', { params });
};

/**
 * 8. 学生打卡
 * 接口: POST /check
 * 说明: file 放在 Body 中，经纬度拼接在 URL 后 (?longitude=xx&latitude=xx)
 */
export const doCheckInApi = (file, longitude, latitude) => {
  const formData = new FormData();
  
  // 1. 文件必须放在 Body 里 (如果是 null 就不传)
  // if (file) {
  //   formData.append('file', file);
  // }

  // 2. 发送请求
  // 注意：第二个参数 formData 是 Body
  // 第三个参数 config 中的 params 会被 axios 自动拼接到 URL 上
  return request.post('/room/check', formData, {
    params: {
      file: file? file : null,
      longitude: longitude,
      latitude: latitude
    },
    // headers: {
    //   'Content-Type': 'multipart/form-data'
    // }
  });
};