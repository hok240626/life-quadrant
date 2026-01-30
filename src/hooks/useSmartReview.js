import { useMemo } from 'react';

/**
 * Smart Review Hook - 分析週期回顧數據
 */
export function useSmartReview(tasks, playerData) {

    // 取得最近 N 天的任務
    const getTasksInRange = (days) => {
        const now = new Date();
        const startDate = new Date(now);
        startDate.setDate(startDate.getDate() - days);
        startDate.setHours(0, 0, 0, 0);

        return tasks.filter(t => {
            if (!t.completedAt) return false;
            const completed = new Date(t.completedAt);
            return completed >= startDate;
        });
    };

    // 本週完成的任務
    const thisWeekTasks = useMemo(() => getTasksInRange(7), [tasks]);

    // 上週完成的任務
    const lastWeekTasks = useMemo(() => {
        const now = new Date();
        const weekAgo = new Date(now);
        weekAgo.setDate(weekAgo.getDate() - 7);
        const twoWeeksAgo = new Date(now);
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

        return tasks.filter(t => {
            if (!t.completedAt) return false;
            const completed = new Date(t.completedAt);
            return completed >= twoWeeksAgo && completed < weekAgo;
        });
    }, [tasks]);

    // 計算週比較
    const weekComparison = useMemo(() => {
        const thisWeekCount = thisWeekTasks.length;
        const lastWeekCount = lastWeekTasks.length;
        const diff = lastWeekCount > 0
            ? Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100)
            : thisWeekCount > 0 ? 100 : 0;

        return {
            thisWeek: thisWeekCount,
            lastWeek: lastWeekCount,
            difference: diff,
            improved: diff >= 0
        };
    }, [thisWeekTasks, lastWeekTasks]);

    // 按標籤分析
    const tagAnalysis = useMemo(() => {
        const analysis = {};

        thisWeekTasks.forEach(task => {
            const tag = task.tag || 'life';
            if (!analysis[tag]) {
                analysis[tag] = { completed: 0, xpGained: 0 };
            }
            analysis[tag].completed++;
            // 根據象限計算 XP
            const xpMap = { q1: 30, q2: 50, q3: 15, q4: 5 };
            analysis[tag].xpGained += xpMap[task.quadrant] || 20;
        });

        return Object.entries(analysis)
            .map(([tag, data]) => ({ tag, ...data }))
            .sort((a, b) => b.completed - a.completed);
    }, [thisWeekTasks]);

    // 找出進展緩慢的標籤（本週完成數少於上週）
    const slowProgressTags = useMemo(() => {
        const thisWeekByTag = {};
        const lastWeekByTag = {};

        thisWeekTasks.forEach(t => {
            const tag = t.tag || 'life';
            thisWeekByTag[tag] = (thisWeekByTag[tag] || 0) + 1;
        });

        lastWeekTasks.forEach(t => {
            const tag = t.tag || 'life';
            lastWeekByTag[tag] = (lastWeekByTag[tag] || 0) + 1;
        });

        const slow = [];
        Object.keys(lastWeekByTag).forEach(tag => {
            const thisCount = thisWeekByTag[tag] || 0;
            const lastCount = lastWeekByTag[tag];
            if (thisCount < lastCount) {
                slow.push({
                    tag,
                    thisWeek: thisCount,
                    lastWeek: lastCount,
                    decline: Math.round(((lastCount - thisCount) / lastCount) * 100)
                });
            }
        });

        return slow.sort((a, b) => b.decline - a.decline);
    }, [thisWeekTasks, lastWeekTasks]);

    // 找出進展超前的標籤
    const fastProgressTags = useMemo(() => {
        const thisWeekByTag = {};
        const lastWeekByTag = {};

        thisWeekTasks.forEach(t => {
            const tag = t.tag || 'life';
            thisWeekByTag[tag] = (thisWeekByTag[tag] || 0) + 1;
        });

        lastWeekTasks.forEach(t => {
            const tag = t.tag || 'life';
            lastWeekByTag[tag] = (lastWeekByTag[tag] || 0) + 1;
        });

        const fast = [];
        Object.keys(thisWeekByTag).forEach(tag => {
            const thisCount = thisWeekByTag[tag];
            const lastCount = lastWeekByTag[tag] || 0;
            if (thisCount > lastCount && lastCount > 0) {
                fast.push({
                    tag,
                    thisWeek: thisCount,
                    lastWeek: lastCount,
                    growth: Math.round(((thisCount - lastCount) / lastCount) * 100)
                });
            }
        });

        return fast.sort((a, b) => b.growth - a.growth);
    }, [thisWeekTasks, lastWeekTasks]);

    // 分析產出高峰期（按時間）
    const peakHours = useMemo(() => {
        const hourCounts = Array(24).fill(0);

        thisWeekTasks.forEach(task => {
            if (task.completedAt) {
                const hour = new Date(task.completedAt).getHours();
                hourCounts[hour]++;
            }
        });

        const maxCount = Math.max(...hourCounts);
        const peakHour = hourCounts.indexOf(maxCount);

        // 分類時段
        let peakPeriod = '無資料';
        if (peakHour >= 6 && peakHour < 12) peakPeriod = '上午 (6:00-12:00)';
        else if (peakHour >= 12 && peakHour < 14) peakPeriod = '中午 (12:00-14:00)';
        else if (peakHour >= 14 && peakHour < 18) peakPeriod = '下午 (14:00-18:00)';
        else if (peakHour >= 18 && peakHour < 22) peakPeriod = '晚上 (18:00-22:00)';
        else peakPeriod = '深夜/凌晨';

        return {
            hourCounts,
            peakHour,
            peakPeriod,
            maxCount
        };
    }, [thisWeekTasks]);

    // Q2 深度工作比例
    const q2Ratio = useMemo(() => {
        if (thisWeekTasks.length === 0) return 0;
        const q2Count = thisWeekTasks.filter(t => t.quadrant === 'q2').length;
        return Math.round((q2Count / thisWeekTasks.length) * 100);
    }, [thisWeekTasks]);

    // 生成 AI 建議
    const aiSuggestions = useMemo(() => {
        const suggestions = [];

        // 根據緩慢進展的標籤建議
        if (slowProgressTags.length > 0) {
            const slow = slowProgressTags[0];
            const tagLabels = { work: '工作', study: '學業', life: '生活', health: '健康' };
            suggestions.push({
                type: 'improvement',
                title: `${tagLabels[slow.tag] || slow.tag}進度需要關注`,
                content: `本週「${tagLabels[slow.tag] || slow.tag}」類任務完成數較上週減少 ${slow.decline}%。建議將此類任務安排在您的高產時段（${peakHours.peakPeriod}），以提升完成率。`,
                priority: 'high'
            });
        }

        // 根據 Q2 比例建議
        if (q2Ratio < 30 && thisWeekTasks.length > 3) {
            suggestions.push({
                type: 'strategy',
                title: '增加深度工作時間',
                content: `本週 Q2（計畫做）任務只佔 ${q2Ratio}%。建議增加重要但不緊急的深度工作，這類任務能帶來最大的長期成長。`,
                priority: 'medium'
            });
        } else if (q2Ratio >= 50) {
            suggestions.push({
                type: 'praise',
                title: '深度工作表現優秀！',
                content: `恭喜！本週 ${q2Ratio}% 的任務都是 Q2 深度工作，你正在正確的軌道上建立長期價值。`,
                priority: 'low'
            });
        }

        // 根據進度超前建議
        if (fastProgressTags.length > 0) {
            const fast = fastProgressTags[0];
            const tagLabels = { work: '工作', study: '學業', life: '生活', health: '健康' };
            suggestions.push({
                type: 'praise',
                title: `${tagLabels[fast.tag] || fast.tag}進展超前`,
                content: `本週「${tagLabels[fast.tag] || fast.tag}」類任務比上週增加 ${fast.growth}%！繼續保持這個動力。`,
                priority: 'low'
            });
        }

        // 根據連續天數
        if (playerData?.streak >= 7) {
            suggestions.push({
                type: 'praise',
                title: '連續紀錄達成！',
                content: `你已連續 ${playerData.streak} 天保持產出，這種持續性會幫助你建立強大的習慣。`,
                priority: 'low'
            });
        }

        return suggestions;
    }, [slowProgressTags, fastProgressTags, peakHours, q2Ratio, playerData]);

    // 生成 AI 鼓勵金句
    const aiEncouragement = useMemo(() => {
        const encouragements = {
            excellent: [
                '你正在用行動證明：成功是日復一日的堅持，而非一時的衝刺。繼續前進！',
                '每一個完成的任務都在建構更好的你。這週的努力，未來的你會感激。',
                '數據不會說謊——你正在成為時間管理的專家。',
            ],
            good: [
                '進步是一個過程，不是終點。你正走在正確的道路上。',
                '即使是小步驟，持續前進就會到達目的地。繼續加油！',
                '你已經證明了自己的執行力，下週讓我們更上一層樓。',
            ],
            needsWork: [
                '每個專家都曾是初學者。重要的是你今天選擇開始。',
                '過去的一週是學習的機會，下週就是展現成長的舞台。',
                '不必追求完美，只需比昨天進步一點點。',
            ]
        };

        let level;
        if (weekComparison.difference >= 20 || q2Ratio >= 40) {
            level = 'excellent';
        } else if (weekComparison.difference >= 0 || thisWeekTasks.length > 0) {
            level = 'good';
        } else {
            level = 'needsWork';
        }

        const quotes = encouragements[level];
        return quotes[Math.floor(Math.random() * quotes.length)];
    }, [weekComparison, q2Ratio, thisWeekTasks]);

    return {
        thisWeekTasks,
        lastWeekTasks,
        weekComparison,
        tagAnalysis,
        slowProgressTags,
        fastProgressTags,
        peakHours,
        q2Ratio,
        aiSuggestions,
        aiEncouragement
    };
}

export default useSmartReview;
