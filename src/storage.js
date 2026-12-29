const STORAGE_KEY = 'cuckoo_hypesometer_progress_v1';

export class ProgressStorage {
  static load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
          highScores: parsed.highScores && typeof parsed.highScores === 'object' ? parsed.highScores : {},
        };
      }
    } catch {
      // Ignore storage errors (e.g., private browsing)
    }
    return { unlockedLevel: 1, highScores: {} };
  }

  static save(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }

  static recordLevelComplete(levelId, score, totalLevels) {
    const progress = this.load();
    const prevBest = Number(progress.highScores[levelId]) || 0;
    if (score > prevBest) {
      progress.highScores[levelId] = score;
    }
    if (levelId + 1 <= totalLevels) {
      progress.unlockedLevel = Math.max(progress.unlockedLevel, levelId + 1);
    }
    this.save(progress);
    return progress;
  }
}
