/* Roadmap Studio's weekly plan. Source progress is read-only in this view. */
(() => {
  'use strict';
  const actions = {
    lesson: ['Lesson', 'Open lesson'], practice: ['Practice', 'Practise'],
    mistake: ['Mistake', 'Review'], revision: ['Revision due', 'Revise'], paper: ['Paper', 'Open paper']
  };
  const format = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
  const hours = n => format.format(n) + ' h';
  const dateLabel = day => new Date(day + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const countLabel = n => n + (n === 1 ? ' topic' : ' topics');
  const subjects = track => window.SYLLABUS.filter(s => s.track === track || s.track === 'GA');

  window.renderRoadmap = function renderRoadmap(main, api) {
    const gd = window.GD, esc = gd.escape;
    const one = selector => main.querySelector(selector);
    const all = selector => Array.from(main.querySelectorAll(selector));
    const saved = () => gd.state.studyPlan;
    const subjectTitle = id => window.SYLLABUS.find(s => s.id === id)?.title || '';
    const button = (id, text, style = 'secondary') =>
      '<button id="' + id + '" type="button" class="btn ' + style + '">' + text + '</button>';

    function show(body, target) {
      main.innerHTML = '<div class="rm-studio">' + body + '</div>';
      if (target) one(target)?.focus();
    }

    function header(subtitle, edit = false) {
      return '<div class="page-head rm-heading"><div><h1 id="rm-heading" tabindex="-1">Roadmap Studio</h1><p>' +
        subtitle + '</p></div><div class="rm-tools">' +
        (edit ? button('rm-edit', 'Edit plan') : '') + button('rm-milestones', 'Milestones') + '</div></div>';
    }

    function bindMilestones() {
      one('#rm-milestones').onclick = () => {
        show(button('rm-week', 'Back to weekly plan') + '<div class="rm-legacy"></div>', '#rm-week');
        one('#rm-week').onclick = () => home('#rm-milestones');
        api.renderMilestones(one('.rm-legacy'));
      };
    }

    function setup(target) {
      const previous = saved();
      const track = previous?.track || (gd.state.track === 'DA' ? 'DA' : 'CS');
      const known = new Set(previous?.knownSubjects || []);
      const estimates = { ...previous?.estimates };
      const trackChoice = (value, title) => '<label><input type="radio" name="track" value="' + value +
        '"' + (value === track ? ' checked' : '') + '><span>' + title + '</span></label>';
      show(header('Plan your week around your exam date and available study time.') +
        '<form id="rm-setup" class="card"><h2 id="rm-setup-title" tabindex="-1">' +
        (previous ? 'Edit your plan' : 'Set up your study plan') + '</h2>' +
        '<fieldset class="rm-tracks"><legend>Choose your paper</legend><div>' +
        trackChoice('CS', 'CS · Computer Science') + trackChoice('DA', 'DA · Data Science & AI') + '</div></fieldset>' +
        '<div class="rm-fields"><label for="rm-date">Exam date<input id="rm-date" type="date" required min="' +
        esc(api.today) + '" max="9999-12-31" value="' + esc(previous?.examDate) + '"></label>' +
        '<label for="rm-hours">Study hours per week<input id="rm-hours" type="number" required inputmode="decimal" min="0" max="168" step="any" value="' +
        esc(previous?.hoursPerWeek) + '"></label>' +
        '<label for="rm-estimate">Estimated hours per topic<input id="rm-estimate" type="number" required inputmode="decimal" min="0.25" max="168" step="any" aria-describedby="rm-estimate-note" value="' +
        esc(previous?.topicHours) + '"></label></div>' +
        '<p id="rm-estimate-note" class="rm-note">Estimate at least 15 minutes per topic. The plan splits this time equally between a lesson and practice.</p>' +
        '<fieldset class="rm-known"><legend>Subjects you already know <span class="rm-note">(optional)</span></legend>' +
        '<div id="rm-subject-options"></div></fieldset>' +
        '<details class="rm-custom"><summary>Adjust individual topic estimates</summary>' +
        '<p class="rm-note">Use hours. Leave a field blank to use your estimate above.</p><div id="rm-estimates"></div></details>' +
        (previous ? '<p class="rm-note">Saving rebuilds the week from today. Switching papers replaces the plan and its manual checks. Study history and milestones stay unchanged.</p>' : '') +
        '<div class="rm-tools"><button type="submit" class="btn primary">' + (previous ? 'Save plan' : 'Create plan') +
        '</button>' + (previous ? button('rm-cancel', 'Cancel') : '') + '</div></form>', target);
      bindMilestones();
      const form = one('#rm-setup');
      const selectedTrack = () => form.elements.track.value;
      function refreshSubjects() {
        const choices = subjects(selectedTrack());
        one('#rm-subject-options').innerHTML = choices.map(s =>
          '<label><input type="checkbox" name="knownSubjects" value="' + esc(s.id) + '"' +
          (known.has(s.id) ? ' checked' : '') + '>' + esc(s.title) + '</label>').join('');
        one('#rm-estimates').innerHTML = choices.map(s =>
          '<details><summary>' + esc(s.title) + '</summary>' + s.topics.map(t => {
            const key = s.id + '/' + t.id;
            return '<label><span>' + esc(t.title) + '</span><input data-estimate="' + esc(key) +
              '" type="number" inputmode="decimal" min="0.25" max="168" step="any" value="' + esc(estimates[key]) + '"></label>';
          }).join('') + '</details>').join('');
      }
      refreshSubjects();
      form.onchange = e => {
        if (e.target.name === 'track') refreshSubjects();
        if (e.target.name === 'knownSubjects') {
          if (e.target.checked) known.add(e.target.value);
          else known.delete(e.target.value);
        }
      };
      form.oninput = e => {
        const key = e.target.dataset.estimate;
        if (key) {
          if (e.target.value && e.target.validity.valid) estimates[key] = e.target.valueAsNumber;
          else delete estimates[key];
        }
      };
      form.addEventListener('invalid', e => {
        for (let parent = e.target.parentElement; parent && parent !== form; parent = parent.parentElement) {
          if (parent.tagName === 'DETAILS') parent.open = true;
        }
      }, true);
      if (previous) one('#rm-cancel').onclick = () => home('#rm-edit');
      form.onsubmit = event => {
        event.preventDefault();
        const next = {
          version: 1, track: selectedTrack(), examDate: one('#rm-date').value,
          hoursPerWeek: one('#rm-hours').valueAsNumber, topicHours: one('#rm-estimate').valueAsNumber,
          knownSubjects: all('[name=knownSubjects]:checked').map(n => n.value),
          estimates: Object.fromEntries(all('[data-estimate]').filter(n => n.value).map(n => [n.dataset.estimate, n.valueAsNumber])),
          overrides: previous?.track === selectedTrack() ? { ...previous.overrides } : {},
          startDate: api.today, baseline: 0, weeklyTasks: [], weekStart: api.today
        };
        replan(next);
      };
    }

    function replan(settings) {
      const next = { ...settings, weekStart: api.today, startDate: api.today, weeklyTasks: [] };
      next.baseline = api.plan(next).completed;
      if (api.save(next) === false) return;
      home('#rm-heading');
    }

    function capacity(plan, settings) {
      if (plan.expired) return '<div class="rm-warning"><strong>Your exam date has arrived.</strong> Edit your plan to choose a future date.</div>';
      const short = plan.neededHours > plan.availableHours;
      const warning = short || plan.omitted.length || !settings.hoursPerWeek;
      const details = plan.omitted.length ? '<details><summary>' + countLabel(plan.omitted.length) +
        ' outside the available time</summary><ul>' + plan.omitted.map(t =>
          '<li>' + esc(subjectTitle(t.subject)) + ' · ' + esc(t.title) + '</li>').join('') + '</ul></details>' : '';
      return '<div class="' + (warning ? 'rm-warning' : 'rm-capacity') + '">' +
        (!settings.hoursPerWeek ? '<strong>No study hours scheduled.</strong> ' : short ?
          '<strong>Short by ' + hours(plan.neededHours - plan.availableHours) + '.</strong> ' : '') +
        hours(plan.neededHours) + ' estimated, including reviews and scheduled papers · ' + hours(plan.availableHours) +
        ' available before the exam.' +
        (plan.oversized && settings.hoursPerWeek ? ' Some tasks exceed a full week. Edit your weekly hours or adjust individual topic estimates.' : '') +
        details + '</div>';
    }

    function taskRow(task, i, settings, active) {
      const [type, label] = actions[task.kind];
      const kind = task.kind === 'practice' && !task.done ? type + ' · ' + Math.min(task.correctCount,task.required) + '/' + task.required + ' correct' : type;
      const context = subjectTitle(task.subject);
      const manual = Object.hasOwn(settings.overrides, task.id);
      return '<li class="rm-task' + (task.done ? ' is-done' : '') + '">' +
        '<label><input type="checkbox" data-rm-check="' + i + '"' + (task.done ? ' checked' : '') +
        '><span><small>' + kind + (context ? ' · ' + esc(context) : '') +
        '</small><strong>' + esc(task.title) + '</strong><span class="rm-note">' + hours(task.hours) +
        ' estimated' + (manual ? ' · Manual' : '') + '</span></span></label>' +
        '<div class="rm-action"><button type="button" class="btn ' + (i === active ? 'primary' : 'secondary') +
        '" data-rm-open="' + i + '" aria-label="' + label + ' · ' + esc(task.title) + '">' + label + '</button>' +
        (manual ? '<button type="button" data-rm-auto="' + i + '" aria-label="Use automatic progress for ' +
          esc(task.title) + '">Use automatic</button>' : '') + '</div></li>';
    }

    function subjectList(plan) {
      return '<section class="card rm-priority"><h2>Subject priority</h2><p class="rm-note">Current-syllabus marks across ' +
        plan.paperCount + ' indexed ' + esc(saved().track) + (plan.paperCount === 1 ? ' paper' : ' papers') +
        '. Subjects with more marks come first, after any prerequisites and due reviews.</p><ol>' +
        [...plan.subjects].sort((a,b) => b.marks - a.marks).map(s =>
          '<li><div><strong>' + esc(s.title) + '</strong><span>' + format.format(s.marks) +
          ' marks</span></div><div><progress value="' + s.completed + '" max="' + s.total +
          '" aria-label="' + esc(s.title) + ' topics completed"></progress><small>' +
          s.completed + ' / ' + s.total + ' topics</small></div></li>').join('') + '</ol></section>';
    }

    function home(target) {
      const settings = saved();
      if (!settings) return setup(target);
      const plan = api.plan(settings);
      const active = plan.tasks.findIndex(t => !t.done);
      const finished = plan.tasks.filter(t => t.done).length;
      const warning = plan.omitted.length > 0 || plan.neededHours > plan.availableHours || !settings.hoursPerWeek;
      const status = plan.expired ? 'Plan ended' : plan.behind > 0 ? 'Behind by ' + countLabel(plan.behind) :
        warning ? 'Time adjustment needed' : plan.completed === plan.total ? 'All topics covered' : 'On track';
      const canReplan = plan.behind > 0 && !plan.expired;
      const emptyMessage = plan.expired ? 'Choose a new exam date to resume.' :
        plan.completed === plan.total ? 'No tasks due this week. You have covered every subject.' :
        'No tasks fit this week. Edit your weekly hours or your topic estimates.';
      show(header('<strong>' + esc(settings.track) + '</strong> · Exam ' + dateLabel(settings.examDate) +
        ' · ' + hours(settings.hoursPerWeek) + ' per week', true) +
        '<div class="rm-layout"><div class="rm-left"><section class="card rm-weekly">' +
        '<div class="rm-status' + (canReplan || plan.expired || warning ? ' is-behind' : '') + '"><div><strong>' +
        status + '</strong><p>' + plan.completed + ' of ' + plan.total + ' topics covered · ' + plan.planned +
        ' planned by today</p></div>' + (canReplan ? button('rm-replan', 'Replan from today') : '') + '</div>' +
        (warning || plan.expired ? capacity(plan,settings) : '') +
        '<div class="rm-week-head"><div><h2>This week</h2><p class="rm-note">' + finished + ' of ' + plan.tasks.length +
        ' tasks done</p></div><strong>' + hours(plan.weeklyHours) + ' of ' +
        hours(plan.weekBudget ?? settings.hoursPerWeek) + ' planned</strong></div>' +
        (plan.tasks.length ? '<ul class="rm-tasks">' + plan.tasks.map((t,i) => taskRow(t,i,settings,active)).join('') +
          '</ul><p class="rm-note">Lesson and practice progress are separate. For practice, solve three different questions correctly (all if fewer), or mark the topic Practiced or Mastered in the library. Tick or clear a task to override it here.</p>' :
          '<p class="rm-empty">' + emptyMessage + '</p>') +
        '</section>' + (warning || plan.expired ? '' : capacity(plan,settings)) + '</div>' + subjectList(plan) + '</div>', target);
      bindMilestones();
      one('#rm-edit').onclick = () => setup('#rm-setup-title');
      if (canReplan) one('#rm-replan').onclick = () => {
        if (window.confirm('Rebuild this week from today and reset the pace comparison? Your exam date and completed work will stay the same.')) replan(settings);
      };
      function override(index, value) {
        const id = plan.tasks[index].id;
        const overrides = { ...settings.overrides };
        if (value === undefined) delete overrides[id];
        else overrides[id] = value;
        if (api.save({ ...settings, overrides }) === false) { home(); return; }
        const updated = api.plan(saved()).tasks.findIndex(t => t.id === id);
        home(updated < 0 ? '#rm-heading' : '[data-rm-check="' + updated + '"]');
      }
      all('[data-rm-check]').forEach(input => input.onchange = () => override(input.dataset.rmCheck, input.checked));
      all('[data-rm-auto]').forEach(b => b.onclick = () => override(b.dataset.rmAuto));
      all('[data-rm-open]').forEach(b => b.onclick = () => api.open(plan.tasks[b.dataset.rmOpen]));
    }
    home();
  };
})();
