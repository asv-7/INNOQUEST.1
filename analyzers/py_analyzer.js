export function detectPythonBugs(code) {
    const bugs = [];
    try {
        const lines = code.split(/\r?\n/);
        lines.forEach(line => {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) return;
            if (/^(if|for|while|def|class)\b/.test(trimmed) && !/:$/.test(trimmed)) {
                bugs.push({
                    title: "Missing Colon",
                    description: "Python block headers require a trailing colon.",
                    code: trimmed,
                    fix: trimmed + ":"
                });
            }
        });
        if (/\brange\s*\(/.test(code)) {
            bugs.push({
                title: "Range Off-by-One",
                description: "range(n) produces values from 0 to n-1; check loop bounds.",
                code: "range(5)",
                fix: "Adjust loop logic or use range(1, n+1) if needed"
            });
        }
    } catch (e) {}
    return bugs;
}
