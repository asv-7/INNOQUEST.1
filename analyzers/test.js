import { detectCBugs } from './c_analyzer.js';
import { detectJavaScriptBugs } from './js_analyzer.js';
import { detectPythonBugs } from './py_analyzer.js';
import { detectJavaBugs } from './java_analyzer.js';

function runTest(name, code, func) {
    console.log(`\n--- ${name} ---`);
    console.log(code);
    const bugs = func(code);
    if (bugs.length === 0) console.log('  (no bugs detected)');
    bugs.forEach((b, i) => {
        console.log(`  ${i+1}. ${b.title}: ${b.description}  [suggested fix: ${b.fix || 'n/a'}]`);
    });
}

console.log('Running simple analyzer tests');

runTest('C missing semicolon', 'int main(){\n    int x = 5\n    return 0;\n}', detectCBugs);
runTest('C pointer uninit', 'int main(){\n    int *p;\n    *p = 1;\n}', detectCBugs);

runTest('JS loose equality', 'if(a == b){console.log(1)}', detectJavaScriptBugs);
runTest('JS missing semicolon', 'return 5', detectJavaScriptBugs);
runTest('JS infinite loop', 'while(true){ }', detectJavaScriptBugs);

runTest('Python missing colon', 'if x > 5\n    print(x)', detectPythonBugs);

runTest('Java semicolon', 'int x = 3\nSystem.out.println(x);', detectJavaBugs);

console.log('\nDone.');
