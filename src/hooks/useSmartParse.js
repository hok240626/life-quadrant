import { QUADRANTS, TAGS } from '../constants';

/**
 * AI 智慧解析 Hook - 解析自然語言任務輸入
 */

// 中文日期關鍵字映射
const DATE_KEYWORDS = {
    '今天': 0,
    '今日': 0,
    '明天': 1,
    '明日': 1,
    '後天': 2,
    '大後天': 3,
    '下週': 7,
    '下周': 7,
    '下禮拜': 7,
    '這週末': (() => {
        const today = new Date().getDay();
        return today <= 6 ? 6 - today : 0;
    })(),
    '週末': (() => {
        const today = new Date().getDay();
        return today <= 6 ? 6 - today : 0;
    })(),
};

// 相對天數模式
const RELATIVE_DAY_PATTERNS = [
    { pattern: /(\d+)\s*天後/i, multiplier: 1 },
    { pattern: /(\d+)\s*天内/i, multiplier: 1 },
    { pattern: /(\d+)\s*週後/i, multiplier: 7 },
    { pattern: /(\d+)\s*周後/i, multiplier: 7 },
    { pattern: /(\d+)\s*星期後/i, multiplier: 7 },
];

// 時間關鍵字
const TIME_KEYWORDS = {
    '早上': 9,
    '上午': 10,
    '中午': 12,
    '下午': 14,
    '傍晚': 17,
    '晚上': 19,
    '晚間': 20,
    '深夜': 23,
};

// 星期映射
const WEEKDAY_MAP = {
    '週一': 1, '周一': 1, '星期一': 1, '禮拜一': 1,
    '週二': 2, '周二': 2, '星期二': 2, '禮拜二': 2,
    '週三': 3, '周三': 3, '星期三': 3, '禮拜三': 3,
    '週四': 4, '周四': 4, '星期四': 4, '禮拜四': 4,
    '週五': 5, '周五': 5, '星期五': 5, '禮拜五': 5,
    '週六': 6, '周六': 6, '星期六': 6, '禮拜六': 6,
    '週日': 0, '周日': 0, '星期日': 0, '禮拜日': 0, '星期天': 0,
};

// 優先級關鍵字
const PRIORITY_KEYWORDS = {
    q1: ['緊急', '馬上', '立刻', '立即', '趕快', 'urgent', 'asap', '火燒', '崩潰', '爆炸', '危機'],
    q2: ['重要', '計畫', '規劃', '學習', '成長', '提升', '長期'],
    q3: ['幫忙', '協助', '處理', '回覆', '回復', '瑣事'],
    q4: ['隨便', '有空', '無聊', '可以不做', '不重要'],
};

// 標籤關鍵字
const TAG_KEYWORDS = {
    work: ['工作', '公司', '專案', '客戶', 'bug', '修復', '程式', '代碼', '部署', '上線', '會議', 'email', '郵件', '報告', '文件'],
    study: ['學習', '課程', '論文', '作業', '考試', '研究', '閱讀', '書', '筆記', '複習', '預習'],
    life: ['生活', '家庭', '朋友', '約會', '購物', '打掃', '整理', '繳費', '預約'],
    health: ['運動', '健身', '跑步', '游泳', '瑜珈', '健康', '看醫生', '睡眠', '休息'],
};

/**
 * 解析日期
 */
