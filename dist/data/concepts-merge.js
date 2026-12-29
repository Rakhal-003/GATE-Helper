// Merge by paper-specific child identity; the approved enhanced shared lessons replace their pilot entries.
(() => {
const entries=new Map((window.deepLessons||[]).map(l=>[l.id,l]));
for(const l of [...(window.csMathLessons||[]),...(window.daMathLessons||[]),...(window.sharedMathLessons||[]),...(window.csFoundationDepthLessons||[]),...(window.csSystemDepthLessons||[]),...(window.daDepthLessons||[])])entries.set(l.id,l);
window.deepLessons=Object.freeze([...entries.values()]);
})();
