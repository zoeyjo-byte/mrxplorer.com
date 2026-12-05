export function assessmentNextStep(assessment, topic) {
  const block = document.createElement('section');
  block.className = 'mrx-next';
  const heading = document.createElement('h3');
  heading.textContent = 'Your next step';
  const intro = document.createElement('p');
  intro.textContent = 'Your results show where you are today. Choose a next step that fits your goals.';
  const list = document.createElement('ul');
  const options = [
    ['Join the class waitlist', `/classes?topic=${topic}#waitlist`],
    ['Talk with me about your results', '/contact'],
    ['Bring this to your team', '/teams'],
  ];
  for (const [label, url] of options) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = label;
    link.href = url;
    link.dataset.event = 'assessment_next_step_click';
    link.dataset.assessment = assessment;
    item.append(link);
    list.append(item);
  }
  block.append(heading, intro, list);
  return block;
}
