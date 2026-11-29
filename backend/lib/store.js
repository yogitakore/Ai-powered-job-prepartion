import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "..", "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const DEFAULT_STORE = {
  users: [],
  prepStates: {},
};

let memoryStore = null;

function ensureStoreFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    fs.writeFileSync(STORE_PATH, JSON.stringify(DEFAULT_STORE, null, 2), "utf8");
  }
}

export function readStore() {
  if (memoryStore) {
    return memoryStore;
  }
  ensureStoreFile();
  try {
    const raw = fs.readFileSync(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    memoryStore = {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      prepStates:
        parsed.prepStates && typeof parsed.prepStates === "object"
          ? parsed.prepStates
          : {},
    };
  } catch {
    memoryStore = { users: [], prepStates: {} };
  }
  return memoryStore;
}

export function writeStore(data) {
  memoryStore = data;
  ensureStoreFile();
  const payload = JSON.stringify(data, null, 2);
  try {
    fs.writeFileSync(STORE_PATH, payload, "utf8");
  } catch (err) {
    if (err?.code === "EPERM" || err?.code === "EBUSY") {
      // OneDrive transient file lock fallback: write a fresh temp and copy/overwrite
      const tempPath = `${STORE_PATH}.tmp`;
      fs.writeFileSync(tempPath, payload, "utf8");
      try {
        fs.copyFileSync(tempPath, STORE_PATH);
      } finally {
        try {
          fs.unlinkSync(tempPath);
        } catch {
          // ignore cleanup failure
        }
      }
      return;
    }
    throw err;
  }
}

export function findUserByUsername(username) {
  const normalized = username.trim().toLowerCase();
  const store = readStore();
  return store.users.find((u) => u.username.toLowerCase() === normalized) || null;
}

export function findUserById(userId) {
  const store = readStore();
  return store.users.find((u) => u.id === userId) || null;
}

export function createUser(user) {
  const store = readStore();
  store.users.push(user);
  store.prepStates[user.id] = defaultPrepState();
  writeStore(store);
  return user;
}

export function defaultPrepState() {
  return {
    targetCompany: "Google",
    targetRole: "Software Engineer",
    experienceLevel: "Mid-Level",
    goalTitle: "Get Hired in Top Tech Company",
    location: "",
    roadmap: null,
    completedTaskIds: [],
    practiceSets: [],
    practiceAttempts: [],
    finalAssessments: [],
    interviews: [],
    resumeAnalyses: [],
    jobTargets: null,
    appliedJobs: [],
    recentActivity: [],
    streakDays: 1,
    updatedAt: new Date().toISOString(),
  };
}

export function getUserPrepState(userId) {
  const store = readStore();
  return {
    ...defaultPrepState(),
    ...(store.prepStates[userId] || {}),
  };
}

export function saveUserPrepState(userId, partialState) {
  const store = readStore();
  const current = {
    ...defaultPrepState(),
    ...(store.prepStates[userId] || {}),
  };
  const next = {
    ...current,
    ...partialState,
    updatedAt: new Date().toISOString(),
  };
  store.prepStates[userId] = next;
  writeStore(store);
  return next;
}

export function appendUserActivity(userId, actionLabel, kind = "completed") {
  const current = getUserPrepState(userId);
  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    label: actionLabel,
    kind,
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...(current.recentActivity || [])].slice(0, 20);
  return saveUserPrepState(userId, { recentActivity: updated });
}

export function resetUserPrepState(userId) {
  const store = readStore();
  const fresh = defaultPrepState();
  store.prepStates[userId] = fresh;
  writeStore(store);
  return fresh;
}
