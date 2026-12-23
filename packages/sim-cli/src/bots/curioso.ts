import type { Bot } from './types';

/**
 * O robô de sempre e, antes dele, quem abre o que os de referência deixam fechado: anota cada folha do
 * Sino, para a seguinte poder chegar, ergue a Academia e pede uma lição que ainda não ouviu. Serve só
 * ao relógio de novidade; os robôs das faixas de balanceamento continuam como são.
 *
 * Nunca dá a ordem final do Sino: ela encerra o caderno, e as folhas que faltam não chegariam.
 */
export function curioso(bot: Bot): Bot {
  return async (view, act) => {
    let current = view;
    const sheet = current.bell?.sheets.find((entry) => entry.notes !== undefined);
    const note = sheet?.notes?.[0];
    if (sheet !== undefined && note !== undefined) {
      current = await act('noteBellSheet', { sheet: sheet.number, noteId: note.id });
    }
    if (current.academy?.built === false) {
      const work = current.constructions.available.find((entry) => entry.building === 'academy');
      if (work?.blockedCode === null) {
        current = await act('startConstruction', { building: 'academy' });
      }
    }
    const lesson = current.academy?.options.find(
      (option) => !option.known && option.blockedCode === null,
    );
    if (lesson !== undefined) {
      current = await act('startLesson', { lessonId: lesson.id });
    }
    await bot(current, act);
  };
}
