import { Briefcase, GraduationCap, User, Brain, BookOpen, Dumbbell, Sparkles } from 'lucide-react';

// --- 任務標籤 ---
export const TAGS = {
    work: {
        id: 'work',
        label: '工作',
        icon: Briefcase,
        color: 'text-blue-500 bg-blue-100 dark:bg-blue-900/50 dark:text-blue-300',
        skill: 'intel' // 對應 RPG 屬性
    },
    study: {
        id: 'study',
        label: '學業',
        icon: GraduationCap,
        color: 'text-purple-500 bg-purple-100 dark:bg-purple-900/50 dark:text-purple-300',
        skill: 'wisdom'
    },
    life: {
        id: 'life',
        label: '生活',
        icon: User,
        color: 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/50 dark:text-emerald-300',
        skill: 'charm'
    },
    health: {
        id: 'health',
        label: '健康',
        icon: Dumbbell,
        color: 'text-red-500 bg-red-100 dark:bg-red-900/50 dark:text-red-300',
        skill: 'strength'
    }
};

// --- 四象限定義 ---
export const QUADRANTS = {
    q1: {
        id: 'q1',
        title: '立刻做',
        subtitle: '重要且緊急',
        color: 'border-red-500',
        bg: 'bg-red-50 dark:bg-red-900/20',
        text: 'text-red-700 dark:text-red-300',
        desc: '危機、截稿',
        xp: 30 // 完成獲得經驗值
    },
    q2: {
        id: 'q2',
        title: '計畫做',
        subtitle: '重要但不緊急',
        color: 'border-green-500',
        bg: 'bg-green-50 dark:bg-green-900/20',
        text: 'text-green-700 dark:text-green-300',
        desc: '成長、規劃',
        xp: 50 // Q2 任務獎勵最高
    },
    q3: {
        id: 'q3',
        title: '委派做',
        subtitle: '不重要但緊急',
        color: 'border-yellow-500',
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        text: 'text-yellow-700 dark:text-yellow-300',
        desc: '干擾、瑣事',
        xp: 15
    },
    q4: {
        id: 'q4',
        title: '不要做',
        subtitle: '不重要且不緊急',
        color: 'border-slate-400',
        bg: 'bg-slate-50 dark:bg-slate-800/40',
        text: 'text-slate-600 dark:text-slate-400',
        desc: '浪費時間',
        xp: 5
    },
};

// --- RPG 技能屬性 ---
export const SKILLS = {
    intel: {
        id: 'intel',
        name: '智力',
        icon: Brain,
        color: 'text-blue-500',
        bgColor: 'bg-blue-500',
        barClass: 'skill-bar-intel',
        description: '程式開發、技術研究'
    },
    wisdom: {
        id: 'wisdom',
        name: '學識',
        icon: BookOpen,
        color: 'text-purple-500',
        bgColor: 'bg-purple-500',
        barClass: 'skill-bar-wisdom',
        description: '論文研究、學習課程'
    },
    strength: {
        id: 'strength',
        name: '體力',
        icon: Dumbbell,
        color: 'text-red-500',
        bgColor: 'bg-red-500',
        barClass: 'skill-bar-strength',
        description: '運動、體力勞動'
    },
    charm: {
        id: 'charm',
        name: '魅力',
        icon: Sparkles,
        color: 'text-amber-500',
        bgColor: 'bg-amber-500',
        barClass: 'skill-bar-charm',
        description: '社交、生活品質'
    }
};

// --- 等級系統 ---
export const LEVEL_THRESHOLDS = [
    0,      // Lv 1
    100,    // Lv 2
    250,    // Lv 3
    500,    // Lv 4
    850,    // Lv 5
    1300,   // Lv 6
    1850,   // Lv 7
    2500,   // Lv 8
    3300,   // Lv 9
    4250,   // Lv 10
    5400,   // Lv 11
    6800,   // Lv 12
    8500,   // Lv 13
    10500,  // Lv 14
    13000,  // Lv 15
];

