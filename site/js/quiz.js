// A short exercise: the visitor looks at a message with the blue eye or with the amber eye.
// The answers stay in this page. Nothing is stored and nothing is sent.
import { t, texts } from './i18n.js';

export const ANSWERS = ['risk', 'good', 'risk', 'risk', 'good', 'risk'];
const EYES = ['good', 'risk'];

function showMessage($, step) {
  $('quiz-count').textContent = t('quiz.count', { now: step.now + 1, total: ANSWERS.length });
  $('quiz-message').textContent = texts.quiz.items[step.now][0];
  $('quiz-answer').replaceChildren();
  $('quiz-next').hidden = true;
  $('quiz-next').className = '';
  $('quiz-check').hidden = true;
  $('quiz-eyes').hidden = false;
  for (const eye of EYES) {
    const button = $(`quiz-${eye}`);
    button.disabled = false;
    button.className = '';
    button.onclick = () => showAnswer($, step, eye);
  }
}

function showAnswer($, step, chosen) {
  const answer = ANSWERS[step.now];
  const correct = chosen === answer;
  const right = step.right + (correct ? 1 : 0);
  const last = step.now === ANSWERS.length - 1;
  for (const eye of EYES) {
    $(`quiz-${eye}`).disabled = true;
    $(`quiz-${eye}`).className = eye === answer ? 'is-answer' : 'is-other';
  }
  const word = Object.assign(document.createElement('strong'), { textContent: t(correct ? 'quiz.right' : 'quiz.wrong') });
  $('quiz-answer').replaceChildren(word, ` ${texts.quiz.items[step.now][1]}`);
  const next = $('quiz-next');
  next.textContent = t(last ? 'quiz.finish' : 'quiz.next');
  next.onclick = () => (last ? showEnd($, right) : advance($, { now: step.now + 1, right }));
  next.hidden = false;
  next.focus({ preventScroll: true });
}

function advance($, step) {
  showMessage($, step);
  $('quiz-message').focus({ preventScroll: true });
}

function showEnd($, right) {
  $('quiz-count').textContent = '';
  $('quiz-message').textContent = t('quiz.score', { right, total: ANSWERS.length });
  $('quiz-answer').textContent = t('quiz.end');
  $('quiz-eyes').hidden = true;
  $('quiz-check').hidden = false;
  $('quiz-next').textContent = t('quiz.again');
  $('quiz-next').className = 'plain';
  $('quiz-next').onclick = () => advance($, { now: 0, right: 0 });
  $('quiz-message').focus({ preventScroll: true });
}

export const renderQuiz = ($) => showMessage($, { now: 0, right: 0 });
