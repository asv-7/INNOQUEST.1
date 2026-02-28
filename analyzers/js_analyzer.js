export function detectJavaScriptBugs(code) {
    const bugs = [];
    try {
        const lines = code.split(/\r?\n/);
        lines.forEach(line => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*")) return;
            // missing semicolon at end of simple statements
            if (!/[;{}]$/.test(trimmed) && /\b(return|let|const|var|break|continue|throw)\b/.test(trimmed)) {
                bugs.push({
                    title: "Missing Semicolon",
                    description: "Statements in JavaScript typically end with a semicolon.",
                    code: trimmed,
                    fix: trimmed + ";"
                });
            }
        });
        // loose equality
        if (/\b==\b/.test(code) && !/===/.test(code)) {
            bugs.push({
                title: "Loose Equality (==)",
                description: "Use === instead of == for strict comparison.",
                code: "a == b",
                fix: "a === b"
            });
        }
        // scope issues
        if (/{\s*(let|const)\s+\w+/.test(code) && /return\s+\w+/.test(code)) {
            bugs.push({
                title: "Variable Scope",
                description: "Block-scoped variable may be used outside its block.",
                code: "{let x;} return x;",
                fix: "Declare variable outside block or restructure code."
            });
        }
        // infinite loop detection
        if (/while\s*\(\s*true\s*\)/.test(code) && !/break/.test(code)) {
            bugs.push({
                title: "Infinite Loop",
                description: "Loop condition is always true and there's no break statement.",
                code: "while(true) {...}",
                fix: "Use a proper condition or include a break."
            });
        }
    } catch (e) { /* keep analyzer safe */ }
    return bugs;
}