export const LEVEL_TITLES = [
    '新手冒險者',    // Lv 1
    '初心者',        // Lv 2
    '見習生',        // Lv 3
    '任務新秀',      // Lv 4
    '效率學徒',      // Lv 5
    '時間管理者',    // Lv 6
    '專注達人',      // Lv 7
    '生產力專家',    // Lv 8
    '目標征服者',    // Lv 9
    '四象限大師',    // Lv 10
    '效率傳說',      // Lv 11
    '時間領主',      // Lv 12
    '生產力神話',    // Lv 13
    '萬事通',        // Lv 14
    '人生贏家',      // Lv 15
];

// --- 成就定義 ---
export const ACHIEVEMENTS = {
    firstTask: {
        id: 'firstTask',
        name: '第一步',
        description: '完成你的第一個任務',
        icon: '🎯',
        condition: (stats) => stats.totalCompleted >= 1
    },
    tenTasks: {
        id: 'tenTasks',
        name: '小有成就',
        description: '完成 10 個任務',
        icon: '⭐',
        condition: (stats) => stats.totalCompleted >= 10
    },
    fiftyTasks: {
        id: 'fiftyTasks',
        name: '任務達人',
        description: '完成 50 個任務',
        icon: '🏆',
        condition: (stats) => stats.totalCompleted >= 50
    },
    hundredTasks: {
        id: 'hundredTasks',
        name: '傳說任務者',
        description: '完成 100 個任務',
        icon: '👑',
        condition: (stats) => stats.totalCompleted >= 100
    },
    q2Master: {
        id: 'q2Master',
        name: 'Q2 大師',
        description: '完成 20 個 Q2 (計畫做) 任務',
        icon: '🌱',
        condition: (stats) => stats.q2Completed >= 20
    },
    weekStreak: {
        id: 'weekStreak',
        name: '連續七天',
        description: '連續 7 天都有完成任務',
        icon: '🔥',
        condition: (stats) => stats.streak >= 7
    },
    monthStreak: {
        id: 'monthStreak',
        name: '習慣養成',
        description: '連續 30 天都有完成任務',
        icon: '💎',
        condition: (stats) => stats.streak >= 30
    },
    levelFive: {
        id: 'levelFive',
        name: '初階冒險者',
        description: '達到 5 級',
        icon: '🎖️',
        condition: (stats) => stats.level >= 5
    },
    levelTen: {
        id: 'levelTen',
        name: '四象限大師',
        description: '達到 10 級',
        icon: '🏅',
        condition: (stats) => stats.level >= 10
    },
    balanced: {
        id: 'balanced',
        name: '全面發展',
        description: '四種技能都達到 50 點',
        icon: '⚖️',
        condition: (stats) =>
            stats.skills.intel >= 50 &&
            stats.skills.wisdom >= 50 &&
            stats.skills.strength >= 50 &&
            stats.skills.charm >= 50
    }
};

// --- 初始任務 ---
export const INITIAL_TASKS = [
    {
        id: '1',
        title: '探索四象限功能',
        description: '熟悉這個生產力工具的各項功能',
        quadrant: 'q2',
        tag: 'life',
        dueDate: new Date(Date.now() + 86400 * 1000 * 3).toISOString(),
        completed: false,
        subtasks: [
            { id: 's1', title: '新增一個任務', completed: false },
            { id: 's2', title: '拖拉任務到不同象限', completed: false },
            { id: 's3', title: '完成一個任務看紙花', completed: false },
        ],
        createdAt: new Date().toISOString()
    },
    {
        id: '2',
        title: '設定本週目標',
        description: '規劃這週最重要的三件事',
        quadrant: 'q2',
        tag: 'life',
        dueDate: new Date(Date.now() + 86400 * 1000 * 7).toISOString(),
        completed: false,
        subtasks: [],
        createdAt: new Date().toISOString()
    },
];
