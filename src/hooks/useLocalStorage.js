import { useState, useEffect } from 'react';

/**
 * 自訂 Hook：將狀態同步至 LocalStorage
 * @param {string} key - LocalStorage 的鍵名
 * @param {any} initialValue - 初始值
 */
export function useLocalStorage(key, initialValue) {
    // 初始化時從 LocalStorage 讀取
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    // 當值改變時同步到 LocalStorage
    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue));
        } catch (error) {
            console.error(`Error setting localStorage key "${key}":`, error);
        }
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
}

export default useLocalStorage;
