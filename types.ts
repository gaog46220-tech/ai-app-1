
/**
 * 小狗旺旺的状态枚举：直接关联 PuppyAvatar 组件的动画表现
 */
export enum PuppyState {
  IDLE = 'IDLE',           // 待机（平缓呼吸）
  TALKING = 'TALKING',     // 对话中（嘴巴张合，轻微跳动）
  SLEEPING = 'SLEEPING',   // 睡觉（闭眼，显示Zzz）
  EATING = 'EATING',       // 进食（出现骨头，嘴巴张合）
  EXERCISING = 'EXERCISING', // 运动（大幅跳跃）
  ALERT = 'ALERT',         // 提醒/警觉（竖耳，感叹号）
  HAPPY = 'HAPPY',         // 开心（星星特效，微笑）
  ANGRY = 'ANGRY',         // 烦躁（红色背景，颤抖）
  READING = 'READING'      // 学习中（戴眼镜，严肃表情）
}

/**
 * 提醒事项类型：定义不同的任务场景
 */
export enum ReminderType {
  WAKE_UP = 'WAKE_UP', // 早上叫醒
  NEWS = 'NEWS',      // 今日热点新闻播报
  BREAK = 'BREAK',    // 工作/学习间隔休息
  LUNCH = 'LUNCH',    // 午餐提醒
  EXERCISE = 'EXERCISE', // 运动提醒
  TODO = 'TODO',      // 待办事项 (不带具体时间)
  OTHER = 'OTHER'     // 其他自定义
}

/**
 * 提醒事项数据接口
 */
export interface Reminder {
  id: string;
  type: ReminderType;
  label: string;      // 任务标题
  time?: string;      // 触发时间 (HH:mm)，对于 TODO 类型可选
  enabled: boolean;   // 是否开启
  lastTriggered?: string; // 记录最后触发日期，防止同一分钟内重复触发
}

/**
 * 聊天消息接口
 */
export interface Message {
  id: string;
  role: 'user' | 'model'; // 消息来源
  text: string;
  timestamp: Date;
  isReminder?: boolean;   // 是否是系统自动触发的消息
}

/**
 * 英语单词学习卡片数据接口
 */
export interface WordCardData {
  word: string;          // 英语单词
  pronunciation: string; // 国际音标
  meaning: string;       // 中文含义
  example: string;       // 英文例句
  translation: string;   // 例句翻译
}
