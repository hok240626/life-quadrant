import { useMemo, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { LEVEL_THRESHOLDS, LEVEL_TITLES, SKILLS, QUADRANTS, TAGS, ACHIEVEMENTS } from '../constants';

/**
 * RPG 玩家數據 Hook
 */
export function usePlayerStats() {
    const [playerData, setPlayerData] = useLocalStorage('life-quadrant-player', {
        totalXP: 0,
        skills: {
            intel: 0,
            wisdom: 0,
            strength: 0,
            charm: 0
        },
        totalCompleted: 0,
        q2Completed: 0,
        streak: 0,
        lastCompletedDate: null,
        unlockedAchievements: [],
        completionHistory: [] // 記錄每天完成數
    });

    // 計算當前等級
    const level = useMemo(() => {
        let lvl = 1;
        for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
            if (playerData.totalXP >= LEVEL_THRESHOLDS[i]) {
                lvl = i + 1;
            }
        }
        return lvl;
    }, [playerData.totalXP]);

    // 當前等級標題
    const levelTitle = useMemo(() => {
        return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
    }, [level]);

    // 當前等級進度
    const levelProgress = useMemo(() => {
        const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;
        const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] * 1.5;
        const xpInLevel = playerData.totalXP - currentThreshold;
        const xpNeeded = nextThreshold - currentThreshold;
        return {
            current: xpInLevel,
            needed: xpNeeded,
            percentage: Math.min(100, Math.round((xpInLevel / xpNeeded) * 100))
        };
    }, [playerData.totalXP, level]);

    // 檢查連續天數
    const checkStreak = useCallback(() => {
        const today = new Date().toDateString();
        const lastDate = playerData.lastCompletedDate;

        if (!lastDate) return 0;

        const last = new Date(lastDate);
        const diff = Math.floor((new Date(today) - last) / (1000 * 60 * 60 * 24));

        if (diff === 0) return playerData.streak; // 同一天
        if (diff === 1) return playerData.streak; // 連續
        return 0; // 中斷
    }, [playerData.lastCompletedDate, playerData.streak]);

    // 計算連續天數加成倍率
    const streakMultiplier = useMemo(() => {
        const streak = playerData.streak;
        if (streak >= 30) return 2.0;
        if (streak >= 14) return 1.8;
        if (streak >= 7) return 1.5;
        if (streak >= 3) return 1.2;
        return 1.0;
    }, [playerData.streak]);

    // 完成任務時獎勵經驗值
    const rewardXP = useCallback((task) => {
        const quadrant = QUADRANTS[task.quadrant];
        const tag = TAGS[task.tag];
        const baseXP = quadrant?.xp || 20;
        const actualXP = Math.round(baseXP * streakMultiplier);
        const skillId = tag?.skill || 'charm';

        const today = new Date().toDateString();
        const lastDate = playerData.lastCompletedDate;

        // 計算新的連續天數
        let newStreak = playerData.streak;
        if (lastDate !== today) {
            const last = lastDate ? new Date(lastDate) : null;
            const diff = last ? Math.floor((new Date(today) - last) / (1000 * 60 * 60 * 24)) : 999;
            newStreak = diff === 1 ? playerData.streak + 1 : 1;
        }

        setPlayerData(prev => ({
            ...prev,
            totalXP: prev.totalXP + actualXP,
            skills: {
                ...prev.skills,
                [skillId]: prev.skills[skillId] + Math.round(actualXP * 0.5)
            },
            totalCompleted: prev.totalCompleted + 1,
            q2Completed: task.quadrant === 'q2' ? prev.q2Completed + 1 : prev.q2Completed,
            streak: newStreak,
            lastCompletedDate: today,
            completionHistory: [
                ...prev.completionHistory.slice(-30), // 只保留最近 30 天
                { date: today, taskId: task.id, xp: actualXP }
            ]
        }));

        return { xp: actualXP, skill: skillId, skillPoints: Math.round(actualXP * 0.5) };
    }, [setPlayerData, playerData, streakMultiplier]);

    // 檢查並解鎖成就
    const checkAchievements = useCallback(() => {
        const statsForCheck = {
            totalCompleted: playerData.totalCompleted,
            q2Completed: playerData.q2Completed,
            streak: playerData.streak,
            level,
            skills: playerData.skills
        };

        const newUnlocked = [];

        Object.values(ACHIEVEMENTS).forEach(achievement => {
            if (!playerData.unlockedAchievements.includes(achievement.id)) {
                if (achievement.condition(statsForCheck)) {
                    newUnlocked.push(achievement.id);
                }
            }
        });

        if (newUnlocked.length > 0) {
            setPlayerData(prev => ({
                ...prev,
                unlockedAchievements: [...prev.unlockedAchievements, ...newUnlocked]
            }));
        }

        return newUnlocked.map(id => ACHIEVEMENTS[id]);
    }, [playerData, level, setPlayerData]);

    // 獲取所有成就及其狀態
    const allAchievements = useMemo(() => {
        return Object.values(ACHIEVEMENTS).map(a => ({
            ...a,
            unlocked: playerData.unlockedAchievements.includes(a.id)
        }));
    }, [playerData.unlockedAchievements]);

    return {
        playerData,
        level,
        levelTitle,
        levelProgress,
        streak: playerData.streak,
        streakMultiplier,
        skills: playerData.skills,
        totalXP: playerData.totalXP,
        rewardXP,
        checkAchievements,
        allAchievements,
        unlockedCount: playerData.unlockedAchievements.length,
        totalAchievements: Object.keys(ACHIEVEMENTS).length
    };
}

export default usePlayerStats;
