export function detectJavaBugs(code) {
    const bugs = [];
    try {
        const lines = code.split(/\r?\n/);
        lines.forEach(line => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("import") || trimmed.startsWith("package")) return;
            if (!/[;{}]$/.test(trimmed) && /\b(int|double|String|boolean|char|long|float|return)\b/.test(trimmed)) {
                bugs.push({
                    title: "Missing Semicolon",
                    description: "Most Java statements must end in a semicolon.",
                    code: trimmed,
                    fix: trimmed + ";"
                });
            }
        });
        // simple null pointer risk: calling method on object but no null check anywhere
        if (/\bnew\s+\w+\s*\(\)/.test(code) && /\.[a-zA-Z_]\w*\(/.test(code) && !/!=\s*null/.test(code)) {
            bugs.push({
                title: "Null Pointer Risk",
                description: "Method call on object may throw NullPointerException; consider null check.",
                code: "obj.method()",
                fix: "Check obj != null before calling method"
            });
        }
    } catch (e) {}
    return bugs;
}
