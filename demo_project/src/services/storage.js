const USER_STORAGE_KEY = 'demo_project_current_user';

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.id ||
      !parsed.login ||
      !parsed.role
    ) {
      localStorage.removeItem(USER_STORAGE_KEY);
      return null;
    }

    return {
      id: parsed.id,
      login: parsed.login,
      fullName: parsed.fullName || parsed.login,
      role: parsed.role,
    };
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

export function saveStoredUser(user) {
  if (!user) {
    clearStoredUser();
    return;
  }

  const payload = {
    id: user.id,
    login: user.login,
    fullName: user.fullName || user.login,
    role: user.role,
  };

  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(payload));
}

export function clearStoredUser() {
  localStorage.removeItem(USER_STORAGE_KEY);
}