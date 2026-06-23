import type { Config } from 'jest';
import nextJest from 'next/jest.js';

const createJestConfig = nextJest({
  // Load next.config and .env files into the test environment
  dir: './',
});

const config: Config = {
  // 기본은 node — 도메인 로직 테스트(zodiac/jobs/profile)를 빠르게 유지한다.
  // 컴포넌트 테스트(.test.tsx)는 파일 상단 `@jest-environment jsdom` 도크블록으로 전환한다.
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  // Playwright E2E 스펙은 Jest가 수집하지 않도록 e2e 디렉터리를 제외한다.
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/e2e/'],
};

export default createJestConfig(config);
