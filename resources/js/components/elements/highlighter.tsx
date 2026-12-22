import type { ThemedToken } from "shiki/core";

export const tokenSpans = (tokens: ThemedToken[][]) => {
    return tokens.map((line) =>
        line.map((token, index) => (
            <span
                key={index}
                style={token.htmlStyle as React.CSSProperties}
                className="text-(--shiki-light) dark:text-(--shiki-dark)"
            >
                {token.content}
            </span>
        )),
    );
};
