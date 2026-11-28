import { httpCup, httpProjects, httpUsers } from './http';
import { llm } from './llm';
import { mockCup, mockProjects, mockUsers } from './mock';

const source = process.env.EXPO_PUBLIC_DATA_SOURCE === 'http' ? 'http' : 'mock';

export const api = {
  source,
  projects: source === 'http' ? httpProjects : mockProjects,
  users: source === 'http' ? httpUsers : mockUsers,
  cup: source === 'http' ? httpCup : mockCup,
  llm,
};

export * from './types';
