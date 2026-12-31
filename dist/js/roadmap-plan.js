/* Calendar inputs are local YYYY-MM-DD strings. UTC day arithmetic avoids DST
   changing the number of study days. No clock, storage or DOM reads. */
(() => {
  'use strict';
  const day = value => Date.parse(value + 'T00:00:00Z') / 86400000;
  const date = value => new Date(value * 86400000).toISOString().slice(0, 10);
  const correct = a => a.decision !== 'skip' && a.correct !== false &&
    (a.status === 'correct' || (a.status == null && a.correct === true));
  const fits = (cost, limit) => cost <= limit + 1e-9;

  window.GD_ROADMAP_PLAN = function plan(syllabus, state, settings, today) {
    const {track, graph = {}, weights = {}, overrides = {}, estimates = {}, papers = [],
      knownSubjects = [], questions = [], hoursPerWeek, topicHours} = settings;
    const start = day(settings.startDate), now = day(today), end = day(settings.examDate);
    const elapsed = Math.max(0, now - start);
    const week = start + 7 * Math.floor(elapsed / 7);
    const weekStart = date(week);
    const expired = end <= now;
    const availableHours = Math.max(0, end - now) * hoursPerWeek / 7;
    const weekBudget = expired ? 0 : Math.min(7, end - week) * hoursPerWeek / 7;
    const saved = new Set(settings.weekStart === weekStart ? settings.weeklyTasks : []);
    const subjects = syllabus.filter(s => s.track === track || s.track === 'GA')
      .map(s => ({id:s.id, title:s.title, marks:weights.marks?.[s.id] || 0,
        completed:0, total:s.topics.length}))
      .sort((a,b) => b.marks - a.marks);

    const byQuestion = new Map(), byTopic = new Map(), retiredByTopic = new Map();
    for (const q of [...questions, ...(state.customQuestions || [])]) {
      if (!q || byQuestion.has(q.id) || ![track,'GA'].includes(q.track)) continue;
      byQuestion.set(q.id, q);
      if (!q.topicId) continue;
      const key = q.subject + '/' + q.topicId;
      const target = q.retired ? retiredByTopic : byTopic;
      if (!target.has(key)) target.set(key, []);
      target.get(key).push(q.id);
    }
    const solved = new Set((state.attempts || []).filter(correct).map(a => a.id || a.questionId));
    const records = new Map(), tasksById = new Map(), reviews = [];
    function task(id, fields, automatic) {
      const item = {id,...fields,done:overrides[id] ?? automatic};
      tasksById.set(id, item);
      return item;
    }
    // Keep earlier review occurrences checked after the app advances nextRevision.
    // Using the due date in the ID avoids carrying a tick to the next revision.
    function review(prefix, fields, due, resolved) {
      for (const id of saved) {
        if (id.startsWith(prefix + ':') && id !== prefix + ':' + due)
          task(id, fields, true);
      }
      if (typeof due !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(due) ||
          !Number.isFinite(day(due)) || date(day(due)) !== due || due > today) return;
      const item = task(prefix + ':' + due, fields, !!resolved);
      if (!item.done) reviews.push({item,due});
    }
    for (const subject of subjects) {
      const source = syllabus.find(s => s.id === subject.id);
      for (const t of source.topics) {
        const key = subject.id + '/' + t.id;
        const progress = state.progress?.[t.sharedKey || subject.id + ':' + t.id] || {};
        const pool = byTopic.get(key) || [];
        const known = knownSubjects.includes(subject.id) || ['practiced','mastered'].includes(progress.status);
        const lessonDone = known || ['learning','needs-revision'].includes(progress.status);
        const required = Math.min(3,pool.length);
        // Historical correct attempts retain credit even though those IDs are no longer assigned.
        const correctCount = [...pool, ...(retiredByTopic.get(key)||[])].filter(id => solved.has(id)).length;
        const hours = estimates[key] ?? topicHours;
        const info = {subject:subject.id, topic:t.id, title:t.title};
        const steps = [task('lesson:' + key, {...info,kind:'lesson',hours:pool.length ? hours/2 : hours}, lessonDone)];
        if (pool.length) steps.push(task('practice:' + key, {...info,kind:'practice',hours:hours/2,
          questionId:pool.find(id => !solved.has(id)) || pool[0],correctCount,required}, known || correctCount >= required));
        const done = steps.every(step => step.done);
        if (done) subject.completed++;
        records.set(key, {info,steps,done,requires:graph[key] || []});
        review('revision:' + key, {...info,kind:'revision',hours:hours/2}, progress.nextRevision, false);
      }
    }
    for (const m of state.mistakes || []) {
      const mistakeId = m.id || m.questionId;
      const q = byQuestion.get(mistakeId);
      const subject = q?.subject || m.subject;
      const s = subjects.find(s => s.id === subject);
      if (!s) continue;
      const key = subject + '/' + q?.topicId;
      const info = records.get(key)?.info || {subject,title:s.title};
      review('mistake:' + mistakeId, {...info,kind:'mistake',mistakeId,
        hours:(estimates[key] ?? topicHours)/2}, m.nextRevision || weekStart, m.resolved);
    }
    // Alternate revision and mistake work before adding more from the backlog.
    reviews.sort((a,b) => a.due.localeCompare(b.due));
    const firstOther = reviews.findIndex(r => r.item.kind !== reviews[0].item.kind);
    if (firstOther > 1) reviews.splice(1,0,...reviews.splice(firstOther,1));

    // Walk each priority-ranked subject in syllabus order, recursively moving
    // its prerequisites ahead of dependents, even across subject boundaries.
    const ordered = [], seen = new Set();
    function visit(key) {
      if (seen.has(key) || !records.has(key)) return;
      seen.add(key);
      const record = records.get(key);
      if (!record.done) record.requires.forEach(visit);
      ordered.push(key);
    }
    records.forEach((_,key) => visit(key));
    const total = records.size;
    const completed = subjects.reduce((sum,s) => sum + s.completed, 0);
    const baseline = Math.min(total, Math.max(0, settings.baseline || 0));
    const planned = expired ? total : baseline + Math.floor((total - baseline) * elapsed / (end - start));

    const attempts = [state.pyqSheet,...(state.pyqAttempts || [])].filter(Boolean);
    const submitted = new Set(attempts.filter(a => a.submittedAt != null).map(a => a.paperId));
    const drafts = new Set(attempts.filter(a => a.submittedAt == null).map(a => a.paperId));
    const exams = papers.filter(p => p.paper === track && p.durationMinutes > 0)
      .sort((a,b) => Number(drafts.has(b.id)) - Number(drafts.has(a.id)) || b.year - a.year)
      .map(p => task('paper:' + p.id, {kind:'paper',title:'GATE ' + p.id,
        paperId:p.id,hours:p.durationMinutes/60}, submitted.has(p.id) && !drafts.has(p.id)));
    const nextExam = exams.find(t => !t.done);

    // Preserve checked work and the current week. New due reviews can displace
    // unfinished work. Unscheduled tasks never accumulate on a missed week.
    const selected = new Map();
    let weeklyHours = 0;
    function add(item) {
      if (!item || selected.has(item.id) || !fits(weeklyHours + item.hours,weekBudget)) return;
      selected.set(item.id,item);
      weeklyHours += item.hours;
    }
    const prior = [...saved].map(id => tasksById.get(id)).filter(Boolean);
    prior.filter(t => t.done).forEach(add);
    reviews.forEach(r => add(r.item));
    // Rebuild pending lessons from the graph. A previously covered prerequisite
    // may have been reopened, making a saved dependent premature.
    prior.filter(t => !t.done && !['lesson','practice'].includes(t.kind)).forEach(add);
    if (nextExam && (drafts.has(nextExam.paperId) || completed === total)) add(nextExam);
    // Reserve space for lessons from two subjects. A lesson can only move
    // forward with all unfinished prerequisite steps, in their original order.
    const lessonSubjects = new Set([...selected.values()].filter(t => t.kind === 'lesson').map(t => t.subject));
    const lessons = ordered.map(key => records.get(key)).filter(row => !row.steps[0].done);
    function bundle(row) {
      const pending = new Map(), visited = new Set();
      function include(key) {
        const prerequisite = records.get(key);
        if (!prerequisite || prerequisite.done || visited.has(key)) return;
        visited.add(key);
        prerequisite.requires.forEach(include);
        for (const step of prerequisite.steps) pending.set(step.id,step);
      }
      row.requires.forEach(include);
      pending.set(row.steps[0].id,row.steps[0]);
      return [...pending.values()].filter(t => !t.done && !selected.has(t.id));
    }
    if (lessonSubjects.size < 2) {
      const candidates = lessons.map(bundle);
      const room = weekBudget - weeklyHours;
      const cost = steps => steps.reduce((sum,t) => sum + t.hours,0);
      const mixed = steps => new Set([...lessonSubjects,...steps.filter(t=>t.kind==='lesson').map(t=>t.subject)]).size >= 2;
      // Keep the highest priority feasible pair, even with unequal estimates.
      for (const first of candidates) {
        if (!fits(cost(first),room)) continue;
        if (mixed(first)) { first.forEach(add); break; }
        const other = candidates.find(second => second.at(-1).subject !== first.at(-1).subject &&
          fits(cost([...new Set([...first,...second])]),room));
        if (other) { first.forEach(add); other.forEach(add); break; }
      }
    }
    const covered = new Set(ordered.filter(key => records.get(key).done));
    for (const key of ordered) {
      const row = records.get(key);
      if (row.done || row.requires.some(k => records.has(k) && !covered.has(k))) continue;
      for (const step of row.steps) {
        if (!step.done) add(step);
        if (!step.done && !selected.has(step.id)) break;
      }
      if (row.steps.every(t => t.done || selected.has(t.id))) covered.add(key);
    }
    if (!prior.some(t => t.kind === 'paper')) add(nextExam);
    // Restore the visible order of saved tasks so ticking doesn't move a row.
    const tasks = [...prior.filter(t => selected.has(t.id)), ...[...selected.values()].filter(t => !saved.has(t.id))];
    const sequence = ordered.flatMap(key => records.get(key).steps).filter(t => selected.has(t.id) && !t.done);
    for (let i = 0; i < tasks.length; i++) {
      if (!tasks[i].done && ['lesson','practice'].includes(tasks[i].kind)) tasks[i] = sequence.shift();
    }

    // Remaining estimates cover unfinished topic steps plus currently due
    // reviews. A scheduled optional timed paper consumes its actual duration.
    const omitted = [], deferred = new Set();
    let neededHours = reviews.reduce((n,r) => n + r.item.hours,0)
      + tasks.filter(t => t.kind === 'paper' && !t.done).reduce((n,t) => n+t.hours,0);
    let budget = availableHours - neededHours;
    let oversized = false;
    for (const key of ordered) {
      const row = records.get(key);
      if (row.done) continue;
      const pending = row.steps.filter(t => !t.done);
      const cost = pending.reduce((n,t) => n + t.hours,0);
      neededHours += cost;
      const overWeek = pending.some(t => !fits(t.hours, hoursPerWeek));
      if (overWeek) oversized = true;
      if (!overWeek && fits(cost,budget) && !row.requires.some(k => deferred.has(k))) {
        budget -= cost;
      } else {
        omitted.push(row.info);
        deferred.add(key);
      }
    }
    return {tasks,subjects,completed,total,planned,behind:Math.max(0,planned-completed),
      weeklyHours,weekBudget,availableHours,neededHours,omitted,expired,weekStart,oversized,
      completedPapers:exams.filter(t=>t.done).length,paperCount:weights.paperCount || 0};
  };
})();
