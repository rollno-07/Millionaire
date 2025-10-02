// Simple in-memory storage for demo purposes
// In a real app, you would use AsyncStorage, SecureStore, or a backend API

let userData: string | null = null;

export const storage = {
  async getItem(key: string): Promise<string | null> {
    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 100));
    return key === "user" ? userData : null;
  },

  async setItem(key: string, value: string): Promise<void> {
    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (key === "user") {
      userData = value;
    }
  },

  async removeItem(key: string): Promise<void> {
    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (key === "user") {
      userData = null;
    }
  },
};
