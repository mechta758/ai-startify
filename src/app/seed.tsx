import { useEffect } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Loading } from '@/components/ui';
import { DEMO_STEPS } from '@/components/demo-script';
import { PITCH_QUESTIONS } from '@/data/demo';
import { useApp } from '@/store/app';
import { rulesPitch } from '@/services/llm/rules';

/** Служебный маршрут для презентации и скриншотов: /seed?step=5[&full=1][&to=/path] — готовит данные шага демо и открывает экран. */
export default function Seed() {
  const { step, role, full, to } = useLocalSearchParams<{ step?: string; role?: string; full?: string; to?: string }>();
  useEffect(() => {
    const i = Math.max(0, Math.min(DEMO_STEPS.length - 1, Number(step ?? 0) - 1));
    const s = useApp.getState();
    s.register({ sphere: 'education' });
    for (let j = 0; j <= i; j++) DEMO_STEPS[j].prepare?.();
    if (full) {
      const st = useApp.getState();
      st.setMentor({
        step: 7,
        startedAt: Date.now() - 11 * 60000 - 24000,
        finishedAt: Date.now(),
        answers: { sphere: 'Образование', role: 'Учитель математики в частной школе, 3 года стажа', pain: 'Учителя тратят вечера на проверку однотипных работ', who: 'Учителя начальной и средней школы: у каждого 4–6 классов по 25 учеников', cost: '6–8 часов в неделю на проверку тетрадей', now: 'Проверяют вручную вечером, иногда берут тетради домой' },
        draft: 'Учителя 1–9 классов, у которых по 4–6 классов по 25 учеников, каждую неделю тратят 6–8 часов личного времени на проверку однотипных домашних работ. Сейчас они проверяют тетради вручную по вечерам, а ученики получают обратную связь только через неделю. Я сама учитель математики и сталкиваюсь с этим каждую неделю.',
        draftSource: 'llm',
      });
      if (!st.match.sprintWith) st.setMatch({ introSent: ['c1'], sprintWith: 'c1', sprintTasks: [true, true, true, false, false, false, false] });
      if (useApp.getState().pitch.turns.length === 0) {
        const q1 = PITCH_QUESTIONS[0], q2 = PITCH_QUESTIONS[1];
        st.addPitchTurn({ questionId: q1.id, answer: q1.demoAnswer, result: rulesPitch({ question: q1.text, questionType: q1.type, answer: q1.demoAnswer, project: '' }) });
        st.nextPitchRound();
        st.addPitchTurn({
          questionId: q2.id, answer: q2.demoAnswer, usedRewrite: true,
          result: { question_type: 'prevention', answer_type: 'prevention', score: 4, source: 'cache', feedback: 'Вопрос был про риск, и ответ остался в рамке риска: «не допустить», «осторожно», «минимизировать». Закройте риск одной фразой и переведите разговор на рост.', rewritten_answer: PITCH_QUESTIONS[1].rewrite },
        });
      }
      if (!useApp.getState().workshops.some((w) => w.live))
        st.addWorkshop({ id: 'w-live', ambassadorId: 'm1', university: 'КазНПУ им. Абая', faculty: 'Педагогический', date: '2026-12-03', code: 'KAZNPU-PED', registrations: 23, projects: 4, live: true });
    }
    const st = DEMO_STEPS[i];
    useApp.getState().setRole((role as never) ?? st.role);
    router.replace((to ?? st.href) as never);
  }, [step, role, full, to]);
  return <Loading label="Готовим демо-данные…" />;
}
