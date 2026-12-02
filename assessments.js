(() => {
  'use strict';
  const key = document.body.dataset.assessment;
  const config = window.MRX_ASSESSMENTS[key];
  const form = document.querySelector('#assessment-form');
  const results = document.querySelector('#results');
  const questions = document.querySelector('#questions');
  const progress = document.querySelector('#progress');
  const error = document.querySelector('#error');
  const dimensions = [...new Set(config.questions.map(q => q.dimension))];
  const level = score => score < 40 ? 'Finding your starting point' : score < 75 ? 'Building your practice' : 'Extending your practice';
  config.questions.forEach((q, index) => {
    const fieldset = document.createElement('fieldset');
    fieldset.id = `question-${index}`;
    const legend = document.createElement('legend');
    legend.textContent = `${index + 1}. ${q.text}`;
    const dimension = document.createElement('p');
    dimension.className = 'dimension-label';
    dimension.textContent = q.dimension;
    fieldset.append(legend, dimension);
    q.options.forEach((text, value) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio'; input.name = `q${index}`; input.value = value;
      const span = document.createElement('span'); span.textContent = text;
      label.append(input, span); fieldset.append(label);
    });
    questions.append(fieldset);
  });
  const count = () => form.querySelectorAll('input:checked').length;
  form.addEventListener('change', () => {
    progress.textContent = `${count()} of ${config.questions.length} answered`;
    error.textContent = '';
  });
  progress.textContent = `0 of ${config.questions.length} answered`;
  form.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const missing = config.questions.findIndex((q, i) => !data.has(`q${i}`));
    if (missing !== -1) {
      error.textContent = 'Please answer all eight questions to see your profile.';
      document.querySelector(`#question-${missing} input`).focus();
      return;
    }
    const scores = dimensions.map(name => {
      const indices = config.questions.map((q, i) => q.dimension === name ? i : -1).filter(i => i >= 0);
      return {name, score: Math.round(indices.reduce((sum, i) => sum + Number(data.get(`q${i}`)), 0) / (indices.length * 3) * 100)};
    });
    const sorted = [...scores].sort((a, b) => a.score - b.score);
    results.replaceChildren();
    const heading = document.createElement('h2'); heading.id = 'results-title'; heading.textContent = 'Your starting point. Your next step.';
    const intro = document.createElement('p');
    intro.textContent = scores.every(s => s.score === scores[0].score) ? 'Your answers show an even profile. Choose the dimension most relevant to your next project as a place to start.' : `Your strongest reported practice: ${sorted[sorted.length - 1].name}. A useful development priority: ${sorted[0].name}. If dimensions tie, choose the one most relevant to your work.`;
    results.append(heading, intro);
    scores.forEach(({name, score}) => {
      const card = document.createElement('article'); card.className = 'result-card';
      const title = document.createElement('h3'); title.textContent = name;
      const scoreText = document.createElement('p'); scoreText.className = 'result-score'; scoreText.textContent = `${score}/100 · ${level(score)}`;
      const meter = document.createElement('meter'); meter.min = 0; meter.max = 100; meter.value = score; meter.setAttribute('aria-label', name);
      const next = document.createElement('p'); next.textContent = `Try this next: ${config.advice[name][score < 40 ? 0 : score < 75 ? 1 : 2]}`;
      card.append(title, scoreText, meter, next); results.append(card);
    });
    const method = document.createElement('details');
    const summary = document.createElement('summary'); summary.textContent = 'How to read these scores';
    const explanation = document.createElement('p'); explanation.textContent = 'Each answer earns 0–3 points from first to fourth option. Each dimension combines two questions, divided by 6 and rounded to a score out of 100. Below 40: finding your starting point; 40–74: building your practice; 75–100: extending your practice. These are reflection bands, not validated benchmarks or comparisons with other professionals. A high score is not certification or permission to use sensitive data with AI.';
    method.append(summary, explanation); results.append(method);
    const cta = document.createElement('div'); cta.className = 'results-cta';
    const ctaTitle = document.createElement('h3'); ctaTitle.textContent = 'Let’s turn your results into a next step.';
    const ctaText = document.createElement('p'); ctaText.textContent = 'Bring a question, a current project, or the dimension you want to work on. We’ll talk about your goals and where I can help.';
    const book = document.createElement('a'); book.className = 'button'; book.textContent = 'Book time with Z';
    const report = scores.map(s => `${s.name}: ${s.score}/100`).join('\n');
    book.href = `mailto:zjohnson@mrxplorer.com?subject=${encodeURIComponent(`Let’s discuss my ${key === 'ai' ? 'AI readiness' : 'business acumen'} results`)}&body=${encodeURIComponent(`Hi Z,\n\nI’d like to arrange time to discuss my goals.\n\nMy assessment results:\n${report}\n\nWhat I’d like to work on:\nTimes that work for me (with time zone):\n`)}`;
    const note = document.createElement('p'); note.className = 'small'; note.textContent = 'Opens an email to Z to arrange a conversation. Your dimension scores are included in the draft; you can edit them before sending.';
    cta.append(ctaTitle, ctaText, book, note); results.append(cta);
    const actions = document.createElement('div'); actions.className = 'result-actions';
    const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'Review my answers';
    edit.addEventListener('click', () => { results.hidden = true; form.hidden = false; form.querySelector('input').focus(); });
    const print = document.createElement('button'); print.type = 'button'; print.textContent = 'Print / save results'; print.addEventListener('click', () => window.print());
    const restart = document.createElement('button'); restart.type = 'button'; restart.textContent = 'Start again';
    restart.addEventListener('click', () => { form.reset(); progress.textContent = '0 of 8 answered'; results.hidden = true; form.hidden = false; form.querySelector('input').focus(); });
    actions.append(edit, print, restart); results.append(actions);
    form.hidden = true; results.hidden = false; results.focus();
  });
})();
