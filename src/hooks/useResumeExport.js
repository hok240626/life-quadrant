import { useMemo, useCallback } from 'react';
import { TAGS, QUADRANTS } from '../constants';

/**
 * Resume Export Hook - 生成履歷格式的成就報告
 */
export function useResumeExport(tasks) {

    // 取得里程碑任務（標記為重要成果）
    const getMilestoneTasks = useCallback(() => {
        return tasks.filter(t =>
            t.completed &&
            (t.isMilestone || t.quadrant === 'q2' || (t.title && t.title.includes('完成')))
        );
    }, [tasks]);

    // 按標籤分組的完成任務
    const tasksByTag = useMemo(() => {
        const grouped = {};

        tasks.filter(t => t.completed).forEach(task => {
            const tag = task.tag || 'life';
            if (!grouped[tag]) {
                grouped[tag] = [];
            }
            grouped[tag].push(task);
        });

        return grouped;
    }, [tasks]);

    // 統計數據
    const stats = useMemo(() => {
        const completed = tasks.filter(t => t.completed);

        return {
            totalCompleted: completed.length,
            q2Completed: completed.filter(t => t.quadrant === 'q2').length,
            byTag: Object.entries(tasksByTag).map(([tag, list]) => ({
                tag,
                label: TAGS[tag]?.label || tag,
                count: list.length
            })).sort((a, b) => b.count - a.count)
        };
    }, [tasks, tasksByTag]);

    // STAR 原則優化任務描述
    const optimizeDescription = useCallback((task) => {
        const title = task.title;
        const tag = task.tag;
        const quadrant = task.quadrant;

        // 動作詞增強
        const actionVerbs = {
            work: ['開發', '優化', '建置', '部署', '整合', '修復', '設計'],
            study: ['研究', '學習', '分析', '完成', '撰寫', '提交'],
            life: ['規劃', '執行', '改善', '建立', '維護'],
            health: ['達成', '完成', '堅持', '挑戰']
        };

        // 成果量化增強
        const resultEnhancements = {
            work: ['提升開發效率', '減少錯誤率', '優化系統性能', '改善用戶體驗'],
            study: ['深化專業知識', '建立理論基礎', '完成學術研究'],
            life: ['提升生活品質', '建立正向習慣', '改善時間管理'],
            health: ['增強身體素質', '保持健康習慣', '達成健身目標']
        };

        // 嘗試優化
        const verbs = actionVerbs[tag] || actionVerbs.life;
        const results = resultEnhancements[tag] || resultEnhancements.life;

        // 檢查標題是否已有動作詞
        const hasVerb = verbs.some(v => title.includes(v));

        let optimized = title;

        if (!hasVerb && title.length < 20) {
            // 添加動作詞
            const randomVerb = verbs[Math.floor(Math.random() * verbs.length)];
            optimized = `${randomVerb}${title}`;
        }

        // 添加成果（如果是 Q2 重要任務）
        if (quadrant === 'q2' && !title.includes('並') && !title.includes('，')) {
            const randomResult = results[Math.floor(Math.random() * results.length)];
            optimized = `${optimized}，${randomResult}`;
        }

        return optimized;
    }, []);

    // 生成履歷 JSON
    const generateResumeJSON = useCallback(() => {
        const completed = tasks.filter(t => t.completed);

        const resume = {
            generatedAt: new Date().toISOString(),
            summary: {
                totalTasksCompleted: completed.length,
                q2DeepWorkCompleted: completed.filter(t => t.quadrant === 'q2').length,
                categories: stats.byTag
            },
            achievements: Object.entries(tasksByTag).map(([tag, tagTasks]) => ({
                category: TAGS[tag]?.label || tag,
                items: tagTasks.slice(0, 10).map(task => ({
                    title: task.title,
                    optimizedDescription: optimizeDescription(task),
                    completedAt: task.completedAt,
                    priority: QUADRANTS[task.quadrant]?.title || task.quadrant
                }))
            })),
            statistics: {
                byQuadrant: {
                    q1: completed.filter(t => t.quadrant === 'q1').length,
                    q2: completed.filter(t => t.quadrant === 'q2').length,
                    q3: completed.filter(t => t.quadrant === 'q3').length,
                    q4: completed.filter(t => t.quadrant === 'q4').length,
                }
            }
        };

        return resume;
    }, [tasks, tasksByTag, stats, optimizeDescription]);

    // 生成 Markdown 格式履歷
    const generateMarkdown = useCallback(() => {
        const completed = tasks.filter(t => t.completed);

        let md = `# 個人成就報告\n\n`;
        md += `> 生成時間：${new Date().toLocaleString('zh-TW')}\n\n`;
        md += `## 📊 總覽\n\n`;
        md += `- ✅ 完成任務總數：**${completed.length}** 個\n`;
        md += `- 🌱 深度工作（Q2）：**${completed.filter(t => t.quadrant === 'q2').length}** 個\n\n`;

        md += `## 🏆 主要成就\n\n`;

        Object.entries(tasksByTag).forEach(([tag, tagTasks]) => {
            const label = TAGS[tag]?.label || tag;
            md += `### ${label}\n\n`;

            tagTasks.slice(0, 5).forEach(task => {
                const optimized = optimizeDescription(task);
                const date = new Date(task.completedAt).toLocaleDateString('zh-TW');
                md += `- **${optimized}** (${date})\n`;
            });

            md += `\n`;
        });

        md += `---\n\n`;
        md += `*由 LifeQuadrant 智慧生產力工具自動生成*\n`;

        return md;
    }, [tasks, tasksByTag, optimizeDescription]);

    // 下載 JSON
    const downloadJSON = useCallback(() => {
        const data = generateResumeJSON();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `LifeQuadrant_Resume_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, [generateResumeJSON]);

    // 下載 Markdown
    const downloadMarkdown = useCallback(() => {
        const md = generateMarkdown();
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `LifeQuadrant_Resume_${new Date().toISOString().split('T')[0]}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, [generateMarkdown]);

    // 複製到剪貼簿
    const copyToClipboard = useCallback(async () => {
        const md = generateMarkdown();
        try {
            await navigator.clipboard.writeText(md);
            return true;
        } catch (err) {
            console.error('Failed to copy:', err);
            return false;
        }
    }, [generateMarkdown]);

    // 取得優化後的成就列表（用於顯示預覽）
    const optimizedAchievements = useMemo(() => {
        return Object.entries(tasksByTag).map(([tag, tagTasks]) => ({
            tag,
            label: TAGS[tag]?.label || tag,
            items: tagTasks.slice(0, 5).map(task => ({
                original: task.title,
                optimized: optimizeDescription(task),
                completedAt: task.completedAt
            }))
        }));
    }, [tasksByTag, optimizeDescription]);

    return {
        stats,
        tasksByTag,
        optimizedAchievements,
        generateResumeJSON,
        generateMarkdown,
        downloadJSON,
        downloadMarkdown,
        copyToClipboard,
        optimizeDescription
    };
}

export default useResumeExport;