function parseDate(text) {
    let targetDate = null;
    let hour = null;

    // 檢查時間關鍵字
    for (const [keyword, h] of Object.entries(TIME_KEYWORDS)) {
        if (text.includes(keyword)) {
            hour = h;
            break;
        }
    }

    // 檢查日期關鍵字
    for (const [keyword, days] of Object.entries(DATE_KEYWORDS)) {
        if (text.includes(keyword)) {
            targetDate = new Date();
            targetDate.setDate(targetDate.getDate() + days);
            break;
        }
    }

    // 檢查相對天數
    if (!targetDate) {
        for (const { pattern, multiplier } of RELATIVE_DAY_PATTERNS) {
            const match = text.match(pattern);
            if (match) {
                const num = parseInt(match[1], 10);
                targetDate = new Date();
                targetDate.setDate(targetDate.getDate() + num * multiplier);
                break;
            }
        }
    }

    // 檢查星期
    if (!targetDate) {
        for (const [keyword, dayOfWeek] of Object.entries(WEEKDAY_MAP)) {
            if (text.includes(keyword)) {
                const today = new Date();
                const currentDay = today.getDay();
                let diff = dayOfWeek - currentDay;

                // 如果是下週的這一天
                if (text.includes('下週') || text.includes('下周') || text.includes('下禮拜')) {
                    diff += 7;
                } else if (diff <= 0) {
                    diff += 7; // 預設指未來的那一天
                }

                targetDate = new Date();
                targetDate.setDate(targetDate.getDate() + diff);
                break;
            }
        }
    }

    // 檢查具體日期格式 (MM/DD 或 M月D日)
    if (!targetDate) {
        const monthDayMatch = text.match(/(\d{1,2})[\/月](\d{1,2})[日]?/);
        if (monthDayMatch) {
            const month = parseInt(monthDayMatch[1], 10) - 1;
            const day = parseInt(monthDayMatch[2], 10);
            targetDate = new Date();
            targetDate.setMonth(month);
            targetDate.setDate(day);

            // 如果日期已過，設為明年
            if (targetDate < new Date()) {
                targetDate.setFullYear(targetDate.getFullYear() + 1);
            }
        }
    }

    // 設定時間
    if (targetDate && hour !== null) {
        targetDate.setHours(hour, 0, 0, 0);
    } else if (targetDate) {
        targetDate.setHours(23, 59, 0, 0); // 預設截止時間
    }

    return targetDate;
}

/**
 * 解析優先級
 */
function parsePriority(text, hasDate) {
    const lowerText = text.toLowerCase();

    for (const [quadrant, keywords] of Object.entries(PRIORITY_KEYWORDS)) {
        for (const kw of keywords) {
            if (lowerText.includes(kw.toLowerCase())) {
                return quadrant;
            }
        }
    }

    // 如果有截止日期且是近期，預設為 Q1
    if (hasDate) {
        const date = parseDate(text);
        if (date) {
            const hoursLeft = (date - new Date()) / (1000 * 60 * 60);
            if (hoursLeft < 24) return 'q1';
            if (hoursLeft < 72) return 'q2';
        }
    }

    return 'q2'; // 預設為 Q2 (計畫做)
}

/**
 * 解析標籤
 */
function parseTag(text) {
    const lowerText = text.toLowerCase();

    for (const [tag, keywords] of Object.entries(TAG_KEYWORDS)) {
        for (const kw of keywords) {
            if (lowerText.includes(kw.toLowerCase())) {
                return tag;
            }
        }
    }

    return 'life'; // 預設為生活
}

/**
 * 提取任務標題 (移除日期/時間相關詞)
 */
function extractTitle(text) {
    let title = text;

    // 移除日期關鍵字
    for (const keyword of Object.keys(DATE_KEYWORDS)) {
        title = title.replace(keyword, '');
    }

    // 移除時間關鍵字
    for (const keyword of Object.keys(TIME_KEYWORDS)) {
        title = title.replace(keyword, '');
    }

    // 移除星期關鍵字
    for (const keyword of Object.keys(WEEKDAY_MAP)) {
        title = title.replace(keyword, '');
    }

    // 移除 "要" "需要" "得" 等動詞
    title = title.replace(/^(要|需要|得|應該|必須|記得|別忘了)/g, '');

    // 移除相對時間表達
    title = title.replace(/\d+\s*(天|週|周|星期)(後|内)/g, '');

    // 清理空白
    title = title.replace(/\s+/g, ' ').trim();

    return title || text.trim();
}

/**
 * 主解析函數
 */
export function parseSmartInput(text) {
    if (!text || !text.trim()) {
        return null;
    }

    const dueDate = parseDate(text);
    const quadrant = parsePriority(text, !!dueDate);
    const tag = parseTag(text);
    const title = extractTitle(text);

    return {
        title,
        quadrant,
        tag,
        dueDate: dueDate ? dueDate.toISOString() : null,
        description: '',
        subtasks: [],
        // 解析信心度
        confidence: {
            title: 0.9,
            date: dueDate ? 0.8 : 0,
            priority: 0.7,
            tag: 0.6
        }
    };
}

/**
 * 自訂 Hook
 */
export function useSmartParse() {
    const parse = (text) => parseSmartInput(text);

    return { parse };
}

export default useSmartParse;
