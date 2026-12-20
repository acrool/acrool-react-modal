export default {
    coverageDirectory: 'coverage',
    preset: 'ts-jest',
    testEnvironment: 'jsdom',
    testMatch: ['<rootDir>/**/*.test.ts?(x)'],
    // 這些相依套件只發 ESM，要經過 transform 才能在 jest 裡載入
    transformIgnorePatterns: ['/node_modules/(?!(@acrool|motion|framer-motion|motion-dom|motion-utils)/)'],
    transform: {
        '^.+\\.(t|j)sx?$|^.+\\.mjs$': [
            '@swc/jest',
            {
                jsc: {
                    transform: {
                        react: {
                            runtime: 'automatic',
                        },
                    },
                },
            },
        ],
    },
    moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1',
        "\\.(css|scss)$": "<rootDir>/jest/styleMock.cjs",
    },
};

