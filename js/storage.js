const STORAGE_KEY = 'todo_list_tasks_v1';
const THEME_STORAGE_KEY = 'todo_list_theme_v1';

const TaskStorage = {
  getTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error('Gagal membaca data dari localStorage:', error);
      return [];
    }
  },

  saveTasks(tasks) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Gagal menyimpan data ke localStorage:', error);
    }
  },

  getTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch (error) {
      console.error('Gagal membaca tema dari localStorage:', error);
      return null;
    }
  },

  saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      console.error('Gagal menyimpan tema ke localStorage:', error);
    }
  }
};
