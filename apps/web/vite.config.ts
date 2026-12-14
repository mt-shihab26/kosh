import { wayfinder } from "@laravel/vite-plugin-wayfinder";
import { bunny } from "laravel-vite-plugin/fonts";
import { defineConfig, lazyPlugins } from "vite-plus";

import inertia from "@inertiajs/vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import laravel from "laravel-vite-plugin";

export default defineConfig({
    resolve: {
        tsconfigPaths: true,
    },
    plugins: lazyPlugins(() => [
        laravel({
            input: ["resources/css/app.css", "resources/js/app.tsx"],
            refresh: true,
            fonts: [
                bunny("Instrument Sans", {
                    weights: [400, 500, 600],
                }),
            ],
        }),
        inertia(),
        react({ compiler: true }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ]),
    server: {
        watch: {
            ignored: [
                "**/.agents/**",
                "**/.claude/**",
                "**/.cursor/**",
                "**/.junie/**",
                "**/vendor/**",
            ],
        },
    },

    lint: {
        ignorePatterns: [
            "node_modules/**",
            "public/**",
            "bootstrap/ssr/**",
            "storage/**",
            "target/**",
            "markup/**",
        ],
        options: {
            denyWarnings: true,
            typeAware: true,
            typeCheck: true,
        },
    },
    fmt: {
        printWidth: 100,
        tabWidth: 4,
        singleQuote: false,
        semi: true,
        singleAttributePerLine: false,
        htmlWhitespaceSensitivity: "css",
        ignorePatterns: [
            "AGENTS.md",
            "**/storage/**",
            "**/target/**",
            "**/.agents/**",
            "**/.claude/**",
            "**/.cursor/**",
            "**/.junie/**",
            "resources/views/**",
            "resources/js/components/ui/**",
        ],
        sortTailwindcss: { stylesheet: "resources/css/app.css" },
        overrides: [
            {
                files: ["*.yml", "*.yaml"],
                options: { tabWidth: 2 },
            },
        ],
    },
    test: {
        include: ["resources/js/tests/**/*.test.ts"],
        environment: "node",
        passWithNoTests: true,
    },
});
