export function detectCBugs(code) {
    const bugs = [];
    try {
        // break into lines for simple structural analysis
        const lines = code.split(/\r?\n/);
        lines.forEach((line, idx) => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) return;
            const lastChar = trimmed.charAt(trimmed.length - 1);
            // if line doesn't end in ; { } or : we might be missing a semicolon
            if (!/[;{}:]$/.test(trimmed) && /[A-Za-z0-9)\]]$/.test(trimmed)) {
                bugs.push({
                    title: "Missing Semicolon",
                    description: "C statements must end with a semicolon.",
                    code: trimmed,
                    fix: trimmed + ";"
                });
            }
        });

        // array loop bounds heuristic
        if (/for\s*\([^;]*;\s*\w+\s*<=\s*\d+;/m.test(code)) {
            bugs.push({
                title: "Array Out of Bounds",
                description: "Loop condition uses <= on an index which may exceed size.",
                code: "for(... <= N; ...)",
                fix: "Use < instead of <= or adjust bounds"
            });
        }

        // uninitialized pointer usage
        if (/\bint\s*\*\s*(\w+)\s*;/.test(code)) {
            const ptr = RegExp.$1;
            const pattern = new RegExp(`\b${ptr}\b\s*=`, "m");
            if (pattern.test(code) && !new RegExp(`\b${ptr}\b\s*=\s*malloc`).test(code)) {
                bugs.push({
                    title: "Uninitialized Pointer",
                    description: "Pointer used without allocation or assignment.",
                    code: `int *${ptr}; ... ${ptr} = ...`,
                    fix: "Allocate or assign pointer before use"
                });
            }
        }

        // malloc without free anywhere in file
        if (/\bmalloc\s*\(/.test(code) && !/\bfree\s*\(/.test(code)) {
            bugs.push({
                title: "Memory Leak",
                description: "Allocation with malloc but no corresponding free detected.",
                code: "malloc(...)",
                fix: "Call free(ptr) when done"
            });
        }

        // printf/scanf requires stdio include
        if (/\bprintf\s*\(/.test(code) && !/#include\s*<stdio\.h>/.test(code)) {
            bugs.push({
                title: "Missing Include",
                description: "Using printf/scanf without including <stdio.h>.",
                code: "printf(...)",
                fix: "#include <stdio.h>"
            });
        }
    } catch (e) {
        // swallow errors to keep analyzer safe
    }
    return bugs;
}
